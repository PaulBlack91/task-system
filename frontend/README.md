# Task System - Frontend

Aplicacion web para gestionar tareas y subtareas usando React + TypeScript + Tailwind CSS + Vite.

## Requisitos

- Node.js 22+
- npm 10+

## Instalacion

```bash
cd frontend
npm install
```

## Ejecutar en desarrollo

```bash
cd frontend
npm run dev
```

Frontend: `http://localhost:5173`

## Variables de entorno

El frontend consume la API mediante `VITE_API_URL`.

Ejemplo para desarrollo local:

```env
VITE_API_URL=http://localhost:3000
```

## Build de produccion

```bash
cd frontend
npm run build
```

## Lint

```bash
cd frontend
npm run lint
```

## Docker Compose (proyecto completo)

Desde la raiz del repo:

```bash
docker compose up --build
```

Servicios:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:3000`

## Estructura principal

```txt
src/
  components/
    TaskForm.tsx
    TaskTree.tsx
  pages/
    TaskListPage.tsx
    TaskDetailPage.tsx
  services/
    tasksApi.ts
  types/
    tasks.ts
  App.tsx
  main.tsx
```

## Funcionalidades

- Listado de tareas con jerarquia de subtareas.
- Filtros por estado y urgencia.
- Creacion y edicion de tareas.
- Creacion de subtareas desde el detalle.
- Eliminacion de tarea (con sus subtareas) desde la vista de detalle.
- Visualizacion de esfuerzo por tarea en cada card.
