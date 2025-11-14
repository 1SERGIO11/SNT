# Инструкции по развертыванию

## Развертывание Edge Function

Для работы мессенджера и функций авторизации необходимо развернуть Edge Function на Supabase.

### Шаги:

1. Откройте Supabase Dashboard: https://supabase.com/dashboard
2. Выберите ваш проект `wyueeiwxxnrjldlbsxhp`
3. Перейдите в раздел **Edge Functions**
4. Нажмите **Deploy new function**
5. Создайте новую функцию с именем `make-server-6765bfa0`
6. Скопируйте код из файла `/supabase/functions/server/index.tsx`
7. Убедитесь, что также скопирован файл `/supabase/functions/server/kv_store.tsx`
8. Нажмите **Deploy**

### Проверка развертывания:

**ВАЖНО**: При проверке через браузер вы получите ошибку `{"code":401,"message":"Missing authorization header"}` - это **НОРМАЛЬНО** и означает, что функция развернута правильно!

Edge Functions требуют заголовок авторизации для всех запросов. Браузер не отправляет этот заголовок автоматически.

#### Проверка через cURL:

```bash
curl -H "Authorization: Bearer YOUR_ANON_KEY" \
  https://wyueeiwxxnrjldlbsxhp.supabase.co/functions/v1/make-server-6765bfa0/health
```

Вы должны увидеть:
```json
{"status":"ok"}
```

#### Проверка через приложение:

Лучший способ проверки - открыть ваше приложение и перейти в раздел "Общий чат". 
Если функция развернута правильно, вы НЕ увидите красное сообщение об ошибке "Сервер недоступен".
Фронтенд автоматически проверяет подключение к серверу при загрузке.

### Способ через CLI (рекомендуется):

Если у вас есть исходные файлы локально:

```bash
# Установите Supabase CLI (любой способ):
#   macOS: brew install supabase/tap/supabase
#   Windows: scoop bucket add supabase https://github.com/supabase/scoop-bucket.git && scoop install supabase
#   Альтернатива: npm install -D supabase  (запускать через npx)

# Войдите в аккаунт
npx supabase login

# Свяжите проект
npx supabase link --project-ref wyueeiwxxnrjldlbsxhp

# Убедитесь, что структура папок правильная:
# supabase/
#   functions/
#     make-server-6765bfa0/
#       index.ts (переименуйте index.tsx в index.ts)
#       kv_store.ts (переименуйте kv_store.tsx в kv_store.ts)

# Разверните функцию
npx supabase functions deploy make-server-6765bfa0
```

**ВАЖНО**: При развертывании через CLI файлы должны иметь расширение `.ts`, а не `.tsx`.

## Переменные окружения

Убедитесь, что в вашем Edge Function environment настроены следующие переменные:
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `SUPABASE_DB_URL`

Эти переменные обычно доступны автоматически в Edge Functions Supabase.

## Устранение неполадок

### Ошибка 401 при прямом обращении к URL

Если вы видите `{"code":401,"message":"Missing authorization header"}` при открытии URL в браузере - **это нормально**!
Edge Functions требуют заголовок авторизации, который браузер не отправляет автоматически.

### Как правильно проверить развертывание:

1. **Через вкладку "Диагностика" в приложении** (рекомендуется)
   - Откройте приложение
   - Перейдите на вкладку "Диагностика"
   - Проверьте статус сервера
   - Зеленая галочка = всё работает правильно

2. **Через cURL в терминале:**
   ```bash
   curl -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind5dWVlaXd4eG5yamxkbGJzeGhwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIzNTAwMzMsImV4cCI6MjA3NzkyNjAzM30.pdaBJ9ZqkbOvgLjkBfvS_h4qDwVrqBzO8y2E9rtzeFg" \
     https://wyueeiwxxnrjldlbsxhp.supabase.co/functions/v1/make-server-6765bfa0/health
   ```

### Общие проблемы:

1. **"Failed to fetch"** или **"Network error"**
   - Функция не развернута
   - Неправильное имя функции (должно быть `make-server-6765bfa0`)
   - Проблемы с сетью

2. **Ошибка при отправке сообщений**
   - Пользователь не авторизован
   - Токен авторизации истек (попробуйте выйти и войти снова)
   - Проблемы с сервером (проверьте логи в Supabase Dashboard)

3. **Сообщения не загружаются**
   - Проверьте консоль браузера (F12) на наличие ошибок
   - Убедитесь, что вы авторизованы
   - Проверьте статус сервера на вкладке "Диагностика"

### Просмотр логов Edge Function:

1. Откройте https://supabase.com/dashboard/project/wyueeiwxxnrjldlbsxhp/functions
2. Найдите функцию `make-server-6765bfa0`
3. Нажмите на неё
4. Перейдите на вкладку "Logs"
5. Здесь вы увидите все запросы и ошибки
