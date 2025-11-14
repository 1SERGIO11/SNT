# 📖 Навигация по документации

## 🚀 Быстрый старт

Если вы только начинаете работу с проектом:

1. **[README.md](./README.md)** - начните отсюда, общий обзор проекта
2. **[QUICKSTART.md](./QUICKSTART.md)** - пошаговая инструкция для запуска
3. **Откройте приложение → вкладка "Диагностика"** - проверьте подключение

## 📚 Основная документация

### Для пользователей:
- **[README.md](./README.md)** - описание проекта, возможности, технологии
- **[QUICKSTART.md](./QUICKSTART.md)** - быстрый старт и первая настройка
- **[TROUBLESHOOTING.md](./TROUBLESHOOTING.md)** - решение типичных проблем

### Для разработчиков:
- **[DEPLOYMENT.md](./DEPLOYMENT.md)** - инструкции по развертыванию Edge Function
- **[LINKS.md](./LINKS.md)** - все полезные ссылки и команды
- **[CHANGELOG.md](./CHANGELOG.md)** - история изменений проекта

## 🔧 Решение проблем

### 🔥 Сообщения не отображаются в чате:
→ **[FIX_MESSAGES.md](./FIX_MESSAGES.md)** - НОВОЕ! Проблема с CORS и заголовком x-user-token

### "Failed to fetch" или ошибки подключения:
→ [FIX_FAILED_TO_FETCH.md](./FIX_FAILED_TO_FETCH.md) или [TROUBLESHOOTING.md](./TROUBLESHOOTING.md#-failed-to-fetch-или-network-error)

### Ошибка 401 в браузере:
→ [TROUBLESHOOTING.md](./TROUBLESHOOTING.md#-ошибка-401-missing-authorization-header)

### Сообщения не сохраняются:
→ [TROUBLESHOOTING.md](./TROUBLESHOOTING.md#-сообщения-не-сохраняются)

### Не работает авторизация:
→ [TROUBLESHOOTING.md](./TROUBLESHOOTING.md#-unauthorized-при-отправке-сообщений)

### Мессенджер не загружается:
→ [TROUBLESHOOTING.md](./TROUBLESHOOTING.md#-мессенджер-показывает-форму-входа-хотя-я-уже-залогинен)

## 🎯 По задачам

### Первое развертывание:
1. [DEPLOYMENT.md](./DEPLOYMENT.md) - как развернуть Edge Function
2. [QUICKSTART.md](./QUICKSTART.md) - как проверить, что всё работает
3. Приложение → вкладка "Диагностика" → "Тест всех"

### Проверка работоспособности:
1. Откройте приложение
2. Перейдите на вкладку **"Диагностика"**
3. Нажмите **"Тест всех"** в разделе "Тестирование API"
4. Проверьте результаты - всё должно быть зелёным

### Отладка проблем:
1. [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) - найдите вашу проблему
2. Приложение → вкладка "Диагностика" - проверьте статус
3. [LINKS.md](./LINKS.md) - откройте Supabase Dashboard для просмотра логов

### Получение API ключей и ссылок:
1. [LINKS.md](./LINKS.md) - все ключи, ссылки и команды
2. Приложение → "Диагностика" → "Конфигурация проекта"

## 🗂 Структура проекта

```
├── 📄 Документация
│   ├── README.md              # Общий обзор
│   ├── QUICKSTART.md          # Быстрый старт
│   ├── DEPLOYMENT.md          # Развертывание
│   ├── TROUBLESHOOTING.md     # Решение проблем
│   ├── FIX_MESSAGES.md        # 🔥 НОВОЕ! Проблема с сообщениями
│   ├── FIX_FAILED_TO_FETCH.md # Ошибка Failed to fetch
│   ├── LINKS.md               # Полезные ссылки
│   ├── CHANGELOG.md           # История изменений
│   └── INDEX.md               # Этот файл
│
├── 🎨 Интерфейс
│   ├── App.tsx             # Главный компонент
│   ├── components/         # React компоненты
│   │   ├── NewsSection.tsx
│   │   ├── AnnouncementsSection.tsx
│   │   ├── MessengerSection.tsx
│   │   ├── AuthForm.tsx
│   │   ├── ServerHealthCheck.tsx
│   │   ├── ConfigInfo.tsx
│   │   ├── ApiTester.tsx
│   │   ├── WelcomeBanner.tsx
│   │   └── ui/             # UI компоненты (shadcn)
│   └── styles/
│       └── globals.css
│
├── 🔐 Авторизация
│   └── contexts/
│       └── AuthContext.tsx
│
├── 🔧 Утилиты
│   └── utils/
│       └── supabase/
│           ├── client.tsx  # Supabase клиент
│           └── info.tsx    # Конфигурация
│
└── ⚙️ Backend (Edge Function)
    └── supabase/
        └── functions/
            └── server/
                ├── index.tsx      # Основной сервер
                └── kv_store.tsx   # KV хранилище
```

## 📱 Основные возможности

### Публичные разделы:
- **Новости** - актуальные новости СНТ
- **Объявления** - доска объявлений от жителей

### Требуют авторизации:
- **Мессенджер** - общий чат для общения

### Системные:
- **Диагностика** - проверка работоспособности сервера

## 🔗 Быстрые ссылки

### Supabase Dashboard:
- [Главная](https://supabase.com/dashboard/project/wyueeiwxxnrjldlbsxhp)
- [Edge Functions](https://supabase.com/dashboard/project/wyueeiwxxnrjldlbsxhp/functions)
- [Database](https://supabase.com/dashboard/project/wyueeiwxxnrjldlbsxhp/editor)
- [Auth Users](https://supabase.com/dashboard/project/wyueeiwxxnrjldlbsxhp/auth/users)

### API Endpoints:
- Health: `https://wyueeiwxxnrjldlbsxhp.supabase.co/functions/v1/make-server-6765bfa0/health`
- Signup: `.../make-server-6765bfa0/signup`
- Messages: `.../make-server-6765bfa0/messages`

📖 **Полный список:** [LINKS.md](./LINKS.md)

## 💡 Полезные советы

### При первом запуске:
1. Не паникуйте из-за ошибки 401 в браузере - это нормально
2. Используйте вкладку "Диагностика" для проверки
3. Читайте сообщения об ошибках - они подробные и помогают

### При разработке:
1. Проверяйте консоль браузера (F12) при ошибках
2. Смотрите логи Edge Function в Supabase Dashboard
3. Используйте раздел "Тестирование API" для отладки

### При проблемах:
1. Начните с вкладки "Диагностика"
2. Если всё зелёное - проблема на фронтенде
3. Если красное - проверьте Edge Function
4. Читайте [TROUBLESHOOTING.md](./TROUBLESHOOTING.md)

## ❓ Частые вопросы

**Q: Где начать?**  
A: [README.md](./README.md) → [QUICKSTART.md](./QUICKSTART.md) → Вкладка "Диагностика"

**Q: Как проверить, что всё работает?**  
A: Вкладка "Диагностика" → "Тест всех" → всё должно быть зелёным

**Q: Ошибка 401 в браузере - что делать?**  
A: Это нормально! Читайте [TROUBLESHOOTING.md](./TROUBLESHOOTING.md#-ошибка-401-missing-authorization-header)

**Q: Сообщения не отображаются в чате - что делать?**  
A: Проблема с CORS. См. [FIX_MESSAGES.md](./FIX_MESSAGES.md) - нужно переразвернуть Edge Function!

**Q: Failed to fetch - как исправить?**  
A: Edge Function не развернута. См. [FIX_FAILED_TO_FETCH.md](./FIX_FAILED_TO_FETCH.md) или [DEPLOYMENT.md](./DEPLOYMENT.md)

**Q: Где найти ключи API?**  
A: [LINKS.md](./LINKS.md) или вкладка "Диагностика" → "Конфигурация проекта"

**Q: Как посмотреть логи?**  
A: [Edge Functions](https://supabase.com/dashboard/project/wyueeiwxxnrjldlbsxhp/functions) → выберите функцию → Logs

## 📞 Поддержка

Если документация не помогла:
1. Проверьте [TROUBLESHOOTING.md](./TROUBLESHOOTING.md)
2. Откройте консоль браузера (F12) и скопируйте ошибки
3. Проверьте логи Edge Function в Supabase
4. Обратитесь в [Supabase Community](https://github.com/supabase/supabase/discussions)

---

**Последнее обновление**: 2024-11-05  
**Версия проекта**: 2.1.0  
**См. также**: [CHANGELOG.md](./CHANGELOG.md)
