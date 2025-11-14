import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Switch } from './ui/switch';
import { Plus, Loader2 } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { useAuth } from '../contexts/AuthContext';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface CreateNewsDialogProps {
  onNewsCreated: () => void;
}

export function CreateNewsDialog({ onNewsCreated }: CreateNewsDialogProps) {
  const { isAdmin, accessToken } = useAuth();
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    category: '',
    title: '',
    content: '',
    urgent: false,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.category || !formData.title || !formData.content) {
      toast.error('Заполните все поля');
      return;
    }

    if (formData.title.length > 200) {
      toast.error('Заголовок не может быть длиннее 200 символов');
      return;
    }

    if (formData.content.length > 5000) {
      toast.error('Содержание не может быть длиннее 5000 символов');
      return;
    }

    setIsLoading(true);
    console.log('📰 Creating news:', formData);

    try {
      const url = `https://${projectId}.supabase.co/functions/v1/make-server-6765bfa0/news`;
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
        console.log('✅ News created successfully:', data);
        
        setFormData({ category: '', title: '', content: '', urgent: false });
        setOpen(false);
        
        toast.success('Новость опубликована', {
          description: 'Обновляем ленту...',
        });
        
        // Refresh the list immediately
        console.log('🔄 Refreshing news list...');
        await onNewsCreated();
        console.log('✅ List refreshed');
      } else {
        const error = await response.text();
        console.error('❌ Server error:', error);
        toast.error('Ошибка при публикации', { description: error });
      }
    } catch (error) {
      console.error('❌ Network error:', error);
      toast.error('Ошибка подключения', {
        description: 'Не удалось опубликовать новость',
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!isAdmin) {
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-green-600 hover:bg-green-700">
          <Plus className="w-4 h-4 mr-2" />
          Добавить новость
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Новая новость</DialogTitle>
          <DialogDescription>
            Опубликуйте новость для всех членов СНТ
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
                <SelectItem value="Важное">Важное</SelectItem>
                <SelectItem value="Информация">Информация</SelectItem>
                <SelectItem value="Новости">Новости</SelectItem>
                <SelectItem value="Мероприятия">Мероприят��я</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="title">Заголовок (макс. 200 символов)</Label>
            <Input
              id="title"
              placeholder="Заголовок новости"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              maxLength={200}
            />
            {formData.title.length > 0 && (
              <p className="text-xs text-gray-500">{formData.title.length}/200</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="content">Содержание (макс. 5000 символов)</Label>
            <Textarea
              id="content"
              placeholder="Текст новости..."
              rows={5}
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              maxLength={5000}
            />
            {formData.content.length > 0 && (
              <p className="text-xs text-gray-500">{formData.content.length}/5000</p>
            )}
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="urgent">Срочная новость</Label>
              <p className="text-sm text-gray-500">
                Будет выделена оранжевым цветом
              </p>
            </div>
            <Switch
              id="urgent"
              checked={formData.urgent}
              onCheckedChange={(checked) => setFormData({ ...formData, urgent: checked })}
            />
          </div>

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
