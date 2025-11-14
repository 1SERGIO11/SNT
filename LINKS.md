# Полезные ссылки

## 🔗 Supabase Dashboard

### Основные разделы:
- **Главная панель**: https://supabase.com/dashboard/project/wyueeiwxxnrjldlbsxhp
- **Edge Functions**: https://supabase.com/dashboard/project/wyueeiwxxnrjldlbsxhp/functions
- **Database Editor**: https://supabase.com/dashboard/project/wyueeiwxxnrjldlbsxhp/editor
- **Authentication**: https://supabase.com/dashboard/project/wyueeiwxxnrjldlbsxhp/auth/users
- **Storage**: https://supabase.com/dashboard/project/wyueeiwxxnrjldlbsxhp/storage/buckets
- **Logs (Edge Functions)**: https://supabase.com/dashboard/project/wyueeiwxxnrjldlbsxhp/logs/edge-functions
- **API Settings**: https://supabase.com/dashboard/project/wyueeiwxxnrjldlbsxhp/settings/api

### Таблицы:
- **KV Store**: https://supabase.com/dashboard/project/wyueeiwxxnrjldlbsxhp/editor/kv_store_6765bfa0

---

## 🧪 API Endpoints

### Base URL:
```
https://wyueeiwxxnrjldlbsxhp.supabase.co
```

### Endpoints:

#### Health Check (Public)
```
GET /functions/v1/make-server-6765bfa0/health
```
**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind5dWVlaXd4eG5yamxkbGJzeGhwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIzNTAwMzMsImV4cCI6MjA3NzkyNjAzM30.pdaBJ9ZqkbOvgLjkBfvS_h4qDwVrqBzO8y2E9rtzeFg
```

#### Signup (Public)
```
POST /functions/v1/make-server-6765bfa0/signup
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "name": "Иван Иванов"
}
```

#### Get Messages (Protected)
```
GET /functions/v1/make-server-6765bfa0/messages
```
**Headers:**
```
Authorization: Bearer <anon_key>
x-user-token: <access_token>
```

#### Send Message (Protected)
```
POST /functions/v1/make-server-6765bfa0/messages
Content-Type: application/json

{
  "content": "Текст сообщения"
}
```
**Headers:**
```
Authorization: Bearer <anon_key>
x-user-token: <access_token>
```

---

## 📚 Документация

### Внутренняя документация:
- [README.md](./README.md) - Общее описание проекта
- [QUICKSTART.md](./QUICKSTART.md) - Быстрый старт
- [DEPLOYMENT.md](./DEPLOYMENT.md) - Инструкции по развертыванию
- [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) - Решение проблем
- [CHANGELOG.md](./CHANGELOG.md) - История изменений
- [LINKS.md](./LINKS.md) - Этот файл

### Внешняя документация:
- **Supabase Docs**: https://supabase.com/docs
- **Edge Functions**: https://supabase.com/docs/guides/functions
- **Auth**: https://supabase.com/docs/guides/auth
- **Database**: https://supabase.com/docs/guides/database
- **Hono Framework**: https://hono.dev/

---

## 🛠 Инструменты разработки

### CLI:
```bash
# Установка Supabase CLI
npm install -D supabase
# или установите бинарник через brew/scoop, затем используйте команду supabase напрямую

# Если CLI установлен локально, запускайте команды через npx:
npx supabase --help

# Документация CLI
# https://supabase.com/docs/guides/cli
```

### Git Repository:
```bash
# Если проект в Git
git clone <repository-url>
cd <project-name>
```

---

## 🧰 Полезные команды

### cURL команды:

#### Health Check:
```bash
curl -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind5dWVlaXd4eG5yamxkbGJzeGhwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIzNTAwMzMsImV4cCI6MjA3NzkyNjAzM30.pdaBJ9ZqkbOvgLjkBfvS_h4qDwVrqBzO8y2E9rtzeFg" \
  https://wyueeiwxxnrjldlbsxhp.supabase.co/functions/v1/make-server-6765bfa0/health
```

#### Signup:
```bash
curl -X POST \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind5dWVlaXd4eG5yamxkbGJzeGhwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIzNTAwMzMsImV4cCI6MjA3NzkyNjAzM30.pdaBJ9ZqkbOvgLjkBfvS_h4qDwVrqBzO8y2E9rtzeFg" \
  -d '{"email":"test@example.com","password":"test123","name":"Test User"}' \
  https://wyueeiwxxnrjldlbsxhp.supabase.co/functions/v1/make-server-6765bfa0/signup
```

### SQL запросы:

#### Просмотр сообщений:
```sql
SELECT * FROM kv_store_6765bfa0 
WHERE key LIKE 'message:%' 
ORDER BY key DESC 
LIMIT 50;
```

#### Удаление всех сообщений:
```sql
DELETE FROM kv_store_6765bfa0 
WHERE key LIKE 'message:%';
```

#### Просмотр всех пользователей:
```sql
-- Выполните в Supabase Dashboard → Authentication → Users
```

---

## 📧 Контакты

### Поддержка:
- **Supabase Support**: https://supabase.com/dashboard/support
- **Supabase Community**: https://github.com/supabase/supabase/discussions

### Ресурсы:
- **Supabase Status**: https://status.supabase.com/
- **Supabase Blog**: https://supabase.com/blog
- **Supabase GitHub**: https://github.com/supabase/supabase

---

## 🔐 Безопасность

### Важные напоминания:
- ❌ **НЕ делитесь** Service Role Key
- ✅ **Можно делиться** Anon Key (он публичный)
- ✅ **Можно делиться** Project ID
- ❌ **НЕ коммитьте** секреты в Git
- ✅ **Используйте** переменные окружения

### Что делать если скомпрометирован ключ:
1. Откройте https://supabase.com/dashboard/project/wyueeiwxxnrjldlbsxhp/settings/api
2. Нажмите "Reset" для скомпрометированн��го ключа
3. Обновите ключ во всех местах, где он используется
4. Переразверните Edge Functions если нужно

---

## 💡 Быстрые ссылки для копирования

### Project ID:
```
wyueeiwxxnrjldlbsxhp
```

### Anon Key (Public):
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind5dWVlaXd4eG5yamxkbGJzeGhwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIzNTAwMzMsImV4cCI6MjA3NzkyNjAzM30.pdaBJ9ZqkbOvgLjkBfvS_h4qDwVrqBzO8y2E9rtzeFg
```

### Function Name:
```
make-server-6765bfa0
```

### KV Store Table Name:
```
kv_store_6765bfa0
```
