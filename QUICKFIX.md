# ⚡ Быстрое исправление: Сообщения не отображаются

## Что случилось?
В CORS настройках сервера не был разрешен заголовок `x-user-token`, из-за чего браузер блокировал запросы к мессенджеру.

## Что сделано?
✅ Исправлена конфигурация CORS  
✅ Добавлено подробное логирование  
✅ Улучшена обработка ошибок

## Что нужно сделать СЕЙЧАС?

### 1️⃣ Переразвернуть Edge Function

**Через Supabase Dashboard:**
1. Откройте https://supabase.com/dashboard/project/wyueeiwxxnrjldlbsxhp/functions
2. Найдите функцию `make-server-6765bfa0`
3. Нажмите кнопку **Deploy** или **Redeploy**
4. Дождитесь завершения развертывания

**Или через CLI (если установлен):**
```bash
supabase functions deploy make-server-6765bfa0
```

### 2️⃣ Проверить работу

1. Обновите страницу приложения (F5)
2. Войдите в систему
3. Перейдите на вкладку **Чат**
4. Попробуйте отправить сообщение

### 3️⃣ Проверить логи

**В браузере (F12 → Console):**
```
✓ Messages received successfully
Number of messages: X
```

**В Supabase (Edge Function Logs):**
```
✓ Found token in x-user-token header
✓ Token valid for user: user@example.com
✓ User authenticated
✓ Found X messages in database
```

## Если не помогло

1. Очистите кэш браузера (Ctrl+Shift+Delete)
2. Выйдите и войдите заново
3. Проверьте вкладку **Диагностика**
4. Читайте [FIX_MESSAGES.md](./FIX_MESSAGES.md) для подробностей

## Подробная информация

📖 [FIX_MESSAGES.md](./FIX_MESSAGES.md) - полное объяснение проблемы и решения
