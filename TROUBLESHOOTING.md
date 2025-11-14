# Устранение неполадок

## 🔴 Ошибка 401 "Missing authorization header"

### Симптомы:
При открытии `https://wyueeiwxxnrjldlbsxhp.supabase.co/functions/v1/make-server-6765bfa0/health` в браузере вы видите:
```json
{"code":401,"message":"Missing authorization header"}
```

### ✅ Решение:
**Это нормальное поведение!** Суть проблемы в том, что браузер не отправляет заголовок авторизации автоматически.

### Как правильно проверить:

#### Вариант 1: Через приложение (самый простой и надежный)
1. Откройте приложение
2. Перейдите на вкладку **"Диагностика"**
3. Проверьте все три секции:
   - **Проверка сервера**: 🟢 "Сервер работает" = всё OK / 🔴 "Ошибка подключения" = нужно развернуть функцию
   - **Конфигурация проекта**: Убедитесь, что все данные корректны
   - **Тестирование API**: Нажмите "Тест всех" для проверки каждого endpoint

#### Вариант 2: Через cURL
```bash
curl -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind5dWVlaXd4eG5yamxkbGJzeGhwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIzNTAwMzMsImV4cCI6MjA3NzkyNjAzM30.pdaBJ9ZqkbOvgLjkBfvS_h4qDwVrqBzO8y2E9rtzeFg" \
  https://wyueeiwxxnrjldlbsxhp.supabase.co/functions/v1/make-server-6765bfa0/health
```

Ожидаемый ответ: `{"status":"ok"}`

---

## 🔴 "Failed to fetch" или "Network error"

📖 **[Полная инструкция по решению этой проблемы](./FIX_FAILED_TO_FETCH.md)**

### Симптомы:
- В консоли браузера ошибка "Failed to fetch"
- На вкладке "Диагностика" красный статус
- В мессенджере сообщение "Не удается подключиться к серверу"

### Причины:
1. Edge Function не развернута
2. Функция развернута с неправильным именем
3. Проблемы с сетью

### ✅ Решение:

#### Шаг 1: Проверьте, развернута ли функция
1. Откройте https://supabase.com/dashboard/project/wyueeiwxxnrjldlbsxhp/functions
2. Найдите функцию с именем `make-server-6765bfa0`
3. Если её нет - разверните (см. [DEPLOYMENT.md](./DEPLOYMENT.md))

#### Шаг 2: Проверьте имя функции
Имя **обязательно** должно быть: `make-server-6765bfa0`

Любое другое имя не будет работать!

#### Шаг 3: Проверьте логи
1. Откройте https://supabase.com/dashboard/project/wyueeiwxxnrjldlbsxhp/functions
2. Нажмите на функцию `make-server-6765bfa0`
3. Перейдите на вкладку "Logs"
4. Проверьте наличие ошибок

---

## 🔴 Сообщения не сохраняются

### Симптомы:
- Сообщения отправляются, но после обновления страницы исчезают
- После выхода и входа сообщения не загружаются

### Причины:
1. Проблема с KV Store
2. Ошибка в коде сервера
3. Проблемы с авторизацией

### ✅ Решение:

#### Шаг 1: Проверьте консоль браузера
1. Откройте DevTools (F12)
2. Перейдите на вкладку "Console"
3. Ищите ошибки при отправке/загрузке сообщений

#### Шаг 2: Проверьте авторизацию
1. Убедитесь, что вы залогинены
2. Попробуйте выйти и войти снова
3. Проверьте, что в localStorage есть токен

#### Шаг 3: Проверьте логи сервера
1. Откройте Edge Function в Supabase Dashboard
2. Перейдите в Logs
3. Отправьте тестовое сообщение
4. Посмотрите, появились ли новые логи
5. Проверьте наличие ошибок

#### Шаг 4: Проверьте KV Store
1. Откройте https://supabase.com/dashboard/project/wyueeiwxxnrjldlbsxhp/editor
2. Найдите таблицу `kv_store_6765bfa0`
3. Проверьте, появляются ли новые записи с префиксом `message:`

---

## 🔴 "Unauthorized" при отправке сообщений

### Симптомы:
- Ошибка 401 при попытке отправить сообщение
- В консоли: "Unauthorized - authentication required"

### Причины:
1. Пользователь не авторизован
2. Токен авторизации истек
3. Токен не передается на сервер

### ✅ Решение:

#### Вариант 1: Перелогиниться
1. Нажмите "Выйти" в правом верхнем углу
2. Войдите снова
3. Попробуйте отправить сообщение

#### Вариант 2: Проверить токен в ��онсоли
```javascript
// Откройте консоль браузера (F12) и выполните:
const supabase = await import('./utils/supabase/client.tsx').then(m => m.createClient());
const { data, error } = await supabase.auth.getSession();
console.log('Session:', data);
```

Если `data.session` равен `null` - нужно авторизоваться заново.

---

## 🔴 Мессенджер показывает форму входа, хотя я уже залогинен

### Симптомы:
- После входа перехожу в мессенджер
- Вижу форму входа вместо чата

### Причины:
1. Контекст авторизации не обновился
2. Токен не сохранился в localStorage

### ✅ Решение:

1. Обновите страницу (F5)
2. Если не помогло - выйдите и войдите снова
3. Очистите localStorage:
   - F12 → Application → Local Storage
   - Удалите все ключи
   - Обновите страницу и войдите снова

---

## 🔴 "CORS error" в консоли

### Симптомы:
Ошибка вида:
```
Access to fetch at '...' from origin '...' has been blocked by CORS policy
```

### Причины:
CORS не настроен на сервере

### ✅ Решение:

Проверьте, что в `/supabase/functions/server/index.tsx` есть:

```typescript
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);
```

Если этого кода нет - добавьте и переразверните функцию.

---

## 🔴 Не могу зарегистрироваться

### Симптомы:
- При регистрации ошибка
- "Email already registered" или другие ошибки

### ✅ Решение:

#### Проблема: Email уже используется
Решение: Используйте другой email или войдите с существующим

#### Проблема: Слабый пароль
Решение: Пароль должен быть минимум 6 символов

#### Проблема: Сервер не отвечает
1. Проверьте вкладку "Диагностика"
2. Проверьте логи сервера
3. Убедитесь, что Edge Function развернута

---

## 🔍 Как использовать вкладку "Диагностика"

Вкладка "Диагностика" - это самый надежный способ проверить работоспособность системы.

### Раздел "Проверка сервера"
- **Зелёная галочка** - сервер работает нормально
- **Красный крестик** - проблема с подключением
- **Время отклика** - показывает скорость ответа сервера
- Кнопка обновления для повторной проверки

### Раздел "Конфигурация проекта"
- Показывает все важные параметры подключения
- Кнопки копирования для быстрого доступа к данным
- Готовая cURL команда для проверки из терминала
- Быстрые ссылки на Dashboard и Functions

### Раздел "Тестирование API"
- Проверяет каждый endpoint отдельно
- Показывает HTTP статус код
- Отображает время отклика
- Выводит полный ответ или ошибку
- Требует авторизацию для protected endpoints

### Пример использования:
1. Нажмите "Тест всех" в разделе "Тестирование API"
2. Если `/health` зелёный - сервер развернут
3. Если `/messages` зелёный - авторизация работает
4. Если что-то красное - читайте текст ошибки для диагностики

---

## 📊 Полезные команды для диагностики

### Проверка статуса сервера (cURL):
```bash
curl -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind5dWVlaXd4eG5yamxkbGJzeGhwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIzNTAwMzMsImV4cCI6MjA3NzkyNjAzM30.pdaBJ9ZqkbOvgLjkBfvS_h4qDwVrqBzO8y2E9rtzeFg" \
  https://wyueeiwxxnrjldlbsxhp.supabase.co/functions/v1/make-server-6765bfa0/health
```

### Проверка сессии (консоль браузера):
```javascript
const { createClient } = await import('./utils/supabase/client.tsx');
const supabase = createClient();
const { data } = await supabase.auth.getSession();
console.log(data);
```

### Просмотр всех сообщений в KV Store (SQL в Supabase):
```sql
SELECT * FROM kv_store_6765bfa0 
WHERE key LIKE 'message:%' 
ORDER BY key DESC 
LIMIT 50;
```

---

## 🆘 Всё ещё не работает?

### Чек-лист финальной проверки:

- [ ] Edge Function развернута с именем `make-server-6765bfa0`
- [ ] Вкладка "Диагностика" показывает зелёный статус
- [ ] Вы авторизованы (имя отображается в шапке)
- [ ] В консоли браузера (F12) нет красных ошибок
- [ ] Таблица `kv_store_6765bfa0` существует в базе данных
- [ ] В логах Edge Function нет ошибок

Если все пункты выполнены, но проблема остается:

1. Скопируйте текст ошибки из консоли
2. Проверьте логи в Edge Function
3. Попробуйте полностью переразвернуть функцию

---

## 🔗 Полезные ссылки

- [Supabase Dashboard](https://supabase.com/dashboard/project/wyueeiwxxnrjldlbsxhp)
- [Edge Functions](https://supabase.com/dashboard/project/wyueeiwxxnrjldlbsxhp/functions)
- [Database Tables](https://supabase.com/dashboard/project/wyueeiwxxnrjldlbsxhp/editor)
- [Authentication Users](https://supabase.com/dashboard/project/wyueeiwxxnrjldlbsxhp/auth/users)
- [Logs](https://supabase.com/dashboard/project/wyueeiwxxnrjldlbsxhp/logs/edge-functions)

---

## 💡 Совет

Всегда начинайте диагностику с вкладки **"Диагностика"** в приложении. 
Она покажет реальный статус подключения к серверу и поможет быстро определить проблему!
