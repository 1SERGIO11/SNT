import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js@2";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization", "x-user-token"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Helper function to create Supabase client with service role
const getServiceClient = () => {
  return createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );
};

// Helper function to get authenticated user
const getAuthenticatedUser = async (request: Request) => {
  console.log('--- Authenticating user ---');
  
  // Try to get token from x-user-token header first, then Authorization
  let token = request.headers.get('x-user-token');
  
  if (token) {
    console.log(`✓ Found token in x-user-token header (first 20 chars): ${token.substring(0, 20)}...`);
  } else {
    console.log('No token in x-user-token header, checking Authorization');
    const authHeader = request.headers.get('Authorization');
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
      console.log(`Found token in Authorization header (first 20 chars): ${token.substring(0, 20)}...`);
      
      // If it's the anon key, not a user token
      if (token === Deno.env.get('SUPABASE_ANON_KEY')) {
        console.log('✗ Authorization header contains anon key, not user token');
        return null;
      }
    }
  }
  
  if (!token) {
    console.log('✗ No user token provided in any header');
    return null;
  }
  
  try {
    const supabase = getServiceClient();
    console.log('Validating token with Supabase...');
    const { data: { user }, error } = await supabase.auth.getUser(token);
    
    if (error) {
      console.log(`✗ Auth error: ${error.message}`);
      return null;
    }
    
    if (!user) {
      console.log('✗ No user found for token');
      return null;
    }
    
    console.log(`✓ Token valid for user: ${user.email}`);
    return user;
  } catch (error) {
    console.log(`✗ Exception in getAuthenticatedUser: ${error}`);
    return null;
  }
};

// Health check endpoint
app.get("/make-server-6765bfa0/health", (c) => {
  return c.json({ status: "ok" });
});

// Signup endpoint
app.post("/make-server-6765bfa0/signup", async (c) => {
  try {
    const { email, password, name } = await c.req.json();
    
    if (!email || !password || !name) {
      return c.json({ error: "Email, password, and name are required" }, 400);
    }
    
    const supabase = getServiceClient();
    
    // Create user with admin API
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true
    });
    
    if (error) {
      console.log(`Signup error: ${error.message}`);
      return c.json({ error: error.message }, 400);
    }
    
    return c.json({ 
      success: true, 
      user: {
        id: data.user.id,
        email: data.user.email,
        name: data.user.user_metadata.name
      }
    });
  } catch (error) {
    console.log(`Signup error: ${error}`);
    return c.json({ error: "Internal server error during signup" }, 500);
  }
});

// Get messages endpoint (requires auth)
app.get("/make-server-6765bfa0/messages", async (c) => {
  try {
    console.log('=== GET /messages request ===');
    console.log('Headers:', Object.fromEntries(c.req.raw.headers.entries()));
    
    const user = await getAuthenticatedUser(c.req.raw);
    
    if (!user) {
      console.log('✗ User not authenticated');
      return c.json({ error: "Unauthorized - authentication required to view messages" }, 401);
    }
    
    console.log(`✓ User authenticated: ${user.email} (${user.id})`);
    
    const messages = await kv.getByPrefix("message:");
    console.log(`✓ Found ${messages.length} messages in database`);
    console.log('Raw messages:', JSON.stringify(messages));
    
    // Admin emails list
    const adminEmails = ['admin@greenarea.ru', 'admin@test.com'];
    
    // Filter out null/invalid messages and ensure all required fields exist
    // Also add isAdmin flag to each message
    const validMessages = messages
      .filter((m: any) => m && m.id && m.sender && m.content && m.timestamp)
      .map((m: any) => {
        // Check if message sender email is in admin list
        const senderUser = m.userId ? { email: m.senderEmail } : null;
        return {
          ...m,
          isAdmin: m.isAdmin || false // Use existing isAdmin flag if present
        };
      });
    
    console.log(`✓ Valid messages after filtering: ${validMessages.length}`);
    
    const sortedMessages = validMessages.sort((a: any, b: any) => 
      new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );
    
    return c.json({ 
      messages: sortedMessages
    });
  } catch (error) {
    console.log(`✗ Get messages error: ${error}`);
    return c.json({ error: "Error fetching messages" }, 500);
  }
});

// Send message endpoint (requires auth)
app.post("/make-server-6765bfa0/messages", async (c) => {
  try {
    console.log('=== POST /messages request ===');
    
    const user = await getAuthenticatedUser(c.req.raw);
    
    if (!user) {
      console.log('✗ User not authenticated');
      return c.json({ error: "Unauthorized - authentication required to send messages" }, 401);
    }
    
    console.log(`✓ User authenticated: ${user.email} (${user.id})`);
    
    const { content } = await c.req.json();
    
    if (!content || !content.trim()) {
      console.log('✗ Empty message content');
      return c.json({ error: "Message content is required" }, 400);
    }
    
    if (content.length > 2000) {
      console.log('✗ Message too long');
      return c.json({ error: "Сообщение не может быть длиннее 2000 символов" }, 400);
    }
    
    // Check if user is admin
    const adminEmails = ['admin@greenarea.ru', 'admin@test.com'];
    const isAdmin = adminEmails.includes(user.email || '');
    
    const messageId = `message:${Date.now()}-${user.id}`;
    const message = {
      id: messageId,
      sender: user.user_metadata.name || user.email,
      senderInitials: (user.user_metadata.name || user.email).split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2),
      content: content.trim(),
      timestamp: new Date().toISOString(),
      userId: user.id,
      senderEmail: user.email,
      isAdmin: isAdmin
    };
    
    console.log(`✓ Saving message: ${messageId} (isAdmin: ${isAdmin})`);
    await kv.set(messageId, message);
    console.log('✓ Message saved successfully');
    
    return c.json({ success: true, message });
  } catch (error) {
    console.log(`✗ Send message error: ${error}`);
    return c.json({ error: "Error sending message" }, 500);
  }
});

// Get news endpoint (public)
app.get("/make-server-6765bfa0/news", async (c) => {
  try {
    console.log('=== GET /news request ===');
    
    const newsItems = await kv.getByPrefix("news:");
    console.log(`✓ Found ${newsItems.length} news items in database`);
    console.log('Raw news items:', JSON.stringify(newsItems));
    
    const validNews = newsItems
      .filter((n: any) => n && n.id && n.title && n.content);
    
    console.log(`✓ Valid news after filtering: ${validNews.length}`);
    
    const sortedNews = validNews.sort((a: any, b: any) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    );
    
    return c.json({ news: sortedNews });
  } catch (error) {
    console.log(`✗ Get news error: ${error}`);
    return c.json({ error: "Error fetching news" }, 500);
  }
});

// Create news endpoint (requires admin auth)
app.post("/make-server-6765bfa0/news", async (c) => {
  try {
    console.log('=== POST /news request ===');
    
    const user = await getAuthenticatedUser(c.req.raw);
    
    if (!user) {
      console.log('✗ User not authenticated');
      return c.json({ error: "Unauthorized - authentication required" }, 401);
    }
    
    // Check if user is admin
    const adminEmails = ['admin@greenarea.ru', 'admin@test.com'];
    if (!adminEmails.includes(user.email || '')) {
      console.log('✗ User is not admin');
      return c.json({ error: "Forbidden - admin access required" }, 403);
    }
    
    console.log(`✓ Admin authenticated: ${user.email}`);
    
    const { category, title, content, urgent } = await c.req.json();
    
    if (!category || !title || !content) {
      console.log('✗ Missing required fields');
      return c.json({ error: "Category, title and content are required" }, 400);
    }
    
    // Validate field lengths
    if (title.length > 200) {
      return c.json({ error: "Заголовок не может быть длиннее 200 символов" }, 400);
    }
    
    if (content.length > 5000) {
      return c.json({ error: "Содержание не может быть длиннее 5000 символов" }, 400);
    }
    
    const newsId = `news:${Date.now()}`;
    const newsItem = {
      id: newsId,
      category,
      title,
      content,
      urgent: urgent || false,
      date: new Date().toISOString(),
    };
    
    console.log(`✓ Saving news: ${newsId}`);
    await kv.set(newsId, newsItem);
    console.log('✓ News saved successfully');
    
    return c.json({ success: true, news: newsItem });
  } catch (error) {
    console.log(`✗ Create news error: ${error}`);
    return c.json({ error: "Error creating news" }, 500);
  }
});

// Update news endpoint (requires admin auth)
app.put("/make-server-6765bfa0/news/:id", async (c) => {
  try {
    console.log('=== PUT /news/:id request ===');
    
    const user = await getAuthenticatedUser(c.req.raw);
    
    if (!user) {
      console.log('✗ User not authenticated');
      return c.json({ error: "Unauthorized - authentication required" }, 401);
    }
    
    // Check if user is admin
    const adminEmails = ['admin@greenarea.ru', 'admin@test.com'];
    if (!adminEmails.includes(user.email || '')) {
      console.log('✗ User is not admin');
      return c.json({ error: "Forbidden - admin access required" }, 403);
    }
    
    console.log(`✓ Admin authenticated: ${user.email}`);
    
    const newsId = c.req.param('id');
    console.log(`Updating news: ${newsId}`);
    
    // Get existing news
    const existingNews = await kv.get(newsId);
    if (!existingNews) {
      console.log('✗ News not found');
      return c.json({ error: "News not found" }, 404);
    }
    
    const { category, title, content, urgent } = await c.req.json();
    
    if (!category || !title || !content) {
      console.log('✗ Missing required fields');
      return c.json({ error: "Category, title and content are required" }, 400);
    }
    
    // Validate field lengths
    if (title.length > 200) {
      return c.json({ error: "Заголовок не может быть длиннее 200 символов" }, 400);
    }
    
    if (content.length > 5000) {
      return c.json({ error: "Содержание не может быть длиннее 5000 символов" }, 400);
    }
    
    const newsItem = {
      ...existingNews,
      category,
      title,
      content,
      urgent: urgent || false,
      // Keep original date
    };
    
    console.log(`✓ Updating news: ${newsId}`);
    await kv.set(newsId, newsItem);
    console.log('✓ News updated successfully');
    
    return c.json({ success: true, news: newsItem });
  } catch (error) {
    console.log(`✗ Update news error: ${error}`);
    return c.json({ error: "Error updating news" }, 500);
  }
});

// Delete news endpoint (requires admin auth)
app.delete("/make-server-6765bfa0/news/:id", async (c) => {
  try {
    console.log('=== DELETE /news/:id request ===');
    
    const user = await getAuthenticatedUser(c.req.raw);
    
    if (!user) {
      console.log('✗ User not authenticated');
      return c.json({ error: "Unauthorized - authentication required" }, 401);
    }
    
    // Check if user is admin
    const adminEmails = ['admin@greenarea.ru', 'admin@test.com'];
    if (!adminEmails.includes(user.email || '')) {
      console.log('✗ User is not admin');
      return c.json({ error: "Forbidden - admin access required" }, 403);
    }
    
    console.log(`✓ Admin authenticated: ${user.email}`);
    
    const newsId = c.req.param('id');
    console.log(`Deleting news: ${newsId}`);
    
    // Check if news exists
    const existingNews = await kv.get(newsId);
    if (!existingNews) {
      console.log('✗ News not found');
      return c.json({ error: "News not found" }, 404);
    }
    
    console.log(`✓ Deleting news: ${newsId}`);
    await kv.del(newsId);
    console.log('✓ News deleted successfully');
    
    return c.json({ success: true });
  } catch (error) {
    console.log(`✗ Delete news error: ${error}`);
    return c.json({ error: "Error deleting news" }, 500);
  }
});

// Get announcements endpoint (public)
app.get("/make-server-6765bfa0/announcements", async (c) => {
  try {
    console.log('=== GET /announcements request ===');
    
    const announcements = await kv.getByPrefix("announcement:");
    console.log(`✓ Found ${announcements.length} announcements in database`);
    console.log('Raw announcements:', JSON.stringify(announcements));
    
    const validAnnouncements = announcements
      .filter((a: any) => a && a.id && a.title && a.content);
    
    console.log(`✓ Valid announcements after filtering: ${validAnnouncements.length}`);
    
    const sortedAnnouncements = validAnnouncements.sort((a: any, b: any) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    );
    
    return c.json({ announcements: sortedAnnouncements });
  } catch (error) {
    console.log(`✗ Get announcements error: ${error}`);
    return c.json({ error: "Error fetching announcements" }, 500);
  }
});

// Create announcement endpoint (requires auth)
app.post("/make-server-6765bfa0/announcements", async (c) => {
  try {
    console.log('=== POST /announcements request ===');
    
    const user = await getAuthenticatedUser(c.req.raw);
    
    if (!user) {
      console.log('✗ User not authenticated');
      return c.json({ error: "Unauthorized - authentication required" }, 401);
    }
    
    console.log(`✓ User authenticated: ${user.email}`);
    
    const { category, title, content, contact } = await c.req.json();
    
    // Validate field lengths
    if (!category || !title || !content || !contact) {
      console.log('✗ Missing required fields');
      return c.json({ error: "All fields are required" }, 400);
    }
    
    if (title.length > 100) {
      return c.json({ error: "Заголовок не может быть длиннее 100 символов" }, 400);
    }
    
    if (content.length > 1000) {
      return c.json({ error: "Содержание не может быть длиннее 1000 символов" }, 400);
    }
    
    if (contact.length > 100) {
      return c.json({ error: "Контакты не могут быть длиннее 100 символов" }, 400);
    }
    
    const announcementId = `announcement:${Date.now()}-${user.id}`;
    const announcement = {
      id: announcementId,
      author: user.user_metadata.name || user.email,
      authorInitials: (user.user_metadata.name || user.email).split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2),
      category,
      title,
      content,
      contact,
      date: new Date().toISOString(),
      userId: user.id,
    };
    
    console.log(`✓ Saving announcement: ${announcementId}`);
    await kv.set(announcementId, announcement);
    console.log('✓ Announcement saved successfully');
    
    return c.json({ success: true, announcement });
  } catch (error) {
    console.log(`✗ Create announcement error: ${error}`);
    return c.json({ error: "Error creating announcement" }, 500);
  }
});

// Update announcement endpoint (requires auth - only owner can edit)
app.put("/make-server-6765bfa0/announcements/:id", async (c) => {
  try {
    console.log('=== PUT /announcements/:id request ===');
    
    const user = await getAuthenticatedUser(c.req.raw);
    
    if (!user) {
      console.log('✗ User not authenticated');
      return c.json({ error: "Unauthorized - authentication required" }, 401);
    }
    
    console.log(`✓ User authenticated: ${user.email}`);
    
    const announcementId = c.req.param('id');
    console.log(`Updating announcement: ${announcementId}`);
    
    // Check if announcement exists
    const existingAnnouncement = await kv.get(announcementId);
    if (!existingAnnouncement) {
      console.log('✗ Announcement not found');
      return c.json({ error: "Announcement not found" }, 404);
    }
    
    // Check if user is the owner or admin
    const adminEmails = ['admin@greenarea.ru', 'admin@test.com'];
    const isAdmin = adminEmails.includes(user.email || '');
    const isOwner = existingAnnouncement.userId === user.id;
    
    if (!isOwner && !isAdmin) {
      console.log('✗ User is not the owner or admin');
      return c.json({ error: "Forbidden - you can only edit your own announcements" }, 403);
    }
    
    console.log(`✓ User authorized to edit (admin: ${isAdmin}, owner: ${isOwner})`);
    
    const { category, title, content, contact } = await c.req.json();
    
    // Validate field lengths
    if (title && title.length > 100) {
      return c.json({ error: "Заголовок не может быть длиннее 100 символов" }, 400);
    }
    
    if (content && content.length > 1000) {
      return c.json({ error: "Содержание не может быть длиннее 1000 символов" }, 400);
    }
    
    if (contact && contact.length > 100) {
      return c.json({ error: "Контакты не могут быть длиннее 100 символов" }, 400);
    }
    
    const updatedAnnouncement = {
      ...existingAnnouncement,
      category: category || existingAnnouncement.category,
      title: title || existingAnnouncement.title,
      content: content || existingAnnouncement.content,
      contact: contact || existingAnnouncement.contact,
    };
    
    console.log(`✓ Updating announcement: ${announcementId}`);
    await kv.set(announcementId, updatedAnnouncement);
    console.log('✓ Announcement updated successfully');
    
    return c.json({ success: true, announcement: updatedAnnouncement });
  } catch (error) {
    console.log(`✗ Update announcement error: ${error}`);
    return c.json({ error: "Error updating announcement" }, 500);
  }
});

// Delete announcement endpoint (requires auth - only owner can delete)
app.delete("/make-server-6765bfa0/announcements/:id", async (c) => {
  try {
    console.log('=== DELETE /announcements/:id request ===');
    
    const user = await getAuthenticatedUser(c.req.raw);
    
    if (!user) {
      console.log('✗ User not authenticated');
      return c.json({ error: "Unauthorized - authentication required" }, 401);
    }
    
    console.log(`✓ User authenticated: ${user.email}`);
    
    const announcementId = c.req.param('id');
    console.log(`Deleting announcement: ${announcementId}`);
    
    // Check if announcement exists
    const existingAnnouncement = await kv.get(announcementId);
    if (!existingAnnouncement) {
      console.log('✗ Announcement not found');
      return c.json({ error: "Announcement not found" }, 404);
    }
    
    // Check if user is the owner or admin
    const adminEmails = ['admin@greenarea.ru', 'admin@test.com'];
    const isAdmin = adminEmails.includes(user.email || '');
    const isOwner = existingAnnouncement.userId === user.id;
    
    if (!isOwner && !isAdmin) {
      console.log('✗ User is not the owner or admin');
      return c.json({ error: "Forbidden - you can only delete your own announcements" }, 403);
    }
    
    console.log(`✓ Deleting announcement: ${announcementId} (admin: ${isAdmin}, owner: ${isOwner})`);
    await kv.del(announcementId);
    console.log('✓ Announcement deleted successfully');
    
    return c.json({ success: true });
  } catch (error) {
    console.log(`✗ Delete announcement error: ${error}`);
    return c.json({ error: "Error deleting announcement" }, 500);
  }
});

// Update message endpoint (requires auth - only owner or admin can edit)
app.put("/make-server-6765bfa0/messages/:id", async (c) => {
  try {
    console.log('=== PUT /messages/:id request ===');
    
    const user = await getAuthenticatedUser(c.req.raw);
    
    if (!user) {
      console.log('✗ User not authenticated');
      return c.json({ error: "Unauthorized - authentication required" }, 401);
    }
    
    console.log(`✓ User authenticated: ${user.email}`);
    
    const messageId = c.req.param('id');
    console.log(`Updating message: ${messageId}`);
    
    // Check if message exists
    const existingMessage = await kv.get(messageId);
    if (!existingMessage) {
      console.log('✗ Message not found');
      return c.json({ error: "Message not found" }, 404);
    }
    
    // Check if user is the owner or admin
    const adminEmails = ['admin@greenarea.ru', 'admin@test.com'];
    const isAdmin = adminEmails.includes(user.email || '');
    const isOwner = existingMessage.userId === user.id;
    
    // Only owner can edit messages (not admin)
    if (!isOwner) {
      console.log('✗ User is not the owner of this message');
      return c.json({ error: "Forbidden - you can only edit your own messages" }, 403);
    }
    
    console.log(`✓ User authorized to edit`);
    
    const { content } = await c.req.json();
    
    // Validate field length
    if (!content || !content.trim()) {
      return c.json({ error: "Содержание не может быть пустым" }, 400);
    }
    
    if (content.length > 2000) {
      return c.json({ error: "Сообщение не может быть длиннее 2000 символов" }, 400);
    }
    
    const updatedMessage = {
      ...existingMessage,
      content: content.trim(),
      edited: true,
      editedAt: new Date().toISOString(),
    };
    
    console.log(`✓ Updating message: ${messageId}`);
    await kv.set(messageId, updatedMessage);
    console.log('✓ Message updated successfully');
    
    return c.json({ success: true, message: updatedMessage });
  } catch (error) {
    console.log(`✗ Update message error: ${error}`);
    return c.json({ error: "Error updating message" }, 500);
  }
});

// Delete message endpoint (requires auth - owner or admin can delete)
app.delete("/make-server-6765bfa0/messages/:id", async (c) => {
  try {
    console.log('=== DELETE /messages/:id request ===');
    
    const user = await getAuthenticatedUser(c.req.raw);
    
    if (!user) {
      console.log('✗ User not authenticated');
      return c.json({ error: "Unauthorized - authentication required" }, 401);
    }
    
    console.log(`✓ User authenticated: ${user.email}`);
    
    const messageId = c.req.param('id');
    console.log(`Deleting message: ${messageId}`);
    
    // Check if message exists
    const existingMessage = await kv.get(messageId);
    if (!existingMessage) {
      console.log('✗ Message not found');
      return c.json({ error: "Message not found" }, 404);
    }
    
    // Check if user is the owner or admin
    const adminEmails = ['admin@greenarea.ru', 'admin@test.com'];
    const isAdmin = adminEmails.includes(user.email || '');
    const isOwner = existingMessage.userId === user.id;
    
    if (!isOwner && !isAdmin) {
      console.log('✗ User is not the owner or admin');
      return c.json({ error: "Forbidden - you can only delete your own messages" }, 403);
    }
    
    console.log(`✓ Deleting message: ${messageId} (admin: ${isAdmin}, owner: ${isOwner})`);
    await kv.del(messageId);
    console.log('✓ Message deleted successfully');
    
    return c.json({ success: true });
  } catch (error) {
    console.log(`✗ Delete message error: ${error}`);
    return c.json({ error: "Error deleting message" }, 500);
  }
});

Deno.serve(app.fetch);