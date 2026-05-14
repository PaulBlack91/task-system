# Task System - Backend

API REST para gestion de tareas con NestJS + TypeScript + TypeORM + PostgreSQL.

## Requisitos

- Node.js 22+
- npm 10+
- PostgreSQL 16+ (si corres local sin Docker)

## Instalacion

```bash
cd backend
npm install
```

## Variables de entorno

Crear `backend/.env` con:

```env
PORT=3000
DB_HOST=postgres
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=task_system
DB_SYNC=true
```

## Ejecutar backend local

```bash
cd backend
npm run start:dev
```

API base: `http://localhost:3000`

## Levantar todo el proyecto con Docker Compose

Desde la raiz del repo:

```bash
docker compose up --build
```

Servicios:

- Backend: `http://localhost:3000`
- Frontend: `http://localhost:5173`
- PostgreSQL: `localhost:5432`

## Ejecutar tests

Unit tests:

```bash
cd backend
npm run test
```

E2E tests:

```bash
cd backend
npm run test:e2e
```

Nota: los tests e2e requieren PostgreSQL disponible y variables de entorno de DB configuradas.

## Checks de calidad

```bash
cd backend
npm run lint
npm run build
```

## Endpoints principales

- `GET /tasks`
- `GET /tasks/summary`
- `GET /tasks/:id`
- `POST /tasks`
- `PATCH /tasks/:id`
- `DELETE /tasks/:id`

## Estructura principal

```txt
src/
  main.ts
  app.module.ts
  modules/
    tasks/
      dto/
      entities/
      tasks.controller.ts
      tasks.service.ts
      tasks.module.ts
```
