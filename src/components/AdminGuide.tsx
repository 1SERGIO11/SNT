import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Alert, AlertDescription } from './ui/alert';
import { Badge } from './ui/badge';
import { Info, Shield, Newspaper, Wrench, MessageSquare, Settings } from 'lucide-react';

export function AdminGuide() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-gray-900 mb-2 flex items-center gap-2">
          <Shield className="w-6 h-6 text-green-600" />
          Руководство администратора
        </h2>
        <p className="text-gray-600">Инструкции по управлению системой СНТ</p>
      </div>

      <Alert className="bg-green-50 border-green-200">
        <Info className="h-4 w-4 text-green-600" />
        <AlertDescription className="text-green-900">
          Вы вошли как администратор. У вас есть дополнительные возможности для управления системой.
        </AlertDescription>
      </Alert>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Newspaper className="w-5 h-5 text-blue-600" />
              Публикация новостей
            </CardTitle>
            <CardDescription>
              Только для администраторов
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-gray-700">
              Как опубликовать новость:
            </p>
            <ol className="text-sm text-gray-600 space-y-2 list-decimal list-inside">
              <li>Перейдите на вкладку "Новости"</li>
              <li>Нажмите кнопку "Добавить новость"</li>
              <li>Выберите категорию</li>
              <li>Введите заголовок и текст</li>
              <li>При необходимости отметьте как срочную</li>
              <li>Нажмите "Опубликовать"</li>
            </ol>
            <Badge className="bg-blue-100 text-blue-800">
              Доступно только админам
            </Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wrench className="w-5 h-5 text-purple-600" />
              Диагностика системы
            </CardTitle>
            <CardDescription>
              Мониторинг и отладка
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-gray-700">
              Вкладка "Диагностика" содержит:
            </p>
            <ul className="text-sm text-gray-600 space-y-2 list-disc list-inside">
              <li>Проверка здоровья сервера</li>
              <li>Информация о конфигурации</li>
              <li>Тестирование API</li>
              <li>Логи и отладочная информация</li>
            </ul>
            <Badge className="bg-purple-100 text-purple-800">
              Только админы видят эту вкладку
            </Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-green-600" />
              Общий доступ
            </CardTitle>
            <CardDescription>
              Доступно всем пользователям
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-gray-700">
              Как администратор вы также можете:
            </p>
            <ul className="text-sm text-gray-600 space-y-2 list-disc list-inside">
              <li>Публиковать объявления</li>
              <li>Общаться в мессенджере</li>
              <li>Редактировать свой профиль</li>
              <li>Просматривать все новости</li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="w-5 h-5 text-orange-600" />
              Управление админами
            </CardTitle>
            <CardDescription>
              Как стать администратором
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-gray-700">
              Администратор определяется по email:
            </p>
            <div className="bg-gray-100 rounded p-3 space-y-1">
              <code className="text-xs text-gray-900 block">admin@greenarea.ru</code>
              <code className="text-xs text-gray-900 block">admin@test.com</code>
            </div>
            <p className="text-xs text-gray-500">
              Зарегистрируйтесь с одним из этих email для получения прав администратора
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-yellow-50 border-yellow-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-yellow-900">
            ⚠️ Важные напоминания
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="text-sm text-yellow-900 space-y-2 list-disc list-inside">
            <li>Храните учетные данные администратора в безопасности</li>
            <li>Не делитесь паролем с другими пользователями</li>
            <li>Регулярно проверяйте вкладку "Диагностика"</li>
            <li>При публикации новостей проверяйте орфографию</li>
            <li>Срочные новости используйте только для действительно важных сообщений</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
