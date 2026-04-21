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

## Docker в режиме разработки (без полного rebuild)

Чтобы изменения во frontend/backend применялись сразу (HMR/watch), запускайте compose с override:

```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml up db migrate backend-dev frontend-dev
```

Или через npm-скрипты:

```bash
npm run docker:dev:up
```

В этом режиме:
- frontend запускается в сервисе `frontend-dev` через `vite dev` внутри контейнера;
- backend запускается в сервисе `backend-dev` через `tsx watch`;
- код монтируется как volume, поэтому правки видны сразу без `docker compose up --build`.

Если dev-режим не стартует из-за ошибки в `node_modules` volume (например `ENOTEMPTY`), выполните:

```bash
npm run docker:dev:reset
```

Полезные команды:

```bash
npm run docker:dev:ps
npm run docker:dev:logs
npm run docker:dev:down
```

## Основные эндпоинты API

- `POST /auth/register`, `POST /auth/login`
- `GET /products` (фильтры: `type, season, style, color, priceMin, priceMax`)
- `GET /products/:id`
- `PUT /me/preferences` (входные данные для скоринга)
- `GET /products/recommendations` (требует токен)
- `POST /orders` (оформление заказа, требует токен)
- `GET /admin/orders` (требует роль `admin`)

## Материалы для курсовой/диплома

- `курсовые/mvp-scope.md` - зафиксированный MVP и ограничения.
- `курсовые/diagram-pack.md` - комплект диаграмм (Use Case, ER, Sequence, State).
- `курсовые/kpi-and-economics.md` - KPI, методика замеров и экономическое обоснование.
- `курсовые/practical-chapter-template.md` - шаблон практической главы с привязкой к коду.

