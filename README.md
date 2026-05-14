# Task System

Prueba tecnica full stack para gestion de tareas con jerarquia de subtareas, estado, urgencia y estimaciones.

## Stack

- Backend: NestJS + TypeScript + TypeORM + PostgreSQL
- Frontend: React + TypeScript + Tailwind CSS + Vite
- Orquestacion local: Docker Compose

## Requisitos

- Docker + Docker Compose
- (Opcional para correr sin Docker) Node.js 22+ y npm 10+

## Levantar todo el proyecto

Desde la raiz:

```bash
docker compose up --build
```

Accesos:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:3000`
- PostgreSQL: `localhost:5432`

## Ejecutar tests

Unit tests de backend:

```bash
cd backend
npm install
npm run test
```

E2E tests de backend:

```bash
cd backend
npm run test:e2e
```

Nota: para e2e, PostgreSQL debe estar disponible y configurado (por ejemplo levantando `docker compose up`).

## Checks de calidad

Backend:

```bash
cd backend
npm run lint
npm run build
```

Frontend:

```bash
cd frontend
npm install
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

## Estructura

```txt
backend/
frontend/
docs/
skills/
```

## Uso de IA

El detalle de uso de IA y revision manual esta documentado en:

- `AI_USAGE.md`
