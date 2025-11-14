import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from './ui/dropdown-menu';
import { Phone, Mail, Loader2, Search, X, MoreVertical, Edit, Trash2 } from 'lucide-react';
import { CreateAnnouncementDialog } from './CreateAnnouncementDialog';
import { PhoneInput } from './PhoneInput';
import { useAuth } from '../contexts/AuthContext';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { toast } from 'sonner@2.0.3';

interface Announcement {
  id: string;
  author: string;
  authorInitials: string;
  date: string;
  category: string;
  title: string;
  content: string;
  contact: string;
  userId?: string;
}

const categoryColors: Record<string, string> = {
  'Продам': 'bg-blue-100 text-blue-800',
  'Куплю': 'bg-green-100 text-green-800',
  'Услуги': 'bg-purple-100 text-purple-800',
  'Отдам': 'bg-orange-100 text-orange-800'
};

export function AnnouncementsSection() {
  const { user, accessToken, isAdmin } = useAuth();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [displayCount, setDisplayCount] = useState(6); // Show 6 by default
  const [selectedCategory, setSelectedCategory] = useState<string>('Все');
  const [showOnlyMy, setShowOnlyMy] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Edit state
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState<Announcement | null>(null);
  const [editCategory, setEditCategory] = useState('');
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editContact, setEditContact] = useState('');
  const [editContactType, setEditContactType] = useState<'phone' | 'email'>('phone');
  const [isSaving, setIsSaving] = useState(false);
  
  const categories = ['Все', 'Продам', 'Куплю', 'Услуги', 'Отдам'];
  const editCategories = ['Продам', 'Куплю', 'Услуги', 'Отдам'];

  const fetchAnnouncements = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-6765bfa0/announcements`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        console.log('=== ANNOUNCEMENTS RESPONSE ===');
        console.log('Full response:', JSON.stringify(data));
        console.log('Announcements array:', data.announcements);
        console.log('Announcements count:', data.announcements?.length || 0);
        
        if (data.announcements && data.announcements.length > 0) {
          const serverAnnouncements = data.announcements;
          // Sort by date, newest first
          serverAnnouncements.sort((a: Announcement, b: Announcement) => new Date(b.date).getTime() - new Date(a.date).getTime());
          console.log('✅ Setting announcements to state:', serverAnnouncements.length, 'items');
          setAnnouncements(serverAnnouncements);
        } else {
          console.log('⚠️ No announcements in response, setting empty array');
          setAnnouncements([]);
        }
      } else {
        console.error('❌ Failed to fetch announcements. Status:', response.status);
        const errorText = await response.text();
        console.error('Error response:', errorText);
        setAnnouncements([]);
      }
    } catch (error) {
      console.error('Error fetching announcements:', error);
      setAnnouncements([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const handleEditClick = (announcement: Announcement) => {
    setEditingAnnouncement(announcement);
    setEditCategory(announcement.category);
    setEditTitle(announcement.title);
    setEditContent(announcement.content);
    setEditContact(announcement.contact);
    setEditContactType(announcement.contact.includes('@') ? 'email' : 'phone');
    setEditDialogOpen(true);
  };

  const handleEditSubmit = async () => {
    if (!editingAnnouncement || !accessToken) return;

    if (!editCategory || !editTitle.trim() || !editContent.trim() || !editContact.trim()) {
      toast.error('Пожалуйста, заполните все поля');
      return;
    }

    if (editTitle.length > 100) {
      toast.error('Заголовок не может быть длиннее 100 символов');
      return;
    }

    if (editContent.length > 1000) {
      toast.error('Содержание не может быть длиннее 1000 символов');
      return;
    }

    if (editContact.length > 100) {
      toast.error('Контакты не могут быть длиннее 100 символов');
      return;
    }

    setIsSaving(true);
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-6765bfa0/announcements/${editingAnnouncement.id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`,
            'x-user-token': accessToken,
          },
          body: JSON.stringify({
            category: editCategory,
            title: editTitle.trim(),
            content: editContent.trim(),
            contact: editContact.trim(),
          }),
        }
      );

      if (response.ok) {
        toast.success('Объявление обновлено');
        setEditDialogOpen(false);
        fetchAnnouncements();
      } else {
        const errorData = await response.json();
        toast.error(errorData.error || 'Ошибка при обновлении объявления');
      }
    } catch (error) {
      console.error('Error updating announcement:', error);
      toast.error('Ошибка при обновлении объявления');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (announcementId: string) => {
    if (!accessToken) return;

    if (!confirm('Вы уверены, что хотите удалить это объявление?')) {
      return;
    }

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-6765bfa0/announcements/${announcementId}`,
        {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'x-user-token': accessToken,
          },
        }
      );

      if (response.ok) {
        toast.success('Объявление удалено');
        fetchAnnouncements();
      } else {
        const errorData = await response.json();
        toast.error(errorData.error || 'Ошибка при удалении объявления');
      }
    } catch (error) {
      console.error('Error deleting announcement:', error);
      toast.error('Ошибка при удалении объявления');
    }
  };

  // Filter announcements
  const filteredAnnouncements = announcements.filter(announcement => {
    const categoryMatch = selectedCategory === 'Все' || announcement.category === selectedCategory;
    const ownerMatch = !showOnlyMy || (announcement.userId && user?.id && announcement.userId === user.id);
    
    // Search in title, content, author, and contact
    const searchMatch = !searchQuery || 
      announcement.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      announcement.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      announcement.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
      announcement.contact.toLowerCase().includes(searchQuery.toLowerCase());
    
    return categoryMatch && ownerMatch && searchMatch;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-gray-900 dark:text-gray-100 mb-2">Доска объявлений</h2>
          <p className="text-gray-600 dark:text-gray-400">Объявления от членов СНТ</p>
        </div>
        {user && <CreateAnnouncementDialog onAnnouncementCreated={fetchAnnouncements} />}
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input
          type="text"
          placeholder="Поиск по объявлениям..."
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setDisplayCount(6);
          }}
          className="pl-10 pr-10"
        />
        {searchQuery && (
          <button
            onClick={() => {
              setSearchQuery('');
              setDisplayCount(6);
            }}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Filter controls */}
      <div className="flex flex-wrap gap-3 items-center">
        <span className="text-sm text-gray-600">Категория:</span>
        {categories.map(category => (
          <Button
            key={category}
            variant={selectedCategory === category ? 'default' : 'outline'}
            size="sm"
            onClick={() => {
              setSelectedCategory(category);
              setDisplayCount(6);
            }}
            className={selectedCategory === category ? 'bg-green-600 hover:bg-green-700' : ''}
          >
            {category}
          </Button>
        ))}
        
        {user && (
          <>
            <div className="w-px h-6 bg-gray-300 mx-2" />
            <Button
              variant={showOnlyMy ? 'default' : 'outline'}
              size="sm"
              onClick={() => {
                setShowOnlyMy(!showOnlyMy);
                setDisplayCount(6);
              }}
              className={showOnlyMy ? 'bg-blue-600 hover:bg-blue-700' : ''}
            >
              Мои объявления
            </Button>
          </>
        )}
      </div>

      {isLoading && (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="w-8 h-8 animate-spin text-green-600" />
        </div>
      )}

      {!isLoading && announcements.length === 0 && !searchQuery && selectedCategory === 'Все' && !showOnlyMy && (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
          <p className="mb-2">Пока нет объявлений</p>
          {user && <p className="text-sm">Добавьте первое объявление используя кнопку выше</p>}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredAnnouncements.slice(0, displayCount).map((announcement) => (
          <Card key={announcement.id} className="hover:shadow-md dark:hover:shadow-lg dark:shadow-gray-900/50 transition-shadow bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <Avatar className="w-10 h-10">
                  <AvatarFallback className="bg-green-600 dark:bg-green-500 text-white">
                    {announcement.authorInitials}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-900 dark:text-gray-100">{announcement.author}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {new Date(announcement.date).toLocaleDateString('ru-RU')}
                  </p>
                </div>
                {user && (announcement.userId === user.id || isAdmin) && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {(announcement.userId === user.id || isAdmin) && (
                        <DropdownMenuItem onClick={() => handleEditClick(announcement)}>
                          <Edit className="w-4 h-4 mr-2" />
                          Редактировать
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem 
                        onClick={() => handleDelete(announcement.id)}
                        className="text-red-600"
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Удалить
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>
              <Badge className={`${categoryColors[announcement.category] || 'bg-gray-100 text-gray-800'} dark:opacity-90`}>
                {announcement.category}
              </Badge>
              <CardTitle className="mt-2 text-lg text-gray-900 dark:text-gray-100">{announcement.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-gray-700 dark:text-gray-300 mb-4">
                {announcement.content}
              </CardDescription>
              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                {announcement.contact.includes('@') ? (
                  <>
                    <Mail className="w-4 h-4" />
                    <a href={`mailto:${announcement.contact}`} className="hover:underline">
                      {announcement.contact}
                    </a>
                  </>
                ) : (
                  <>
                    <Phone className="w-4 h-4" />
                    <a 
                      href={`tel:${announcement.contact.replace(/\s/g, '')}`} 
                      className="hover:underline"
                    >
                      {announcement.contact}
                    </a>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Show more button */}
      {displayCount < filteredAnnouncements.length && (
        <div className="flex justify-center">
          <Button
            variant="outline"
            onClick={() => setDisplayCount(prev => prev + 6)}
            className="border-green-600 text-green-600 hover:bg-green-50"
          >
            Показать ещё ({filteredAnnouncements.length - displayCount} осталось)
          </Button>
        </div>
      )}

      {displayCount > 6 && filteredAnnouncements.length > 6 && (
        <div className="flex justify-center">
          <Button
            variant="outline"
            onClick={() => setDisplayCount(6)}
            className="border-gray-400 text-gray-600 hover:bg-gray-50"
          >
            Свернуть
          </Button>
        </div>
      )}
      
      {filteredAnnouncements.length === 0 && !isLoading && (announcements.length > 0 || searchQuery || showOnlyMy) && (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
          {searchQuery ? (
            <div>
              <p className="mb-2">Ничего не найдено по запросу "{searchQuery}"</p>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setSearchQuery('')}
              >
                Сбросить поиск
              </Button>
            </div>
          ) : showOnlyMy ? (
            'У вас пока нет объявлений'
          ) : (
            'Нет объявлений в этой категории'
          )}
        </div>
      )}

      {/* Edit Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Редактировать объявление</DialogTitle>
            <DialogDescription>
              Измените информацию об объявлении
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-category">Категория</Label>
              <Select value={editCategory} onValueChange={setEditCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="Выберите категорию" />
                </SelectTrigger>
                <SelectContent>
                  {editCategories.map(category => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-title">Заголовок (макс. 100 символов)</Label>
              <Input
                id="edit-title"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                placeholder="Например: Продам газонокосилку"
                maxLength={100}
              />
              <p className="text-xs text-gray-500">{editTitle.length}/100</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-content">Описание (макс. 1000 символов)</Label>
              <Textarea
                id="edit-content"
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                placeholder="Подробное описание..."
                rows={4}
                maxLength={1000}
              />
              <p className="text-xs text-gray-500">{editContent.length}/1000</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-contact-type">Тип контакта</Label>
              <Select
                value={editContactType}
                onValueChange={(value: 'phone' | 'email') => {
                  setEditContactType(value);
                  setEditContact('');
                }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="phone">📱 Телефон</SelectItem>
                  <SelectItem value="email">📧 Email</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            {editContactType === 'phone' ? (
              <PhoneInput
                id="edit-contact"
                value={editContact}
                onChange={setEditContact}
                placeholder="(XXX) XXX-XX-XX"
              />
            ) : (
              <div className="space-y-2">
                <Label htmlFor="edit-contact">Email</Label>
                <Input
                  id="edit-contact"
                  type="email"
                  value={editContact}
                  onChange={(e) => setEditContact(e.target.value)}
                  placeholder="email@example.com"
                  maxLength={100}
                />
                <p className="text-xs text-gray-500">{editContact.length}/100</p>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)} disabled={isSaving}>
              Отмена
            </Button>
            <Button onClick={handleEditSubmit} disabled={isSaving} className="bg-green-600 hover:bg-green-700">
              {isSaving ? (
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
