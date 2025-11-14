# 🔧 Исправление ошибки "Failed to fetch"

## 📋 Краткая инструкция

Если вы видите ошибку "Failed to fetch" или "Exception while fetching messages: TypeError: Failed to fetch":

### ⚡ Быстрое решение (5 минут):

1. **Откройте приложение**
2. **Перейдите на вкладку "Диагностика"**
3. **Нажмите "Тест всех"**
4. **Смотрите результат:**
   - 🟢 Зелёное = всё работает, ошибка не из-за сервера
   - 🔴 Красное = нужно развернуть Edge Function

### Если показывает 🔴 красное:

#### Вариант 1: Через Supabase Dashboard (проще)

1. Откройте https://supabase.com/dashboard/project/wyueeiwxxnrjldlbsxhp/functions
2. Нажмите **"New Edge Function"** или **"Deploy new function"**
3. Введите имя функции: `make-server-6765bfa0` (точно такое!)
4. Скопируйте весь код из файла `/supabase/functions/server/index.tsx`
5. Вставьте в редактор
6. Создайте файл `kv_store.tsx` и скопируйте код из `/supabase/functions/server/kv_store.tsx`
7. Нажмите **"Deploy"**
8. Подождите ~30 секунд
9. Вернитесь в приложение → вкладка "Диагностика" → "Тест всех"
10. Должно быть 🟢 зелёное!

#### Вариант 2: Через CLI (для продвинутых)

```bash
# 1. Установите Supabase CLI (любой способ)
#    macOS: brew install supabase/tap/supabase
#    Windows: scoop bucket add supabase https://github.com/supabase/scoop-bucket.git && scoop install supabase
#    npm: npm install -D supabase   # запускать через npx

# 2. Войдите в аккаунт
npx supabase login

# 3. Свяжите проект
npx supabase link --project-ref wyueeiwxxnrjldlbsxhp

# 4. Разверните функцию
# ВАЖНО: переименуйте .tsx файлы в .ts перед развертыванием!
npx supabase functions deploy make-server-6765bfa0

# 5. Проверьте
curl -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind5dWVlaXd4eG5yamxkbGJzeGhwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIzNTAwMzMsImV4cCI6MjA3NzkyNjAzM30.pdaBJ9ZqkbOvgLjkBfvS_h4qDwVrqBzO8y2E9rtzeFg" \
  https://wyueeiwxxnrjldlbsxhp.supabase.co/functions/v1/make-server-6765bfa0/health
```

---

## 🔍 Детальная диагностика

### Шаг 1: Проверка доступности сервера

Откройте вкладку "Диагностика" и посмотрите на раздел "Проверка сервера":

#### Если видите: 🟢 "Сервер работает"
✅ Сервер развернут и работает нормально.

**Что проверить дальше:**
- Вы авторизованы в системе?
- Попробуйте выйти и войти снова
- Проверьте консоль браузера (F12) на наличие других ошибок

#### Если видите: 🔴 "Ошибка подключения"
❌ Edge Function не развернута или развернута неправильно.

**Что делать:**
1. Проверьте, что функция существует в [Supabase Dashboard](https://supabase.com/dashboard/project/wyueeiwxxnrjldlbsxhp/functions)
2. Убедитесь, что имя функции точно `make-server-6765bfa0`
3. Если функции нет - разверните её (см. инструкцию выше)
4. Если функция есть - проверьте её логи

### Шаг 2: Тестирование endpoints

В разделе "Тестирование API" нажмите кнопку ▶️ рядом с `/health`:

#### Результат: HTTP 200 + {"status":"ok"}
✅ Отлично! Сервер работает.

#### Результат: Failed to fetch / Network error
❌ Проблема с подключением.

**Возможные причины:**
- Edge Function не развернута
- Н��правильное имя функции
- Проблемы с сетью/firewall
- Блокировка на уровне браузера

**Что делать:**
1. Проверьте интернет-соединение
2. Попробуйте отключить VPN/прокси если используете
3. Проверьте, что функция развернута
4. Попробуйте другой браузер

#### Результат: HTTP 404
❌ Функция не найдена.

**Причина:** Функция развернута с неправильным именем или не развернута вообще.

**Решение:** Разверните функцию с именем `make-server-6765bfa0`

### Шаг 3: Проверка конфигурации

В разделе "Конфигурация проекта" проверьте:

✅ **Project ID**: `wyueeiwxxnrjldlbsxhp`  
✅ **Function Name**: `make-server-6765bfa0`  
✅ **Anon Key**: должен начинаться с `eyJhbGciOi...`

Если что-то не совпадает - проблема в конфигурации.

---

## 🧪 Проверка через cURL

Это самый надежный способ проверить, развернута ли функция:

```bash
curl -v -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind5dWVlaXd4eG5yamxkbGJzeGhwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIzNTAwMzMsImV4cCI6MjA3NzkyNjAzM30.pdaBJ9ZqkbOvgLjkBfvS_h4qDwVrqBzO8y2E9rtzeFg" \
  https://wyueeiwxxnrjldlbsxhp.supabase.co/functions/v1/make-server-6765bfa0/health
```

### Ожидаемый результат:
```
< HTTP/2 200
< content-type: application/json
...
{"status":"ok"}
```

### Если видите 401:
```
< HTTP/2 401
{"code":401,"message":"Missing authorization header"}
```
❌ Вы не передали заголовок Authorization или передали неправильный ключ.

### Если видите 404:
```
< HTTP/2 404
```
❌ Функция не найдена. Проверьте имя функции и URL.

### Если timeout или connection refused:
❌ Проблема с сетью или функция не развернута.

---

## 📊 Просмотр логов

Если функция развернута, но всё равно не работает:

1. Откройте https://supabase.com/dashboard/project/wyueeiwxxnrjldlbsxhp/functions
2. Найдите функцию `make-server-6765bfa0`
3. Нажмите на неё
4. Перейдите на вкладку **"Logs"**
5. Посмотрите на последние ошибки

**Что искать в логах:**
- Ошибки компиляции (syntax errors)
- Ошибки при обращении к базе данных
- Ошибки авторизации
- Необработанные исключения

---

## ✅ Чек-лист финальной проверки

Пройдитесь по этому списку:

- [ ] Функция существует в [Supabase Dashboard](https://supabase.com/dashboard/project/wyueeiwxxnrjldlbsxhp/functions)
- [ ] Имя функции точно `make-server-6765bfa0`
- [ ] Статус функции "Active" или "Deployed"
- [ ] Вкладка "Диагностика" показывает 🟢 зелёный статус
- [ ] В "Тестировании API" все тесты зелёные
- [ ] В консоли браузера (F12) нет красных ошибок
- [ ] Вы авторизованы (ваше имя отображается в шапке)

Если все пункты выполнены - всё должно работать!

---

## 🆘 Всё ещё не работает?

### Полное переразвертывание:

1. Удалите существующую функцию в Supabase Dashboard
2. Создайте новую с именем `make-server-6765bfa0`
3. Скопируйте весь код из файлов заново
4. Убедитесь, что скопировали оба файла:
   - `index.tsx` (основной сервер)
   - `kv_store.tsx` (утилиты для БД)
5. Разверните функцию
6. Подождите 1-2 минуты
7. Проверьте через вкладку "Диагностика"

### Проверьте переменные окружения:

Функция использует эти переменные (они должны быть доступны автоматически):
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `SUPABASE_DB_URL`

Проверить их можно в: https://supabase.com/dashboard/project/wyueeiwxxnrjldlbsxhp/settings/api

### Последний вариант - очистка кеша:

1. Откройте DevTools (F12)
2. Вкладка Application → Clear Storage
3. Нажмите "Clear site data"
4. Обновите страницу
5. Войдите заново

---

## 📖 Дополнительные ресурсы

- [QUICKSTART.md](./QUICKSTART.md) - Общий быстрый старт
- [DEPLOYMENT.md](./DEPLOYMENT.md) - Подробная инструкция по развертыванию
- [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) - Решение других проблем
- [LINKS.md](./LINKS.md) - Все полезные ссылки

---

**💡 Совет:** Всегда начинайте диагностику с вкладки "Диагностика" в приложении. 
Она покажет реальное состояние системы и поможет быстро найти проблему!
