# Skill: Frontend React + Tailwind CSS

## Cuándo usar esta skill

Usar esta guía al crear o modificar componentes, páginas, hooks, servicios HTTP, estilos o lógica de interfaz en React.

## Principios

- Separar lógica de presentación y lógica de negocio.
- Mantener componentes pequeños y reutilizables.
- Usar Tailwind de forma clara y consistente.
- Mantener el estado lo más local posible.
- Evitar sobreingeniería.
- Priorizar una UI limpia, responsive y fácil de revisar.

## Estructura recomendada

```txt
src/
  components/
    ui/
    layout/
    feature/
  hooks/
  pages/
  services/
  types/
  utils/
```

## Componentes

Buenas prácticas:
- Un componente debe tener una responsabilidad clara.
- Extraer componentes cuando el JSX crece demasiado.
- Usar props tipadas.
- Evitar lógica compleja dentro del JSX.
- Mantener estilos legibles.

Ejemplo:

```tsx
type ButtonProps = {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary";
};

export function Button({ children, onClick, variant = "primary" }: ButtonProps) {
  const baseClass = "rounded-md px-4 py-2 font-medium transition";
  const variantClass =
    variant === "primary"
      ? "bg-blue-600 text-white hover:bg-blue-700"
      : "bg-gray-100 text-gray-900 hover:bg-gray-200";

  return (
    <button type="button" onClick={onClick} className={`${baseClass} ${variantClass}`}>
      {children}
    </button>
  );
}
```

## Hooks

Usar hooks para lógica reutilizable:
- Manejo de formularios.
- Carga de datos.
- Estados derivados.
- Interacciones repetidas.

Reglas:
- No crear hooks innecesarios.
- Un hook debe resolver una necesidad clara.
- Nombrar hooks con `use`.

## Services

Las llamadas HTTP deben estar fuera de los componentes.

Ejemplo:

```ts
const API_URL = import.meta.env.VITE_API_URL;

export async function getTasks() {
  const response = await fetch(`${API_URL}/tasks`);

  if (!response.ok) {
    throw new Error("Error fetching tasks");
  }

  return response.json();
}
```

Reglas:
- No duplicar lógica de fetch en varios componentes.
- Centralizar endpoints.
- Manejar errores básicos.
- Usar variables de entorno para la URL del backend.

## Tailwind CSS

Buenas prácticas:
- Usar clases claras y consistentes.
- Agrupar estilos por layout, espaciado, color y estado.
- Evitar clases excesivamente largas si el componente se vuelve difícil de leer.
- Extraer componentes reutilizables si se repiten patrones visuales.

Prioridades UI:
- Responsive básico.
- Buen espaciado.
- Jerarquía visual clara.
- Estados de carga y error cuando aplique.
- Botones y formularios accesibles.

## Estado

Usar:
- `useState` para estado local.
- `useEffect` para efectos necesarios.
- Context solo si se comparte estado entre muchas partes.
- Evitar Redux/Zustand salvo que la consigna lo justifique.

## Formularios

- Controlar inputs cuando sea simple.
- Validar campos requeridos.
- Mostrar errores de forma clara.
- Evitar formularios demasiado complejos para una prueba técnica.

## Testing y revisión

Antes de finalizar:
- Verificar que no haya errores en consola.
- Probar flujo principal.
- Probar responsive básico.
- Ejecutar build.
