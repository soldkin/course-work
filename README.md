# OutfitFinder (дипломный проект)

Стек: **React + Node.js (Express) + PostgreSQL**, Docker и CI (GitHub Actions).

## Быстрый старт (локально без Docker)

1) Скопируйте env:

```bash
copy .env.example .env
copy apps\\backend\\.env.example apps\\backend\\.env
```

2) Поднимите Postgres и укажите `DATABASE_URL`.

3) Установка зависимостей:

```bash
npm i
```

4) Миграции и сид:

```bash
npm run db:migrate -w @app/backend
```

5) Запуск:

```bash
npm run dev:backend
npm run dev:frontend
```

Frontend: `http://localhost:5173`  
Backend: `http://localhost:4000/health`

## Запуск через Docker

```bash
docker compose up --build
```

Frontend: `http://localhost:5173`  
Backend: `http://localhost:4000/health`

## Основные эндпоинты API

- `POST /auth/register`, `POST /auth/login`
- `GET /products` (фильтры: `type, season, style, color, priceMin, priceMax`)
- `GET /products/:id`
- `PUT /me/preferences` (входные данные для скоринга)
- `GET /products/recommendations` (требует токен)
- `POST /orders` (оформление заказа, требует токен)
- `GET /admin/orders` (требует роль `admin`)

