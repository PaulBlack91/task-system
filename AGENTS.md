# AGENTS.md

## Objetivo del agente

Ayudar a construir una prueba técnica full stack de forma simple, profesional y mantenible.

Stack principal:
- Backend: NestJS + TypeScript
- Frontend: React + Tailwind CSS
- Base de datos: PostgreSQL + TypeORM

Prioridad del proyecto:
1. Cumplir todos los requerimientos de la prueba técnica.
2. Mantener el código simple, claro y fácil de revisar.
3. Evitar sobreingeniería.
4. Separar responsabilidades.
5. Dejar evidencia clara del uso de IA y de las decisiones técnicas.

## Cómo trabajar

Antes de modificar código:
1. Leer el README o consigna de la prueba técnica.
2. Identificar requerimientos obligatorios y opcionales.
3. Proponer un plan corto por etapas.
4. Implementar una etapa por vez.
5. Verificar que el proyecto compile y que las funcionalidades principales funcionen.

No implementar funcionalidades no solicitadas salvo que sean necesarias para cumplir la consigna.

## Reglas generales de código

- Usar TypeScript estricto siempre que sea posible.
- No usar `any` salvo que sea inevitable y esté justificado.
- Mantener funciones pequeñas y con responsabilidad clara.
- Aplicar KISS: resolver de la forma más simple que cumpla el requerimiento.
- Evitar abstracciones prematuras.
- Separar lógica de negocio, acceso a datos y presentación visual.
- Usar nombres descriptivos para archivos, variables, funciones y componentes.
- Priorizar legibilidad por encima de soluciones complejas.
- No agregar librerías si la funcionalidad puede resolverse razonablemente con el stack actual.
- No dejar código muerto, logs innecesarios ni comentarios obvios.
- Mantener el README breve, útil y orientado a ejecución/revisión.

## Arquitectura esperada

### Backend

Usar una estructura modular de NestJS:

```txt
src/
  app.module.ts
  main.ts
  config/
  common/
  modules/
    tasks/
      dto/
      entities/
      tasks.controller.ts
      tasks.service.ts
      tasks.module.ts
```

Reglas:
- Controllers: reciben requests y devuelven responses.
- Services: contienen la lógica de negocio.
- DTOs: validan entrada de datos.
- Entities: representan tablas de base de datos.
- Modules: agrupan una funcionalidad.
- No poner lógica de negocio en controllers.
- No acceder directamente a la base de datos desde controllers.

### Frontend

Usar React con separación entre UI, lógica y servicios:

```txt
src/
  components/
  pages/
  hooks/
  services/
  types/
  utils/
  styles/
```

Reglas:
- Componentes reutilizables y pequeños.
- La lógica de llamadas HTTP debe vivir en `services`.
- La lógica reutilizable debe vivir en hooks.
- Tailwind debe usarse de forma clara y consistente.
- Evitar componentes demasiado grandes.
- Mantener el estado lo más local posible.

### Base de datos

Usar TypeORM con PostgreSQL:

- Crear entidades claras y simples.
- Usar relaciones solo si la consigna lo requiere.
- Usar migraciones si el proyecto lo permite.
- Evitar sincronización automática en producción.
- Validar datos de entrada antes de persistir.
- Mantener nombres consistentes entre entidades, DTOs y servicios.

## Skills del proyecto

Antes de trabajar en un área específica, leer la skill correspondiente:

- Backend NestJS: `skills/backend-nestjs.md`
- Frontend React + Tailwind: `skills/frontend-react-tailwind.md`
- Base de datos TypeORM + PostgreSQL: `skills/database-typeorm-postgres.md`
- TypeScript general: `skills/typescript.md`

## Criterio de finalización

Una tarea se considera terminada cuando:

- Cumple el requerimiento de la consigna.
- El código compila sin errores.
- No rompe funcionalidades existentes.
- El flujo principal fue probado manualmente.
- Las validaciones básicas están cubiertas.
- El README explica cómo instalar, configurar y ejecutar.
- No hay funcionalidades extra innecesarias.

## Testing y verificación

Cuando sea posible:
- Backend: agregar tests unitarios simples para services críticos.
- Frontend: verificar renderizado y flujos principales.
- API: probar endpoints con Postman, Insomnia, Thunder Client o similar.
- Ejecutar comandos de lint/build/test antes de finalizar.

Comandos esperados, según configuración del proyecto:

```bash
npm run lint
npm run build
npm run test
```

## Uso de IA

Registrar en el README o en un archivo específico:
- Qué herramienta de IA se usó.
- Para qué se usó.
- Qué decisiones técnicas fueron tomadas por el desarrollador.
- Qué partes fueron revisadas, ajustadas o refactorizadas manualmente.

La IA debe asistir, no reemplazar el criterio técnico del desarrollador.
