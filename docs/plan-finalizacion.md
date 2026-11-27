# Estado actual y plan de finalización

Actualizado: 27 de noviembre de 2026.

## Objetivo de cierre

Completar el alcance funcional definido para ATELIER Gestión Digital, trasladar el frontend de Netlify a Cloudflare Pages sin interrumpir el servicio y dejar una versión demostrable, probada y documentada de extremo a extremo.

La migración sustituye únicamente el alojamiento del frontend. Render continuará ejecutando la API, Supabase seguirá siendo la base PostgreSQL y Cloudinary conservará los archivos.

## Estado general

El flujo principal está implementado. QA-01 quedó resuelta en código y quedan dos brechas de validación para el cierre (QA-02 y QA-03). SEC-01 está implementada en código y pendiente de configurar y comprobar con un remitente SMTP real.

| Área | Estado actual | Evidencia o consideración |
|---|---|---|
| Backend Spring Boot | Implementado y compilable | Java 21; `mvnw verify` completado localmente |
| Pruebas backend | 83 aprobadas | `mvnw verify`: 85 ejecutadas, 2 Flyway omitidas localmente por falta de Docker |
| Frontend React/Vite | Implementado y compilable | Lint, build de producción y 31 pruebas Vitest aprobadas con `vmThreads` |
| Base de datos | Implementada | Migraciones Flyway V1–V10 y semilla académica |
| Archivos | Implementado | Integración Cloudinary para documentos, propuestas y comprobantes |
| Infraestructura actual | Migración confirmada por el equipo | Cloudflare Pages + Render + Supabase; estado de retiro de Netlify por confirmar |
| Infraestructura objetivo | Validada por el equipo | Cloudflare Pages + Pages Function, conservando Render y Supabase |
| Validación integral | Parcial | Existe el guion manual, falta registrar una ejecución final completa |

## Funcionalidad ya implementada

- Autenticación con access token en memoria y refresh token rotativo en cookie `HttpOnly`.
- Autorización por roles: administrador, encargado, especialista y cliente.
- Clientes, empleados, usuarios, especialidades y proyectos.
- Requerimientos, historial y transiciones controladas de proyecto.
- Cotizaciones versionadas, aceptación o rechazo y pagos con validación manual.
- Expediente, documentos y compensación de cargas Cloudinary.
- Asignaciones, tareas y estudios técnicos.
- Propuestas, rondas de revisión y adicionales desde la tercera ronda.
- Trámites públicos, observaciones, subsanación, aprobación, no viabilidad y cierre.
- Auditoría y cuatro exportaciones Excel, incluido el reporte de tareas por especialista.
- Notificaciones internas con bandeja, contador, lectura y navegación a proyectos.
- Datos ficticios y recorrido de demostración.
- CI para backend y frontend.

## Brechas pendientes

| ID | Prioridad / estado | Brecha | Resultado esperado |
|---|---:|---|---|
| INF-01 | Validada por el equipo | Migrar Netlify a Cloudflare | El equipo confirmó la migración y validación de Cloudflare; queda documentar el retiro de Netlify si sigue activo |
| FUN-01 | Resuelta | Notificaciones internas | API, persistencia, eventos, pantalla, contador y acciones de lectura implementados |
| FUN-02 | Resuelta en código | Reporte contractual de tareas | XLSX de tareas por especialista, prioridad, estado y vencimiento; pendiente validar desplegado |
| FUN-03 | Resuelta en código | Metadatos de reportes | Título, fecha de generación, filtros y formatos consistentes; pendiente validar desplegado |
| UI-01 | Resuelta en código | Pantalla de perfil | Consulta y actualización de nombres, apellidos y teléfono del usuario autenticado; pendiente validar desplegado |
| UI-02 | Resuelta en código | Gestión administrativa | Crear y editar usuarios, clientes y empleados desde la interfaz; pendiente validar desplegado |
| UI-03 | Resuelta en código | Sitio institucional mínimo | Inicio, Servicios, Nosotros y Contacto enlazados; Contacto usa la plataforma como canal confirmado; pendiente validar desplegado |
| UI-04 | Resuelta en código | Listados principales | Paginación de proyectos, directorios, auditoría, notificaciones, pagos pendientes y especialidades; estados de carga, vacío y error consistentes; pendiente validar desplegado |
| QA-01 | Resuelta en código | Cobertura frontend ampliada | Rutas y roles, formularios de proyecto, cotización, comprobante, propuesta y trámite; pagos, mutaciones y estados de carga, vacío y error probados |
| QA-02 | Alta | Falta validación integral registrada | Evidencia del recorrido completo con los cuatro roles |
| QA-03 | Media | Migraciones no verificadas localmente con PostgreSQL real | Testcontainers ejecutado en Docker o CI y resultado conservado |
| SEC-01 | Resuelta en código; pendiente SMTP y prueba desplegada | Correo sin verificación de propiedad | Token de un solo uso, hash, vencimiento, reenvío limitado y cuentas nuevas pendientes; activar `EMAIL_VERIFICATION_ENABLED` tras configurar el remitente |

La pasarela de pago real, bancos, municipalidades, WhatsApp/SMS, firma digital y aplicación móvil permanecen fuera del alcance de esta versión.

## Plan de ejecución

### Etapa 1 — Congelar y verificar la línea base

1. Confirmar que los cambios locales existentes son intencionales, en especial la eliminación del modelo StarUML.
2. Registrar las URL actuales de Netlify, Render, Supabase y Cloudinary sin guardar secretos en Git.
3. Ejecutar backend y frontend localmente y conservar el resultado de las pruebas.
4. Realizar una prueba de humo en Netlify antes de iniciar la migración.

**Criterio de salida:** la versión actual puede restaurarse o desplegarse nuevamente sin depender de cambios no documentados.

### Etapa 2 — Preparar Cloudflare en paralelo

1. Crear un proyecto Cloudflare Pages conectado al repositorio GitHub.
2. Configurarlo con:
   - rama productiva: `main`;
   - directorio raíz: `frontend`;
   - comando: `npm run build`;
   - salida: `dist`;
   - Node.js: `22.22.2`.
3. Añadir una Pages Function catch-all en `frontend/functions/api/[[path]].ts`.
4. Configurar `API_ORIGIN` con la URL pública de Render.
5. Añadir `frontend/public/_routes.json` para invocar Functions únicamente en `/api/*`.
6. Mantener `VITE_API_BASE_URL=/api/v1`; el navegador no debe llamar directamente a Render.
7. Agregar el dominio `pages.dev` y, posteriormente, el dominio definitivo a `CORS_ALLOWED_ORIGINS` en Render.
8. Verificar que `Set-Cookie` conserve `HttpOnly`, `Secure`, `SameSite=Lax` y la ruta `/api/v1/auth`.

**Criterio de salida:** el despliegue temporal `pages.dev` permite iniciar sesión, renovar sesión, cerrar sesión y consumir la API mediante `/api`.

### Etapa 3 — Completar el alcance funcional

1. **Completado — notificaciones internas:**
   - entidad y repositorio;
   - servicio y autorización por usuario;
   - `GET /api/v1/notificaciones`;
   - `PATCH /api/v1/notificaciones/{id}/leer`;
   - `PATCH /api/v1/notificaciones/leer-todas`;
   - generación en cotizaciones, pagos, asignaciones, propuestas, observaciones y cambios relevantes de estado;
   - pantalla, contador de no leídas y navegación frontend.
2. **Implementado —** el reporte de tareas complementa “Carga técnica”; validar descarga tras desplegar.
3. **Implementado —** título, fecha de generación y filtros en los cuatro libros Excel; validar descargas tras desplegar.
4. **Perfil y gestión administrativa implementados en código:** consulta y edición de datos propios, y creación y edición de usuarios, clientes y empleados; validar desplegados.
5. **Secciones institucionales y listados principales implementados en código:** Inicio, Servicios, Nosotros y Contacto; paginación, carga, vacío y error normalizados; validar desplegados.

**Criterio de salida:** no quedan módulos vacíos, endpoints mínimos ausentes ni botones administrativos sin una acción funcional.

### Etapa 4 — Automatizar y ejecutar la validación

1. Añadir pruebas frontend para protección de rutas y menú por rol.
2. Probar formularios de proyecto, cotización, comprobante, propuesta y trámite.
3. Probar estados de carga, vacío, error y refresco de consultas.
4. Ejecutar las migraciones con Testcontainers en CI o en un entorno con Docker.
5. Ejecutar `docs/validacion-integral.md` contra Cloudflare, Render, Supabase y Cloudinary.
6. Registrar capturas, archivos Excel, estados HTTP y recursos Cloudinary de la ejecución final.

**Criterio de salida:** todas las comprobaciones automáticas pasan y el recorrido solicitud → cierre termina sin errores `500` ni accesos horizontales.

### Etapa 5 — Cambio definitivo a Cloudflare

1. Configurar el dominio definitivo en Cloudflare Pages.
2. Actualizar CORS y cualquier referencia pública a Netlify.
3. Validar autenticación, archivos, descargas y navegación desde el dominio final.
4. Mantener Netlify activo como respaldo durante un periodo de observación.
5. Detener los despliegues automáticos de Netlify cuando Cloudflare sea estable.
6. Retirar Netlify y actualizar README, arquitectura y guía de validación.

**Criterio de salida:** Cloudflare es el único frontend productivo, no hay tráfico necesario hacia Netlify y existe un procedimiento documentado de despliegue y recuperación.

## Pruebas mínimas para la migración

- Abrir directamente `/proyectos/{id}` y recargar sin recibir 404.
- Iniciar sesión con cada uno de los cuatro roles.
- Confirmar que el access token no aparece en `localStorage`.
- Confirmar que `ATELIER_REFRESH` es `HttpOnly` y pertenece al dominio del frontend.
- Renovar la sesión y comprobar la rotación del refresh token.
- Cerrar sesión y confirmar que la cookie queda invalidada.
- Subir y abrir un PDF, JPG y PNG mediante Cloudinary.
- Descargar los cuatro XLSX.
- Probar un error de autorización `403` y uno de negocio `422`.
- Confirmar que el `correlationId` continúa disponible para los logs de Render.

## Definición de terminado

La versión se considera terminada cuando:

- Cloudflare Pages reemplaza a Netlify sin romper autenticación ni archivos.
- Render, Supabase y Cloudinary funcionan desde el nuevo dominio.
- Las notificaciones internas y el reporte de tareas están implementados.
- Las pantallas y operaciones mínimas del contrato están disponibles.
- Backend, frontend, migraciones y seguridad pasan sus pruebas.
- El recorrido integral está ejecutado y documentado.
- No existen secretos, módulos vacíos, botones sin acción ni cambios locales accidentales.
- README, arquitectura, API y guía de validación describen la infraestructura final real.

## Orden inmediato recomendado

1. Desplegar y validar perfil, gestión administrativa, sitio institucional, reportes, notificaciones y listados implementados en código.
2. Completar QA-02 y QA-03; QA-01 tiene 31 pruebas frontend aprobadas.
3. Confirmar y documentar el retiro de Netlify después del periodo de observación.
