# Быстрый старт

## Что нужно знать

Ошибка `{"code":401,"message":"Missing authorization header"}` при проверке в браузере - **это нормально**! 

Суть в том, что Supabase Edge Functions требуют авторизационный заголовок для **всех** запросов. Когда вы открываете URL напрямую в браузере, заголовок не отправляется автоматически, поэтому вы видите ошибку 401.

## 🚀 Локальный запуск

1. Установите Node.js **18.18+** (рекомендуется последняя LTS 20.x).
2. Склонируйте репозиторий и откройте его в VS Code или другом редакторе.
3. Установите зависимости:
   ```bash
   npm install
   ```
4. Заполните файл `src/utils/supabase/info.tsx` значениями вашего проекта Supabase (anon key и project ref).
5. Запустите дев-сервер Vite:
   ```bash
   npm run dev
   ```
6. Откройте браузер на [http://localhost:5173](http://localhost:5173) и авторизуйтесь через встроенную форму.

> 💡 Если нужно запустить Supabase Edge Function локально, поставьте CLI одной из команд ниже и используйте `npx supabase functions serve ...` (см. раздел «Если нужно развернуть Edge Function»).

## ✅ Как правильно проверить, что всё работает

### Способ 1: Через приложение (самый простой)

1. Откройте ваше приложение
2. Перейдите на вкладку **"Диагностика"**
3. Проверьте статус:
   - 🟢 **"Сервер работает"** = всё отлично!
   - 🔴 **"Ошибка подключения"** = нужно развернуть Edge Function

### Способ 2: Через cURL

Откройте терминал и выполните:

```bash
curl -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind5dWVlaXd4eG5yamxkbGJzeGhwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIzNTAwMzMsImV4cCI6MjA3NzkyNjAzM30.pdaBJ9ZqkbOvgLjkBfvS_h4qDwVrqBzO8y2E9rtzeFg" \
  https://wyueeiwxxnrjldlbsxhp.supabase.co/functions/v1/make-server-6765bfa0/health
```

Если всё работает, вы увидите:
```json
{"status":"ok"}
```

## 🚀 Если нужно развернуть Edge Function

### Через Supabase Dashboard (UI):

1. Откройте https://supabase.com/dashboard/project/wyueeiwxxnrjldlbsxhp/functions
2. Нажмите **"Deploy new function"** или **"New Edge Function"**
3. Введите имя: `make-server-6765bfa0`
4. Скопируйте код из `/supabase/functions/server/index.tsx` в редактор
5. Создайте файл `kv_store.tsx` и скопируйте код из `/supabase/functions/server/kv_store.tsx`
6. Нажмите **"Deploy"**

### Через CLI (для продвинутых):

1. Установите Supabase CLI удобным способом:
   - **Windows (Scoop):**
     ```powershell
     scoop bucket add supabase https://github.com/supabase/scoop-bucket.git
     scoop install supabase
     ```
   - **macOS (Homebrew):**
     ```bash
     brew install supabase/tap/supabase
     ```
   - **Альтернатива:** добавить CLI в dev-зависимости проекта (`npm i -D supabase`) и вызывать через `npx`.

2. Авторизуйтесь и разверните функцию:
   ```bash
   npx supabase login
   npx supabase link --project-ref wyueeiwxxnrjldlbsxhp
   npx supabase functions deploy make-server-6765bfa0
   ```

## 📝 Тестирование функционала

После развертывания:

1. **Регистрация:**
   - Перейдите на вкладку "Мессенджер"
   - Нажмите "Регистрация"
   - Заполните форму и зарегистрируйтесь

2. **Вход:**
   - Используйте созданные учетные данные для входа

3. **Отправка сообщений:**
   - В мессенджере введите сообщение и нажмите "Отправить"
   - Сообщение должно появиться в чате

4. **Проверка сохранения:**
   - Выйдите из системы
   - Войдите снова
   - Все сообщения должны остаться

## ❓ Частые вопросы

**Q: Почему в браузере ошибка 401?**  
A: Это нормально! Браузер не отправляет заголовок авторизации. Используйте вкладку "Диагностика" в приложении.

**Q: Где посмотреть логи?**  
A: https://supabase.com/dashboard/project/wyueeiwxxnrjldlbsxhp/functions → выберите функцию → вкладка "Logs"

**Q: Сообщения не сохраняются**  
A: Проверьте:
1. Вкладка "Диагностика" показывает "Сервер работает"
2. Вы авторизованы
3. В консоли браузера (F12) нет ошибок

**Q: "Failed to fetch"**  
A: Edge Function не развернута или развернута с неправильным именем. Должна быть `make-server-6765bfa0`.

## 🔗 Полезные ссылки

- [Edge Functions Dashboard](https://supabase.com/dashboard/project/wyueeiwxxnrjldlbsxhp/functions)
- [Полная документация по развертыванию](./DEPLOYMENT.md)
- [Table Editor (KV Store)](https://supabase.com/dashboard/project/wyueeiwxxnrjldlbsxhp/editor)
