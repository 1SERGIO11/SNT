# Исправление проблемы с отображением сообщений

## Проблема
Сообщения не отображаются в чате, хотя сервер работает корректно.

## Причина
В CORS настройках сервера не был разрешен заголовок `x-user-token`, который используется для передачи токена аутентификации пользователя. Из-за этого браузер блокировал отправку этого заголовка, сервер не мог аутентифицировать пользователя и возвращал статус 401.

## Исправление

### 1. Добавлен заголовок x-user-token в CORS
В файле `/supabase/functions/server/index.tsx`:
```typescript
cors({
  origin: "*",
  allowHeaders: ["Content-Type", "Authorization", "x-user-token"], // Добавлен x-user-token
  allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  exposeHeaders: ["Content-Length"],
  maxAge: 600,
})
```

### 2. Улучшено логирование
Добавлено подробное логирование в:
- `getAuthenticatedUser()` - показывает процесс проверки токена
- `GET /messages` - показывает количество найденных сообщений
- `POST /messages` - показывает процесс сохранения сообщения
- `MessengerSection.tsx` - показывает детали ответов от сервера

## Как проверить исправление

### 1. Переразверните Edge Function
После внесения изменений необходимо переразвернуть Edge Function:

```bash
# Если используете Supabase CLI
supabase functions deploy make-server-6765bfa0

# Или через Supabase Dashboard
# 1. Перейдите на https://supabase.com/dashboard/project/wyueeiwxxnrjldlbsxhp/functions
# 2. Найдите функцию make-server-6765bfa0
# 3. Нажмите кнопку Deploy
```

### 2. Проверьте в браузере
1. Откройте консоль разработчика (F12)
2. Перейдите на вкладку "Чат"
3. Проверьте логи:
   - Должно быть сообщение `✓ Messages received successfully`
   - Не должно быть ошибок 401

### 3. Проверьте логи Supabase
Откройте логи Edge Function в Supabase Dashboard:
```
https://supabase.com/dashboard/project/wyueeiwxxnrjldlbsxhp/logs/edge-functions
```

Вы должны увидеть:
```
--- Authenticating user ---
✓ Found token in x-user-token header
✓ Token valid for user: user@example.com
✓ User authenticated: user@example.com
✓ Found N messages in database
```

## Отправка тестового сообщения

1. Войдите в систему (или зарегистрируйтесь)
2. Перейдите на вкладку "Чат"
3. Введите сообщение и отправьте
4. Проверьте логи:
   - В браузере: `✓ Message sent successfully`
   - В Supabase: `✓ Message saved successfully`

## Если проблема не решена

### Проверьте CORS preflight запросы
В консоли браузера (Network tab) должны быть:
1. OPTIONS запрос к `/messages` - статус 204
2. GET запрос к `/messages` - статус 200
3. В Headers запроса GET должен быть заголовок `x-user-token`

### Проверьте токен доступа
В консоли браузера выполните:
```javascript
// Должен показать токен и user id
console.log(localStorage);
```

### Очистите кэш и cookies
1. Выйдите из системы
2. Очистите локальное хранилище браузера
3. Войдите заново

## Дополнительная информация

- Документация по CORS: [MDN Web Docs](https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS)
- Supabase Auth: [Supabase Docs](https://supabase.com/docs/guides/auth)
