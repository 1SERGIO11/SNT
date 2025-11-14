# 🚀 Команды для развертывания

## Быстрое развертывание Edge Function

### Через Supabase CLI

```bash
# 1. Убедитесь, что Supabase CLI доступен (через npx или установленный бинарник)
npx supabase --version

# 2. Войдите в Supabase (если еще не вошли)
npx supabase login

# 3. Свяжите проект (если еще не связан)
npx supabase link --project-ref wyueeiwxxnrjldlbsxhp

# 4. Разверните функцию
npx supabase functions deploy make-server-6765bfa0

# 5. Проверьте логи
npx supabase functions logs make-server-6765bfa0 --follow
```

### Установка Supabase CLI (если не установлен)

**macOS/Linux:**
```bash
brew install supabase/tap/supabase
```

**Windows (через Scoop):**
```bash
scoop bucket add supabase https://github.com/supabase/scoop-bucket.git
scoop install supabase
```

**Через npm (локально в проекте):**
```bash
npm install -D supabase
# далее используйте npx supabase <команда>
```

## Проверка развертывания

### 1. Проверка через curl

```bash
# Health check
curl -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind5dWVlaXd4eG5yamxkbGJzeGhwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIzNTAwMzMsImV4cCI6MjA3NzkyNjAzM30.pdaBJ9ZqkbOvgLjkBfvS_h4qDwVrqBzO8y2E9rtzeFg" \
  https://wyueeiwxxnrjldlbsxhp.supabase.co/functions/v1/make-server-6765bfa0/health

# Ожидаемый ответ: {"status":"ok"}
```

### 2. Проверка через браузер

1. Откройте приложение
2. Перейдите на вкладку **Диагностика**
3. Нажмите **Тест всех**
4. Все тесты должны быть зелеными

### 3. Просмотр логов

**Через CLI:**
```bash
# Просмотр последних логов
npx supabase functions logs make-server-6765bfa0

# Просмотр в реальном времени
npx supabase functions logs make-server-6765bfa0 --follow
```

**Через Dashboard:**
```
https://supabase.com/dashboard/project/wyueeiwxxnrjldlbsxhp/logs/edge-functions
```

## Полезные команды

### Информация о функции
```bash
# Список всех функций
npx supabase functions list

# Получить детали конкретной функции
npx supabase functions inspect make-server-6765bfa0
```

### Локальная разработка
```bash
# Запустить функцию локально
npx supabase start
npx supabase functions serve make-server-6765bfa0

# Тестировать локально
curl -H "Authorization: Bearer YOUR_ANON_KEY" \
  http://localhost:54321/functions/v1/make-server-6765bfa0/health
```

### Переменные окружения
```bash
# Установить секреты для функции
npx supabase secrets set CUSTOM_SECRET=value --project-ref wyueeiwxxnrjldlbsxhp

# Посмотреть список секретов
npx supabase secrets list --project-ref wyueeiwxxnrjldlbsxhp
```

## Устранение проблем

### Функция не развертывается
```bash
# Проверьте статус проекта
npx supabase projects list

# Убедитесь, что проект связан
npx supabase projects api-keys --project-ref wyueeiwxxnrjldlbsxhp

# Попробуйте пересвязать проект
npx supabase link --project-ref wyueeiwxxnrjldlbsxhp
```

### Ошибки при развертывании
```bash
# Проверьте синтаксис TypeScript
deno check supabase/functions/server/index.tsx

# Проверьте импорты
deno info supabase/functions/server/index.tsx
```

### Логи не отображаются
```bash
# Проверьте, что функция запущена
supabase functions list

# Принудительно перезапустите функцию
supabase functions deploy make-server-6765bfa0 --no-verify-jwt
```

## Быстрые ссылки

- **Supabase Dashboard:** https://supabase.com/dashboard/project/wyueeiwxxnrjldlbsxhp
- **Edge Functions:** https://supabase.com/dashboard/project/wyueeiwxxnrjldlbsxhp/functions
- **Логи:** https://supabase.com/dashboard/project/wyueeiwxxnrjldlbsxhp/logs/edge-functions
- **Database:** https://supabase.com/dashboard/project/wyueeiwxxnrjldlbsxhp/editor
- **Auth Users:** https://supabase.com/dashboard/project/wyueeiwxxnrjldlbsxhp/auth/users

## Документация

- [DEPLOYMENT.md](./DEPLOYMENT.md) - подробные инструкции по развертыванию
- [FIX_MESSAGES.md](./FIX_MESSAGES.md) - исправление проблемы с сообщениями
- [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) - решение других проблем
- [Supabase CLI Docs](https://supabase.com/docs/reference/cli/introduction)
