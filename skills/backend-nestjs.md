# Skill: Backend NestJS + TypeScript

## Cuándo usar esta skill

Usar esta guía al crear o modificar módulos, controllers, services, DTOs, guards, pipes, providers o lógica de API en NestJS.

## Principios

- Mantener módulos simples y orientados a una funcionalidad.
- Separar controller, service, DTO y entity.
- No colocar lógica de negocio en controllers.
- No acceder a repositorios desde controllers.
- Inyectar dependencias mediante el sistema de providers de NestJS.
- Validar datos de entrada con DTOs.
- Devolver respuestas consistentes y simples.
- Evitar abstracciones innecesarias.

## Estructura recomendada

```txt
src/modules/tasks/
  dto/
    create-task.dto.ts
    update-task.dto.ts
  entities/
    task.entity.ts
  tasks.controller.ts
  tasks.service.ts
  tasks.module.ts
```

## Controllers

Responsabilidad:
- Recibir la request.
- Delegar al service.
- Devolver la response.

Ejemplo de criterio:
- Usar `@Get`, `@Post`, `@Patch`, `@Delete`.
- Usar `@Param`, `@Body`, `@Query` cuando corresponda.
- Mantener métodos cortos.

Evitar:
- Consultas a base de datos dentro del controller.
- Validaciones complejas dentro del controller.
- Transformaciones grandes de datos dentro del controller.

## Services

Responsabilidad:
- Contener reglas de negocio.
- Coordinar operaciones de repositorio.
- Manejar errores esperados.

Buenas prácticas:
- Usar métodos descriptivos: `findAll`, `findOne`, `create`, `update`, `remove`.
- Lanzar excepciones claras: `NotFoundException`, `BadRequestException`, etc.
- Mantener cada método enfocado en una sola acción.
- No mezclar lógica de presentación con lógica de negocio.

## DTOs

Usar DTOs para validar datos de entrada.

Recomendado:
- `class-validator`
- `class-transformer`

Ejemplo:

```ts
import { IsNotEmpty, IsOptional, IsString } from "class-validator";

export class CreateTaskDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsOptional()
  description?: string;
}
```

Reglas:
- No usar entidades como DTOs.
- Crear DTOs específicos para create/update.
- Usar `PartialType` para updates si corresponde.

## Manejo de errores

Usar excepciones propias de NestJS:
- `NotFoundException`
- `BadRequestException`
- `UnauthorizedException`
- `ForbiddenException`

Evitar:
- `throw new Error()` en lógica de API.
- Respuestas inconsistentes.
- Silenciar errores sin justificación.

## Configuración

- Usar variables de entorno para datos sensibles.
- No hardcodear credenciales.
- Centralizar configuración en un módulo o archivo dedicado.
- Validar que las variables necesarias existan.

## Testing

Priorizar tests unitarios simples para services:
- Crear entidad o recurso.
- Buscar recurso existente.
- Manejar recurso inexistente.
- Actualizar recurso.
- Eliminar recurso.

No sobrecargar la prueba técnica con tests complejos si no son requeridos.
