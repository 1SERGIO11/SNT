import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { PhoneInput } from './PhoneInput';
import { Plus, Loader2 } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { useAuth } from '../contexts/AuthContext';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface CreateAnnouncementDialogProps {
  onAnnouncementCreated: () => void;
}

export function CreateAnnouncementDialog({ onAnnouncementCreated }: CreateAnnouncementDialogProps) {
  const { user, accessToken } = useAuth();
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [contactType, setContactType] = useState<'phone' | 'email'>('phone');
  const [formData, setFormData] = useState({
    category: '',
    title: '',
    content: '',
    contact: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.category || !formData.title || !formData.content || !formData.contact) {
      toast.error('Заполните все поля');
      return;
    }

    if (formData.title.length > 100) {
      toast.error('Заголовок не может быть длиннее 100 символов');
      return;
    }

    if (formData.content.length > 1000) {
      toast.error('Описание не может быть длиннее 1000 символов');
      return;
    }

    if (formData.contact.length > 100) {
      toast.error('Контакты не могут быть длиннее 100 символов');
      return;
    }

    setIsLoading(true);
    console.log('📤 Creating announcement:', formData);

    try {
      const url = `https://${projectId}.supabase.co/functions/v1/make-server-6765bfa0/announcements`;
      console.log('Sending POST to:', url);
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`,
          'x-user-token': accessToken || '',
        },
        body: JSON.stringify(formData),
      });

      console.log('Response status:', response.status);

      if (response.ok) {
        const data = await response.json();
        console.log('✅ Announcement created successfully:', data);
        
        setFormData({ category: '', title: '', content: '', contact: '' });
        setOpen(false);
        
        toast.success('Объявление опубликовано', {
          description: 'Обновляем список...',
        });
        
        // Refresh the list immediately
        console.log('🔄 Refreshing announcements list...');
        await onAnnouncementCreated();
        console.log('✅ List refreshed');
      } else {
        const error = await response.text();
        console.error('❌ Server error:', error);
        toast.error('Ошибка при публикации', { description: error });
      }
    } catch (error) {
      console.error('❌ Network error:', error);
      toast.error('Ошибка подключения', {
        description: 'Не удалось опубликовать объявление',
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) {
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-green-600 hover:bg-green-700">
          <Plus className="w-4 h-4 mr-2" />
          Добавить объявление
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Новое объявление</DialogTitle>
          <DialogDescription>
            Создайте объявление для других членов СНТ
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="category">Категория</Label>
            <Select
              value={formData.category}
              onValueChange={(value) => setFormData({ ...formData, category: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Выберите категорию" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Продам">Продам</SelectItem>
                <SelectItem value="Куплю">Куплю</SelectItem>
                <SelectItem value="Услуги">Услуги</SelectItem>
                <SelectItem value="Отдам">Отдам</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="title">Заголовок (макс. 100 символов)</Label>
            <Input
              id="title"
              placeholder="Краткое описание объявления"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              maxLength={100}
            />
            <p className="text-xs text-gray-500">{formData.title.length}/100</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="content">Описание (макс. 1000 символов)</Label>
            <Textarea
              id="content"
              placeholder="Подробное описание..."
              rows={4}
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              maxLength={1000}
            />
            <p className="text-xs text-gray-500">{formData.content.length}/1000</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="contact-type">Тип контакта</Label>
            <Select
              value={contactType}
              onValueChange={(value: 'phone' | 'email') => {
                setContactType(value);
                setFormData({ ...formData, contact: '' });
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

          {contactType === 'phone' ? (
            <PhoneInput
              id="contact"
              value={formData.contact}
              onChange={(value) => setFormData({ ...formData, contact: value })}
              placeholder="(XXX) XXX-XX-XX"
            />
          ) : (
            <div className="space-y-2">
              <Label htmlFor="contact">Email</Label>
              <Input
                id="contact"
                type="email"
                placeholder="email@example.com"
                value={formData.contact}
                onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                maxLength={100}
              />
              <p className="text-xs text-gray-500">{formData.contact.length}/100</p>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={isLoading}
            >
              Отмена
            </Button>
            <Button
              type="submit"
              className="bg-green-600 hover:bg-green-700"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Публикация...
                </>
              ) : (
                'Опубликовать'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
