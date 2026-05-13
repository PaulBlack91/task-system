# Skill: TypeORM + PostgreSQL

## Cuándo usar esta skill

Usar esta guía al crear o modificar entidades, repositorios, relaciones, migraciones o consultas con TypeORM y PostgreSQL.

## Principios

- Modelar solo lo que la consigna requiere.
- Mantener entidades simples.
- Usar nombres consistentes.
- Validar datos antes de persistir.
- Evitar relaciones innecesarias.
- No exponer entidades directamente si la respuesta necesita otro formato.

## Entidades

Ejemplo:

```ts
import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";

@Entity("tasks")
export class Task {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "varchar", length: 120 })
  title: string;

  @Column({ type: "text", nullable: true })
  description?: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
```

Buenas prácticas:
- Usar `uuid` para ids si es apropiado.
- Definir longitudes en strings importantes.
- Usar `nullable` solo cuando el dato realmente pueda faltar.
- Agregar `createdAt` y `updatedAt` cuando aporte valor.
- Mantener nombres de tablas en plural o consistentes con el proyecto.

## Repositorios

En NestJS:
- Inyectar repositorios con `@InjectRepository(Entity)`.
- Usar repositorio dentro del service.
- No usar repositorio en controller.

Ejemplo:

```ts
constructor(
  @InjectRepository(Task)
  private readonly taskRepository: Repository<Task>,
) {}
```

## Consultas

Para casos simples:
- `find`
- `findOne`
- `create`
- `save`
- `preload`
- `delete`

Usar QueryBuilder solo si la consulta lo requiere.

## Relaciones

Usar relaciones solo cuando sean necesarias:
- `OneToMany`
- `ManyToOne`
- `ManyToMany`

Reglas:
- No agregar relaciones por anticipado.
- Definir cascadas solo si son realmente necesarias.
- Tener cuidado con cargas eager que puedan traer datos de más.

## Migraciones

Preferir migraciones para cambios de schema si la prueba lo permite.

Reglas:
- No depender de `synchronize: true` en producción.
- En desarrollo puede usarse temporalmente si simplifica el MVP, pero dejarlo claro.
- Documentar cómo correr migraciones si se usan.

## Configuración PostgreSQL

Usar variables de entorno:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=technical_test
```

No subir credenciales reales al repositorio.

## Validación y consistencia

- Validar entrada con DTOs antes de guardar.
- Manejar recurso no encontrado.
- Evitar guardar objetos incompletos.
- No confiar en datos del frontend.
