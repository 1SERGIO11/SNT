import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Button } from './ui/button';
import { useAuth } from '../contexts/AuthContext';
import { User, MapPin, Phone, Home, Loader2 } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

export function SettingsSection() {
  const { user, userProfile, updateProfile } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    plotNumber: userProfile?.plotNumber || '',
    phone: userProfile?.phone || '',
    address: userProfile?.address || '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    const result = await updateProfile(formData);

    if (result.error) {
      toast.error('Ошибка при сохранении', {
        description: result.error,
      });
    } else {
      toast.success('Настройки сохранены', {
        description: 'Ваши данные успешно обновлены',
      });
    }

    setIsLoading(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-gray-900 dark:text-gray-100 mb-2">Настройки профиля</h2>
        <p className="text-gray-600 dark:text-gray-400">Управление вашими личными данными</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-gray-100">
              <User className="w-5 h-5" />
              Информация об аккаунте
            </CardTitle>
            <CardDescription className="dark:text-gray-400">
              Основные данные вашей учетной записи
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="text-sm text-gray-600 dark:text-gray-400">Имя</Label>
              <p className="text-gray-900 dark:text-gray-100">{user?.user_metadata?.name || 'Не указано'}</p>
            </div>
            <div>
              <Label className="text-sm text-gray-600 dark:text-gray-400">Email</Label>
              <p className="text-gray-900 dark:text-gray-100">{user?.email}</p>
            </div>
            <div className="pt-2 text-xs text-gray-500 dark:text-gray-400">
              Для изменения имени и email обратитесь к администратору
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-gray-100">
              <MapPin className="w-5 h-5" />
              Личные данные
            </CardTitle>
            <CardDescription className="dark:text-gray-400">
              Информация о вашем участке и контактные данные
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="plotNumber" className="flex items-center gap-2">
                  <Home className="w-4 h-4" />
                  Номер участка
                </Label>
                <Input
                  id="plotNumber"
                  placeholder="Например: 42"
                  value={formData.plotNumber}
                  onChange={(e) => setFormData({ ...formData, plotNumber: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone" className="flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  Телефон
                </Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="+7 (XXX) XXX-XX-XX"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="address" className="flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Адрес (необязательно)
                </Label>
                <Input
                  id="address"
                  placeholder="Город, улица, дом"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                />
              </div>

              <Button 
                type="submit" 
                className="w-full bg-green-600 hover:bg-green-700 dark:bg-green-500 dark:hover:bg-green-600"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Сохранение...
                  </>
                ) : (
                  'Сохранить изменения'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
