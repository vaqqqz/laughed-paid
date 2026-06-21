# Засмеялся — Заплатил

Веб-приложение для Twitch-шоу, где зрители отправляют смешные видео, а стример пытается не засмеяться. Если стример засмеётся — зритель получает денежный приз.

## Технологический стек

- React 18
- TypeScript
- Vite
- Tailwind CSS
- Firebase (Authentication, Firestore, Storage)
- React Router
- Framer Motion
- React Hook Form + Zod
- React Query
- Sonner
- Lucide Icons

## Установка

### 1. Клонирование репозитория

```bash
git clone https://github.com/your-username/laughed-paid.git
cd laughed-paid
```

### 2. Установка зависимостей

```bash
npm install
```

### 3. Настройка Firebase

1. Создайте проект в [Firebase Console](https://console.firebase.google.com/)
2. Включите Authentication (Email/Password)
3. Создайте Firestore Database
4. Создайте Storage Bucket
5. Получите конфигурацию из Project Settings

### 4. Настройка переменных окружения

Скопируйте `.env.example` в `.env`:

```bash
cp .env.example .env
```

Заполните `.env` данными из Firebase Console:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

### 5. Настройка правил безопасности

#### Firestore Rules

Скопируйте содержимое `firebase/firestore.rules` в Firebase Console > Firestore > Rules.

#### Storage Rules

Скопируйте содержимое `firebase/storage.rules` в Firebase Console > Storage > Rules.

### 6. Создание пользователей

В Firebase Console:

1. Authentication > Users > Add user
2. Создайте пользователей для модератора и стримера
3. В Firestore создайте документы в коллекции `users`:

```json
// users/moderator_uid
{
  "email": "moderator@example.com",
  "role": "moderator",
  "createdAt": <timestamp>
}

// users/streamer_uid
{
  "email": "streamer@example.com",
  "role": "streamer",
  "createdAt": <timestamp>
}
```

### 7. Инициализация настроек шоу

В Firestore создайте документ:

```json
// settings/show
{
  "rewardAmount": 10,
  "updatedAt": <timestamp>
}
```

## Запуск

### Режим разработки

```bash
npm run dev
```

### Production сборка

```bash
npm run build
```

### Предпросмотр production сборки

```bash
npm run preview
```

## Деплой на GitHub Pages

### 1. Обновите `vite.config.ts`

Убедитесь, что `base` установлен правильно:

```ts
export default defineConfig({
  base: '/your-repo-name/',
  // ...
})
```

### 2. Установка gh-pages

```bash
npm install -D gh-pages
```

### 3. Добавьте скрипт в `package.json`

```json
{
  "scripts": {
    "deploy": "npm run build && gh-pages -d dist"
  }
}
```

### 4. Деплой

```bash
npm run deploy
```

### 5. Настройка GitHub Pages

1. Перейдите в Settings > Pages
2. Source: gh-pages branch
3. Folder: / (root)

Приложение будет доступно по адресу: `https://your-username.github.io/your-repo-name/`

## Структура проекта

```
src/
├── components/
│   ├── ui/           # UI компоненты (Button, Input, Modal, etc.)
│   ├── layout/        # Layout компоненты (Layout, ProtectedRoute)
│   ├── modals/        # Модальные окна
│   └── Rules.tsx      # Компонент правил
├── config/
│   └── firebase.ts    # Firebase конфигурация
├── contexts/
│   └── AuthContext.tsx # Контекст авторизации
├── pages/
│   ├── HomePage.tsx      # Главная страница
│   ├── LoginPage.tsx     # Страница входа
│   ├── SubmitPage.tsx    # Отправка видео
│   ├── ModeratorPage.tsx # Панель модератора
│   ├── StreamerPage.tsx  # Панель стримера
│   ├── WinnersPage.tsx   # Победители
│   └── SettingsPage.tsx  # Настройки
├── services/
│   └── firebase.ts    # Firebase сервисы
├── types/
│   └── index.ts       # TypeScript типы
├── utils/
│   └── helpers.ts     # Утилиты
├── App.tsx            # Главный компонент
└── main.tsx           # Точка входа
```

## Роли и права

### Гость (неавторизованный пользователь)
- Главная страница с правилами
- Отправка видео на модерацию

### Модератор
- Просмотр всех видео
- Одобрение видео
- Отклонение видео с указанием причины

### Стример
- Просмотр одобренных видео
- Отметка "Засмеялся" или "Не засмеялся"
- Управление победителями
- Выплата наград
- Настройка суммы награды

## Статусы видео

| Статус | Описание |
|--------|----------|
| `pending` | На модерации |
| `approved` | Одобрено и готово к показу |
| `rejected` | Отклонено модератором |
| `laughed` | Стример засмеялся (победитель) |
| `paid` | Награда выплачена |
| `archived` | Стример не засмеялся |

## Правила отправки видео

### Запрещено
- Порнография и эротика
- Кровь, насилие, расчленение
- Сцены смерти
- Наркотики
- Экстремизм, расизм, дискриминация
- Запрещённые символы
- Нарушение правил Twitch
- Нарушение авторских прав
- Чрезмерно громкие скримеры

### Ограничения
- Максимум 60 секунд
- Размер до 100 МБ
- Форматы: MP4, MOV, WebM

## Firestore Collections

### videos
```typescript
{
  id: string
  title: string
  description: string
  telegram: string
  videoUrl: string
  paymentType: 'usdt_trc20' | 'usdt_ton' | 'paypal' | 'other'
  paymentData: string
  status: 'pending' | 'approved' | 'rejected' | 'laughed' | 'paid' | 'archived'
  rewardAmount: number
  createdAt: Date
  approvedAt: Date | null
  rejectedAt: Date | null
  rejectionReason: string | null
  laughedAt: Date | null
  paidAt: Date | null
}
```

### users
```typescript
{
  uid: string
  email: string
  role: 'moderator' | 'streamer'
  createdAt: Date
}
```

### settings/show
```typescript
{
  rewardAmount: number
  updatedAt: Date
}
```

## Лицензия

MIT
