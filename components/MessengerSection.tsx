import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from './ui/dropdown-menu';
import { Send, Loader2, MoreVertical, Edit, Trash2 } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { useAuth } from '../contexts/AuthContext';
import { AuthForm } from './AuthForm';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface Message {
  id: string;
  sender: string;
  senderInitials: string;
  content: string;
  timestamp: string;
  userId?: string;
  edited?: boolean;
  editedAt?: string;
  isAdmin?: boolean;
}

export function MessengerSection() {
  const { user, accessToken, isAdmin } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  
  // Edit state
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingMessage, setEditingMessage] = useState<Message | null>(null);
  const [editContent, setEditContent] = useState('');
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  // Check server health on mount
  useEffect(() => {
    const checkHealth = async () => {
      try {
        console.log('=== SERVER HEALTH CHECK ===');
        const url = `https://${projectId}.supabase.co/functions/v1/make-server-6765bfa0/health`;
        
        const response = await fetch(url, {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        });
        
        if (!response.ok) {
          const errorText = await response.text();
          console.error('Health check failed. Status:', response.status);
          setServerError(`Сервер недоступен (HTTP ${response.status}). Проверьте, что Edge Function развернута.`);
        } else {
          const data = await response.json();
          console.log('✓ Server is healthy:', data);
          setServerError(null);
        }
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        console.error('✗ Server health check error:', errorMessage);
        setServerError('Не удается подключиться к серверу. Edge Function может быть не развернута.');
      }
    };
    
    checkHealth();
  }, []);

  // Fetch messages when authenticated
  useEffect(() => {
    if (user && accessToken && serverError === null) {
      // Initial fetch with a small delay to ensure token is ready
      const timer = setTimeout(() => {
        fetchMessages();
      }, 100);
      
      // Poll for new messages every 5 seconds (silent mode to avoid flickering)
      const interval = setInterval(() => {
        fetchMessages(true);
      }, 5000);
      
      return () => {
        clearTimeout(timer);
        clearInterval(interval);
      };
    }
  }, [user, accessToken, serverError]);

  // Auto scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const fetchMessages = async (silent = false) => {
    if (!accessToken) {
      console.log('No access token available');
      return;
    }

    if (!silent) {
      setIsLoading(true);
    }
    
    try {
      console.log('Fetching messages from server...');
      const url = `https://${projectId}.supabase.co/functions/v1/make-server-6765bfa0/messages`;
      
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
          'x-user-token': accessToken,
        },
      });

      if (response.ok) {
        const data = await response.json();
        console.log('=== MESSAGES RESPONSE ===');
        console.log('Full response:', JSON.stringify(data));
        
        if (data.messages && data.messages.length >= 0) {
          const serverMessages = data.messages;
          // Sort by timestamp, oldest first
          serverMessages.sort((a: Message, b: Message) => 
            new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
          );
          console.log('✅ Setting messages to state:', serverMessages.length, 'items');
          setMessages(serverMessages);
        } else {
          console.log('⚠️ No messages in response');
          setMessages([]);
        }
      } else {
        const errorText = await response.text();
        console.error('❌ Failed to fetch messages. Status:', response.status, 'Body:', errorText);
        
        if (response.status === 401) {
          console.error('Authentication failed - check that access token is valid');
          setServerError('Ошибка аутентификации. Попробуйте выйти и войти заново.');
        } else {
          setServerError(`Ошибка загрузки сообщений: HTTP ${response.status} - ${errorText}`);
        }
      }
    } catch (error) {
      console.error('Exception while fetching messages:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      
      if (errorMessage.includes('Failed to fetch')) {
        setServerError('Не удается подключиться к серверу. Edge Function может быть не развернута.');
      } else if (errorMessage.includes('NetworkError')) {
        setServerError('Ошибка сети. Проверьте подключение к интернету.');
      } else {
        setServerError(`Ошибка: ${errorMessage}`);
      }
    } finally {
      if (!silent) {
        setIsLoading(false);
      }
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !accessToken) return;

    if (newMessage.length > 2000) {
      toast.error('Сообщение не может быть длиннее 2000 символов');
      return;
    }

    setIsSending(true);
    const messageContent = newMessage;
    
    try {
      const url = `https://${projectId}.supabase.co/functions/v1/make-server-6765bfa0/messages`;
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`,
          'x-user-token': accessToken
        },
        body: JSON.stringify({ content: messageContent })
      });

      if (response.ok) {
        setNewMessage('');
        await fetchMessages(false);
        
        if (serverError) {
          setServerError(null);
        }
      } else {
        const errorText = await response.text();
        console.error('❌ Server error. Status:', response.status, 'Body:', errorText);
        toast.error('Ошибка отправки сообщения', { description: `HTTP ${response.status}` });
      }
    } catch (error) {
      console.error('❌ Network error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      
      if (errorMessage.includes('Failed to fetch')) {
        toast.error('Не удается подключиться к серверу', { 
          description: 'Edge Function может быть не ра����вернута.'
        });
        setServerError('Не удается подключиться к серверу. Edge Function может быть не развернута.');
      } else {
        toast.error('Ошибка отправки', { description: errorMessage });
      }
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleEditClick = (message: Message) => {
    setEditingMessage(message);
    setEditContent(message.content);
    setEditDialogOpen(true);
  };

  const handleEditSubmit = async () => {
    if (!editingMessage || !accessToken) return;

    if (!editContent.trim()) {
      toast.error('Сообщение не может быть пустым');
      return;
    }

    if (editContent.length > 2000) {
      toast.error('Сообщение не может быть длиннее 2000 символов');
      return;
    }

    setIsSavingEdit(true);
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-6765bfa0/messages/${editingMessage.id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`,
            'x-user-token': accessToken,
          },
          body: JSON.stringify({ content: editContent.trim() }),
        }
      );

      if (response.ok) {
        toast.success('Сообщение обновлено');
        setEditDialogOpen(false);
        fetchMessages(false);
      } else {
        const errorData = await response.json();
        toast.error(errorData.error || 'Ошибка при обновлении сообщения');
      }
    } catch (error) {
      console.error('Error updating message:', error);
      toast.error('Ошибка при обновлении сообщения');
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleDeleteMessage = async (messageId: string) => {
    if (!accessToken) return;

    if (!confirm('Вы уверены, что хотите удалить это сообщение?')) {
      return;
    }

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-6765bfa0/messages/${messageId}`,
        {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'x-user-token': accessToken,
          },
        }
      );

      if (response.ok) {
        toast.success('Сообщение удалено');
        fetchMessages(false);
      } else {
        const errorData = await response.json();
        toast.error(errorData.error || 'Ошибка при удалении сообщения');
      }
    } catch (error) {
      console.error('Error deleting message:', error);
      toast.error('Ошибка при удалении сообщения');
    }
  };

  // Show auth form if not authenticated
  if (!user) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-gray-900 dark:text-gray-100 mb-2">Общий чат СНТ</h2>
          <p className="text-gray-600 dark:text-gray-400">Для доступа к чату необходима авторизация</p>
        </div>
        <AuthForm />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-gray-900 dark:text-gray-100 mb-2">Общий чат СНТ</h2>
        <p className="text-gray-600 dark:text-gray-400">Общение с соседями и правлением</p>
      </div>

      {serverError && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <div className="text-red-600 dark:text-red-400 text-xl">⚠️</div>
            <div className="flex-1">
              <p className="text-red-900 dark:text-red-200 mb-2">{serverError}</p>
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => window.location.reload()}
                  className="text-sm text-blue-600 hover:underline"
                >
                  🔄 Обновить страницу
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <Card className="h-[500px] md:h-[600px] flex flex-col bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
        <CardHeader className="border-b dark:border-gray-700 flex-shrink-0">
          <div className="flex items-center justify-between">
            <CardTitle className="text-gray-900 dark:text-gray-100">Общий чат</CardTitle>
            <Badge variant="secondary">
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                `${messages.length} сообщений`
              )}
            </Badge>
          </div>
        </CardHeader>
        
        <CardContent className="flex-1 p-0 flex flex-col min-h-0 overflow-hidden">
          <div className="flex-1 overflow-y-auto px-4 py-4">
            <div className="space-y-4">
              {isLoading ? (
                <div className="flex items-center justify-center h-32">
                  <Loader2 className="w-8 h-8 animate-spin text-gray-400 dark:text-gray-500" />
                </div>
              ) : messages.length === 0 ? (
                <div className="flex items-center justify-center h-32 text-gray-500 dark:text-gray-400">
                  Пока нет сообщений. Начните общение!
                </div>
              ) : (
                messages.filter(message => message && message.id).map((message) => {
                  const isOwn = message?.userId && user?.id ? message.userId === user.id : false;
                  const canEdit = isOwn || isAdmin;
                  
                  return (
                    <div
                      key={message.id}
                      className={`flex gap-3 ${isOwn ? 'flex-row-reverse' : ''} group`}
                    >
                      <Avatar className="w-10 h-10 flex-shrink-0 relative">
                        <AvatarFallback className={
                          message.isAdmin 
                            ? 'bg-gradient-to-br from-yellow-500 to-orange-600 text-white ring-2 ring-yellow-400 ring-offset-2' 
                            : isOwn 
                              ? 'bg-blue-600 text-white' 
                              : 'bg-green-600 text-white'
                        }>
                          {message.senderInitials}
                        </AvatarFallback>
                        {message.isAdmin && (
                          <div className="absolute -top-1 -right-1 w-5 h-5 bg-yellow-500 rounded-full flex items-center justify-center text-xs shadow-md">
                            ⭐
                          </div>
                        )}
                      </Avatar>
                      
                      <div className={`flex-1 min-w-0 ${isOwn ? 'text-right' : ''}`}>
                        <div className={`flex items-center gap-2 mb-1 ${isOwn ? 'justify-end' : ''}`}>
                          {isOwn ? (
                            <>
                              <span className="text-xs text-gray-500 dark:text-gray-400">
                                {new Date(message.timestamp).toLocaleString('ru-RU', {
                                  month: '2-digit',
                                  day: '2-digit',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                                {message.edited && ' (ред.)'}
                              </span>
                              <div className="flex items-center gap-1">
                                <span className="text-sm text-gray-900 dark:text-gray-100">{message.sender}</span>
                                {message.isAdmin && (
                                  <Badge variant="secondary" className="text-xs px-1.5 py-0 bg-gradient-to-r from-yellow-400 to-orange-500 text-white border-0">
                                    АДМИН
                                  </Badge>
                                )}
                              </div>
                            </>
                          ) : (
                            <>
                              <div className="flex items-center gap-1">
                                <span className="text-sm text-gray-900 dark:text-gray-100">{message.sender}</span>
                                {message.isAdmin && (
                                  <Badge variant="secondary" className="text-xs px-1.5 py-0 bg-gradient-to-r from-yellow-400 to-orange-500 text-white border-0">
                                    АДМИН
                                  </Badge>
                                )}
                              </div>
                              <span className="text-xs text-gray-500 dark:text-gray-400">
                                {new Date(message.timestamp).toLocaleString('ru-RU', {
                                  month: '2-digit',
                                  day: '2-digit',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                                {message.edited && ' (ред.)'}
                              </span>
                            </>
                          )}
                        </div>
                        
                        <div className={`relative inline-flex items-start gap-1 ${isOwn ? 'flex-row-reverse' : ''}`}>
                          <div
                            className={`inline-block rounded-lg px-4 py-2 max-w-[280px] md:max-w-md break-words ${
                              isOwn
                                ? 'bg-blue-600 dark:bg-blue-500 text-white'
                                : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-gray-100'
                            }`}
                          >
                            <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                          </div>
                          
                          {canEdit && (
                            <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button 
                                    variant="ghost" 
                                    size="sm" 
                                    className="h-6 w-6 p-0 bg-white dark:bg-gray-700 shadow-sm hover:bg-gray-100 dark:hover:bg-gray-600"
                                  >
                                    <MoreVertical className="w-3 h-3" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align={isOwn ? 'start' : 'end'}>
                                  {isOwn && (
                                    <DropdownMenuItem onClick={() => handleEditClick(message)}>
                                      <Edit className="w-4 h-4 mr-2" />
                                      Редактировать
                                    </DropdownMenuItem>
                                  )}
                                  <DropdownMenuItem 
                                    onClick={() => handleDeleteMessage(message.id)}
                                    className="text-red-600"
                                  >
                                    <Trash2 className="w-4 h-4 mr-2" />
                                    Удалить
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={scrollRef} />
            </div>
          </div>

          <div className="border-t dark:border-gray-700 p-4 flex-shrink-0">
            <div className="flex gap-2">
              <Input
                placeholder="Введите сообщение (макс. 2000 символов)..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                className="flex-1"
                disabled={isSending}
                maxLength={2000}
              />
              <Button 
                onClick={handleSendMessage} 
                className="bg-green-600 hover:bg-green-700 dark:bg-green-500 dark:hover:bg-green-600"
                disabled={isSending || !newMessage.trim()}
              >
                {isSending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </Button>
            </div>
            {newMessage.length > 0 && (
              <p className="text-xs text-gray-500 mt-1">{newMessage.length}/2000</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Редактировать сообщение</DialogTitle>
            <DialogDescription>
              Измените текст сообщения
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                placeholder="Текст сообщения..."
                rows={6}
                maxLength={2000}
              />
              <p className="text-xs text-gray-500">{editContent.length}/2000</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)} disabled={isSavingEdit}>
              Отмена
            </Button>
            <Button onClick={handleEditSubmit} disabled={isSavingEdit} className="bg-green-600 hover:bg-green-700">
              {isSavingEdit ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Сохранение...
                </>
              ) : (
                'Сохранить'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
