import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Switch } from './ui/switch';
import { Calendar, Loader2, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { CreateNewsDialog } from './CreateNewsDialog';
import { useAuth } from '../contexts/AuthContext';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface NewsItem {
  id: string;
  title: string;
  date: string;
  category: string;
  content: string;
  urgent: boolean;
}

export function NewsSection() {
  const { isAdmin, accessToken } = useAuth();
  const [news, setNews] = useState<NewsItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [displayCount, setDisplayCount] = useState(4); // Show 4 by default
  const [editingNews, setEditingNews] = useState<NewsItem | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editFormData, setEditFormData] = useState({
    category: '',
    title: '',
    content: '',
    urgent: false,
  });
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  const fetchNews = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-6765bfa0/news`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        console.log('=== NEWS RESPONSE ===');
        console.log('Full response:', JSON.stringify(data));
        console.log('News array:', data.news);
        console.log('News count:', data.news?.length || 0);
        
        if (data.news && data.news.length > 0) {
          const serverNews = data.news;
          // Sort by date, newest first
          serverNews.sort((a: NewsItem, b: NewsItem) => new Date(b.date).getTime() - new Date(a.date).getTime());
          console.log('✅ Setting news to state:', serverNews.length, 'items');
          setNews(serverNews);
        } else {
          console.log('⚠️ No news in response, setting empty array');
          setNews([]);
        }
      } else {
        console.error('❌ Failed to fetch news. Status:', response.status);
        const errorText = await response.text();
        console.error('Error response:', errorText);
        setNews([]);
      }
    } catch (error) {
      console.error('Error fetching news:', error);
      setNews([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchNews();
  }, []);

  const handleEditClick = (newsItem: NewsItem) => {
    setEditingNews(newsItem);
    setEditFormData({
      category: newsItem.category,
      title: newsItem.title,
      content: newsItem.content,
      urgent: newsItem.urgent,
    });
    setEditDialogOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!editFormData.category || !editFormData.title || !editFormData.content || !editingNews) {
      toast.error('Заполните все поля');
      return;
    }

    setIsSaving(true);
    console.log('✏️ Updating news:', editingNews.id, editFormData);

    try {
      const url = `https://${projectId}.supabase.co/functions/v1/make-server-6765bfa0/news/${editingNews.id}`;
      console.log('Sending PUT to:', url);
      
      const response = await fetch(url, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`,
          'x-user-token': accessToken || '',
        },
        body: JSON.stringify(editFormData),
      });

      console.log('Response status:', response.status);

      if (response.ok) {
        const data = await response.json();
        console.log('✅ News updated successfully:', data);
        
        setEditDialogOpen(false);
        setEditingNews(null);
        
        toast.success('Новость обновлена', {
          description: 'Обновляем ленту...',
        });
        
        // Refresh the list immediately
        console.log('🔄 Refreshing news list...');
        await fetchNews();
        console.log('✅ List refreshed');
      } else {
        const error = await response.text();
        console.error('❌ Server error:', error);
        toast.error('Ошибка при обновлении', { description: error });
      }
    } catch (error) {
      console.error('❌ Network error:', error);
      toast.error('Ошибка подключения', {
        description: 'Не удалось обновить новость',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (newsId: string) => {
    if (!confirm('Вы уверены, что хотите удалить эту новость?')) {
      return;
    }

    setIsDeleting(newsId);
    console.log('🗑️ Deleting news:', newsId);

    try {
      const url = `https://${projectId}.supabase.co/functions/v1/make-server-6765bfa0/news/${newsId}`;
      console.log('Sending DELETE to:', url);
      
      const response = await fetch(url, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
          'x-user-token': accessToken || '',
        },
      });

      console.log('Response status:', response.status);

      if (response.ok) {
        console.log('✅ News deleted successfully');
        
        toast.success('Новость удалена', {
          description: 'Обновляем ленту...',
        });
        
        // Refresh the list immediately
        console.log('🔄 Refreshing news list...');
        await fetchNews();
        console.log('✅ List refreshed');
      } else {
        const error = await response.text();
        console.error('❌ Server error:', error);
        toast.error('Ошибка при удалении', { description: error });
      }
    } catch (error) {
      console.error('❌ Network error:', error);
      toast.error('Ошибка подключения', {
        description: 'Не удалось удалить новость',
      });
    } finally {
      setIsDeleting(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-gray-900 dark:text-gray-100 mb-2">Новости СНТ</h2>
          <p className="text-gray-600 dark:text-gray-400">Актуальные новости и события нашего товарищества</p>
        </div>
        {isAdmin && <CreateNewsDialog onNewsCreated={fetchNews} />}
      </div>

      {isLoading && (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="w-8 h-8 animate-spin text-green-600 dark:text-green-400" />
        </div>
      )}

      {!isLoading && news.length === 0 && (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
          <p className="mb-2">Пока нет новостей</p>
          {isAdmin && <p className="text-sm">Добавьте первую новость используя кнопку выше</p>}
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        {news.slice(0, displayCount).map((newsItem) => (
          <Card key={newsItem.id} className={`bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 ${newsItem.urgent ? 'border-orange-300 dark:border-orange-600 bg-orange-50/50 dark:bg-orange-900/20' : ''}`}>
            <CardHeader>
              <div className="flex items-start justify-between gap-2">
                <Badge variant={newsItem.urgent ? 'destructive' : 'secondary'}>
                  {newsItem.category}
                </Badge>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1 text-gray-500 dark:text-gray-400">
                    <Calendar className="w-4 h-4" />
                    <span className="text-sm">
                      {new Date(newsItem.date).toLocaleDateString('ru-RU')}
                    </span>
                  </div>
                  {isAdmin && (
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEditClick(newsItem)}
                        className="h-8 w-8 p-0"
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(newsItem.id)}
                        disabled={isDeleting === newsItem.id}
                        className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        {isDeleting === newsItem.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Trash2 className="w-4 h-4" />
                        )}
                      </Button>
                    </div>
                  )}
                </div>
              </div>
              <CardTitle className="mt-2 text-gray-900 dark:text-gray-100">{newsItem.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-gray-700 dark:text-gray-300">
                {newsItem.content}
              </CardDescription>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Show more button */}
      {displayCount < news.length && (
        <div className="flex justify-center">
          <Button
            variant="outline"
            onClick={() => setDisplayCount(prev => prev + 4)}
            className="border-green-600 text-green-600 hover:bg-green-50"
          >
            Показать ещё ({news.length - displayCount} осталось)
          </Button>
        </div>
      )}

      {displayCount > 4 && news.length > 4 && (
        <div className="flex justify-center">
          <Button
            variant="outline"
            onClick={() => setDisplayCount(4)}
            className="border-gray-400 text-gray-600 hover:bg-gray-50"
          >
            Свернуть
          </Button>
        </div>
      )}

      {/* Edit Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Редактировать новость</DialogTitle>
            <DialogDescription>
              Внесите изменения в новость
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEditSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit-category">Категория</Label>
              <Select
                value={editFormData.category}
                onValueChange={(value) => setEditFormData({ ...editFormData, category: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Выберите категорию" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Важное">Важное</SelectItem>
                  <SelectItem value="Информация">Информация</SelectItem>
                  <SelectItem value="Новости">Новости</SelectItem>
                  <SelectItem value="Мероприятия">Мероприятия</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-title">Заголовок</Label>
              <Input
                id="edit-title"
                placeholder="Заголовок новости"
                value={editFormData.title}
                onChange={(e) => setEditFormData({ ...editFormData, title: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-content">Содержание</Label>
              <Textarea
                id="edit-content"
                placeholder="Текст новости..."
                rows={5}
                value={editFormData.content}
                onChange={(e) => setEditFormData({ ...editFormData, content: e.target.value })}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="edit-urgent">Срочная новость</Label>
                <p className="text-sm text-gray-500">
                  Будет выделена оранжевым цветом
                </p>
              </div>
              <Switch
                id="edit-urgent"
                checked={editFormData.urgent}
                onCheckedChange={(checked) => setEditFormData({ ...editFormData, urgent: checked })}
              />
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditDialogOpen(false)}
                disabled={isSaving}
              >
                Отмена
              </Button>
              <Button
                type="submit"
                className="bg-green-600 hover:bg-green-700"
                disabled={isSaving}
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Сохранение...
                  </>
                ) : (
                  'Сохранить'
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
