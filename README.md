# СНТ "Сады Корсаково" - Сайт садоводческого товарищества

Веб-приложение для управления садоводческим некоммерческим товариществом с новостями, объявлениями и встроенным мессенджером.

📖 **[Навигация по документации](./INDEX.md)** - быстрый поиск нужной информации

## 🌟 Основные возможности

- **📰 Новости** - актуальные новости СНТ
- **📢 Объявления** - доска объявлений для жителей
- **💬 Мессенджер** - общий чат для общения с соседями
- **🔐 Авторизация** - регистрация и вход через Supabase Auth
- **💾 Хранилище данных** - сообщения сохраняются в Supabase KV Store
- **📱 Адаптивный дизайн** - работает на всех устройствах

## 🚀 Быстрый старт

### ⚡ Самое важное:

**Если видите ошибку 401 в браузере - НЕ ПАНИКУЙТЕ!** Это нормально. ✅

Правильная проверка:
1. **Откройте приложение**
2. **Перейдите на вкладку "Диагностика"**
3. **Нажмите "Тест всех"**
4. **Смотрите результаты:**
   - 🟢 Всё зелёное = работает отлично
   - 🔴 Что-то красное = читайте сообщение об ошибке

### 🔧 Если что-то не работает:

```bash
# Быстрая проверка через терминал:
curl -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind5dWVlaXd4eG5yamxkbGJzeGhwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIzNTAwMzMsImV4cCI6MjA3NzkyNjAzM30.pdaBJ9ZqkbOvgLjkBfvS_h4qDwVrqBzO8y2E9rtzeFg" \
  https://wyueeiwxxnrjldlbsxhp.supabase.co/functions/v1/make-server-6765bfa0/health

# Ожидаемый ответ: {"status":"ok"}
```

📖 **Подробные инструкции:**
- [QUICKSTART.md](./QUICKSTART.md) - Быстрый старт
- [FIX_MESSAGES.md](./FIX_MESSAGES.md) - 🔥 **НОВОЕ!** Исправление проблемы с отображением сообщений
- [FIX_FAILED_TO_FETCH.md](./FIX_FAILED_TO_FETCH.md) - ⚡ Исправление ошибки "Failed to fetch"
- [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) - Решение других проблем
- [DEPLOYMENT.md](./DEPLOYMENT.md) - Развертывание Edge Function

## 🛠 Технологии

- **Frontend:** React + TypeScript + Tailwind CSS
- **UI компоненты:** shadcn/ui
- **Backend:** Supabase Edge Functions (Hono)
- **База данных:** Supabase KV Store
- **Авторизация:** Supabase Auth
- **Иконки:** Lucide React

## 📁 Структура проекта

```
├── App.tsx                      # Главный компонент
├── components/
│   ├── NewsSection.tsx          # Раздел новостей
│   ├── AnnouncementsSection.tsx # Раздел объявлений
│   ├── MessengerSection.tsx     # Мессенджер с авторизацией
│   ├── AuthForm.tsx             # Форма входа/регистрации
│   ├── ServerHealthCheck.tsx    # Диагностика сервера
│   └── ui/                      # UI компоненты shadcn
├── contexts/
│   └── AuthContext.tsx          # Контекст авторизации
├── supabase/
│   └── functions/server/
│       ├── index.tsx            # Edge Function сервер
│       └── kv_store.tsx         # Утилиты для работы с KV Store
├── utils/
│   └── supabase/
│       ├── client.tsx           # Supabase клиент
│       └── info.tsx             # Конфигурац��я проекта
├── QUICKSTART.md                # Быстрый старт
├── DEPLOYMENT.md                # Инструкции по развертыванию
└── README.md                    # Этот файл
```

## 🔧 Развертывание

### Если Edge Function не развернута:

1. Откройте [Supabase Dashboard → Edge Functions](https://supabase.com/dashboard/project/wyueeiwxxnrjldlbsxhp/functions)
2. Создайте новую функцию с именем `make-server-6765bfa0`
3. Скопируйте код из `/supabase/functions/server/index.tsx`
4. Нажмите "Deploy"

📖 **Полная инструкция:** [DEPLOYMENT.md](./DEPLOYMENT.md)

## 🧪 Тестирование

### Через приложение (рекомендуется):
1. Откройте вкладку "Диагностика"
2. Проверьте статус сервера
3. Если всё зелёное - сервер работает! ✅

### Через командную строку:
```bash
curl -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind5dWVlaXd4eG5yamxkbGJzeGhwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIzNTAwMzMsImV4cCI6MjA3NzkyNjAzM30.pdaBJ9ZqkbOvgLjkBfvS_h4qDwVrqBzO8y2E9rtzeFg" \
  https://wyueeiwxxnrjldlbsxhp.supabase.co/functions/v1/make-server-6765bfa0/health
```

Ожидаемый ответ: `{"status":"ok"}`

## 📚 API Endpoints

Все endpoints требуют заголовок `Authorization: Bearer <anon_key>`:

- `GET /make-server-6765bfa0/health` - Проверка работоспособности
- `POST /make-server-6765bfa0/signup` - Регистрация пользователя
- `GET /make-server-6765bfa0/messages` - Получение сообщений (требует auth)
- `POST /make-server-6765bfa0/messages` - Отправка сообщения (требует auth)

Для аутентифицированных запросов нужен дополнительный заголовок:
`x-user-token: <user_access_token>`

## 🔐 Система авторизации

1. **Регистрация:**
   - Email + пароль + имя
   - Email автоматически подтверждается (email-сервер не настроен)
   - Метаданные пользователя сохраняются

2. **Вход:**
   - Email + пароль
   - Получение access_token
   - Сохранение сессии в localStorage

3. **Защита:**
   - Мессенджер доступен только авторизованным пользователям
   - Сообщения привязаны к userId
   - Автоматический выход при истечении токена

## ❓ Частые вопросы

**Q: Ошибка 401 при открытии URL в браузере**  
A: Это нормально! Используйте вкладку "Диагностика" в приложении.

**Q: Сообщения не сохраняются**  
A: Проверьте статус сервера на вкладке "Диагностика".

**Q: Где посмотреть логи сервера?**  
A: [Edge Functions → Logs](https://supabase.com/dashboard/project/wyueeiwxxnrjldlbsxhp/functions)

**Q: Как сбросить пароль?**  
A: Функция восстановления пароля пока не реализована. Создайте новый аккаунт.

## 🔗 Полезные ссылки

- [Supabase Dashboard](https://supabase.com/dashboard/project/wyueeiwxxnrjldlbsxhp)
- [Edge Functions](https://supabase.com/dashboard/project/wyueeiwxxnrjldlbsxhp/functions)
- [Table Editor](https://supabase.com/dashboard/project/wyueeiwxxnrjldlbsxhp/editor)
- [Authentication](https://supabase.com/dashboard/project/wyueeiwxxnrjldlbsxhp/auth/users)

📖 **Полный список ссылок:** [LINKS.md](./LINKS.md)

## 📝 Лицензия

Проект создан для СНТ "Сады Корсаково".
