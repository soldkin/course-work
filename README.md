# OutfitFinder (курсовой/дипломный проект)

Стек: **React + Node.js (Express) + PostgreSQL**, Docker Compose, автотесты (Jest/Vitest) и CI (GitHub Actions).

## Структура репозитория (кратко)

- `apps/frontend` — React + Vite + MUI (SPA)
- `apps/backend` — Express API + Zod + JWT
- `db/migrations` — миграции и seed для PostgreSQL
- `.github/workflows/ci.yml` — CI (test + build)
- `docker-compose.yml`, `docker-compose.dev.yml` — prod/dev стенды через Docker Compose
- `курсовая/` — материалы для отчёта (диаграммы/шаблоны)

## Быстрый старт (локально без Docker)

1) Скопируйте env:

```bash
copy .env.example .env
copy apps\\backend\\.env.example apps\\backend\\.env
```

2) Поднимите Postgres и укажите `DATABASE_URL` (пример — в `apps/backend/.env.example`).

3) Установка зависимостей:

```bash
npm install
```

4) Миграции и сид:

```bash
npm run db:migrate -w @app/backend
```

5) Запуск (в двух терминалах):

```bash
npm run dev:backend
npm run dev:frontend
```

Frontend: `http://localhost:5173`  
Backend: `http://localhost:4000/health`

## Запуск через Docker (production-стенд)

```bash
npm run docker:prod
```

Frontend: `http://localhost:5173`  
Backend: `http://localhost:4000/health`

## Docker в режиме разработки (без полного rebuild)

Чтобы изменения во frontend/backend применялись сразу (HMR/watch), запускайте compose с override.

```bash
npm run docker:dev
```

Полезные команды:

```bash
npm run docker:dev:up
npm run docker:dev:logs
npm run docker:dev:ps
npm run docker:dev:down
```

В этом режиме:
- frontend запускается в сервисе `frontend-dev` через `vite dev` внутри контейнера;
- backend запускается в сервисе `backend-dev` через `tsx watch`;
- код монтируется как volume, поэтому правки видны сразу без `docker compose up --build`.

Если dev-режим не стартует из-за ошибки в `node_modules` volume (например `ENOTEMPTY`), выполните:

```bash
npm run docker:dev:reset
```

## Тесты

Запуск всех тестов (backend + frontend):

```bash
npm test
```

Только backend (Jest):

```bash
npm run test -w @app/backend
```

Только frontend (Vitest):

```bash
npm run test -w @app/frontend
```

## CI

CI настроен в `.github/workflows/ci.yml` и выполняет:
- `npm ci`
- `npm test`
- `npm run build`

## Основные эндпоинты API

- `POST /auth/register`, `POST /auth/login`
- `GET /products` (фильтры: `type, season, style, color, priceMin, priceMax`)
- `GET /products/:id`
- `PUT /me/preferences` (входные данные для скоринга)
- `GET /products/recommendations` (требует токен)
- `POST /orders` (оформление заказа, требует токен)
- `GET /admin/orders` (требует роль `admin`)

## Материалы для курсовой/диплома

- `курсовая/mvp-scope.md` — зафиксированный MVP и ограничения
- `курсовая/diagram-pack.md` — комплект диаграмм (Use Case, ER, Sequence, State)
- `курсовая/kpi-and-economics.md` — KPI, методика замеров и экономическое обоснование
- `курсовая/practical-chapter-template.md` — шаблон практической главы с привязкой к коду

