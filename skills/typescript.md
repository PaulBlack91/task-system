# Skill: TypeScript

## Cuándo usar esta skill

Usar esta guía al escribir o refactorizar código TypeScript en backend o frontend.

## Principios

- Usar tipos explícitos cuando mejoren la claridad.
- Evitar `any`.
- Usar `unknown` para datos realmente desconocidos.
- Crear tipos reutilizables cuando tengan sentido.
- No crear tipos innecesariamente complejos.
- Mantener el código simple y legible.

## Tipado de objetos

Preferir `type` o `interface` de forma consistente.

Ejemplo:

```ts
export type Task = {
  id: string;
  title: string;
  description?: string;
  createdAt: string;
};
```

## Evitar any

No hacer:

```ts
function parseData(data: any) {
  return data.title;
}
```

Preferir:

```ts
function parseData(data: unknown) {
  if (
    typeof data === "object" &&
    data !== null &&
    "title" in data
  ) {
    return data.title;
  }

  throw new Error("Invalid data");
}
```

## Constantes tipadas

Para valores fijos, usar `as const`.

```ts
export const TASK_STATUS = {
  TODO: "todo",
  IN_PROGRESS: "in_progress",
  DONE: "done",
} as const;

export type TaskStatus = (typeof TASK_STATUS)[keyof typeof TASK_STATUS];
```

## Props en React

Tipar props de forma simple:

```tsx
type TaskCardProps = {
  title: string;
  description?: string;
  onDelete: () => void;
};

export function TaskCard({ title, description, onDelete }: TaskCardProps) {
  return (
    <article>
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      <button onClick={onDelete}>Delete</button>
    </article>
  );
}
```

## DTOs y entidades

- DTOs validan entrada.
- Entities representan base de datos.
- Types/interfaces del frontend representan datos consumidos por la UI.

No mezclar responsabilidades.

## Errores comunes a evitar

- Usar `any` para avanzar rápido.
- Duplicar tipos sin necesidad.
- Crear tipos demasiado genéricos.
- Usar objetos inline muy grandes.
- No tipar respuestas de servicios importantes.
