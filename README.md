# ATELIER Gestión Digital

[![CI](https://github.com/DEXTERH01/ATELIER302/actions/workflows/ci.yml/badge.svg)](https://github.com/DEXTERH01/ATELIER302/actions/workflows/ci.yml)
![Java](https://img.shields.io/badge/Java-21-ED8B00?logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.5-6DB33F?logo=springboot&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=0B1F33)
![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15+-4169E1?logo=postgresql&logoColor=white)

Plataforma web para administrar de principio a fin los servicios y proyectos arquitectónicos de **ATELIER**, conectando al cliente con el equipo técnico en un solo espacio trazable, seguro y organizado.

> Proyecto académico full stack. Los datos y credenciales de demostración son ficticios y se utilizan exclusivamente para evaluación.

## Acceso rápido

- **Aplicación web:** [atelier-gestion-digital-cf.pages.dev](https://atelier-gestion-digital-cf.pages.dev)
- **Despliegue alternativo:** [atelier-gestion-digital.netlify.app](https://atelier-gestion-digital.netlify.app)
- **Estado de la API:** [atelier-gestion-digital-api.onrender.com/actuator/health](https://atelier-gestion-digital-api.onrender.com/actuator/health)
- **Documentación API local:** `http://localhost:8080/swagger-ui.html`
- **Manual dentro de la plataforma:** opción **Manual** del menú, disponible para todos los roles

## ¿Qué problema resuelve?

La gestión de un proyecto arquitectónico suele dispersarse entre mensajes, archivos, hojas de cálculo y coordinaciones independientes. Esto dificulta saber qué se solicitó, quién es responsable, qué documentos están aprobados y en qué estado se encuentra cada trámite.

ATELIER Gestión Digital centraliza ese proceso: registra solicitudes, prepara cotizaciones, controla pagos, organiza expedientes, asigna actividades, administra propuestas, recibe observaciones del cliente, registra trámites públicos y conserva el historial del proyecto.

## Producto y público objetivo

El producto es un **sistema de gestión de servicios arquitectónicos** con dos áreas complementarias:

1. Un sitio público que presenta los servicios, proyectos y canales de contacto de ATELIER.
2. Un portal privado que adapta funciones, navegación y manuales según el rol del usuario.

Está diseñado para estudios de arquitectura pequeños o medianos y para sus clientes, especialmente cuando necesitan coordinar entregables, decisiones, documentación y seguimiento sin depender de conversaciones aisladas.

## Roles del sistema

| Rol | Responsabilidad principal | Funciones destacadas |
|---|---|---|
| **Administrador** | Control general de la plataforma | Usuarios, configuración, catálogos, auditoría y supervisión global |
| **Encargado** | Gestión operativa y comercial | Solicitudes, clientes, cotizaciones, pagos, proyectos, asignaciones y trámites |
| **Especialista** | Desarrollo técnico del proyecto | Actividades asignadas, estudios, documentos, propuestas, versiones y entregables |
| **Cliente** | Seguimiento y toma de decisiones | Registro de solicitud, revisión de cotización, comprobantes, propuestas, observaciones y estado del proyecto |

Toda persona que usa **Crear cuenta** recibe automáticamente el rol `CLIENTE`. Al ingresar encontrará el botón **Manual**, que muestra únicamente el recorrido y las acciones que le corresponden. Los otros roles reciben del mismo modo un manual personalizado y todos pueden imprimirlo o guardarlo como PDF desde el navegador.

## Funcionamiento de principio a fin

```mermaid
flowchart LR
    A[Cliente crea cuenta] --> B[Registra solicitud]
    B --> C[Encargado evalúa y cotiza]
    C --> D{Cliente acepta}
    D -- No --> C
    D -- Sí --> E[Pago y activación]
    E --> F[Planificación y asignaciones]
    F --> G[Estudios y propuestas]
    G --> H{Revisión del cliente}
    H -- Observaciones --> G
    H -- Aprobación --> I[Expediente final]
    I --> J[Trámite y seguimiento]
    J --> K[Cierre del proyecto]
```

El flujo conserva responsables, fechas, estados, archivos e historial. Así, cada participante puede entender qué ocurrió, qué debe hacer y cuál es el siguiente paso.

## Credenciales para la demostración

Contraseña común: **`AtelierDemo2026!`**

| Perfil para presentar | Correo |
|---|---|
| Administrador | `admin@atelier.demo` |
| Encargado | `diego.ramirez@atelier.demo` |
| Especialista | `valeria.castro@atelier.demo` |
| Cliente | `lucia.torres@atelier.demo` |
| Cliente adicional | `elena.rojas@atelier.demo` |
| Cliente para analítica | `carolina.montes@atelier.demo` |

Si la base remota no tiene cargado el conjunto académico, el perfil local `dev` incluye las cuentas `admin@atelier.demo`, `encargado@atelier.demo`, `arquitecta@atelier.demo` y `cliente@atelier.demo` con la misma contraseña.

## Ruta recomendada de presentación

Esta secuencia permite explicar el valor del sistema en aproximadamente 10 a 15 minutos:

1. **Inicio público:** presentar la identidad de ATELIER, los servicios y el portafolio.
2. **Registro de cliente:** mostrar que una persona puede crear su propia cuenta y que recibe el rol Cliente automáticamente.
3. **Manual contextual:** abrir **Manual** y explicar que cada rol dispone de instrucciones propias, imprimibles como PDF.
4. **Experiencia del cliente:** ingresar como `lucia.torres@atelier.demo`, revisar su panel, solicitud, cotización, pago, propuestas y seguimiento.
5. **Gestión operativa:** ingresar como `diego.ramirez@atelier.demo` y mostrar cómo la solicitud se convierte en un proyecto controlado.
6. **Trabajo técnico:** ingresar como `valeria.castro@atelier.demo`, revisar asignaciones, actividades y entrega de documentos o propuestas.
7. **Supervisión:** ingresar como `admin@atelier.demo` y enseñar usuarios, auditoría y visión global.
8. **Cierre:** destacar la trazabilidad completa: una decisión realizada por un rol queda disponible para el siguiente sin perder contexto.

### Argumentos breves de utilidad

- **Centralización:** la información deja de estar repartida entre chats y archivos personales.
- **Trazabilidad:** cada estado, documento y decisión queda relacionado con el proyecto.
- **Claridad por roles:** cada usuario ve las funciones que necesita, con menos riesgo de errores.
- **Participación del cliente:** el cliente puede revisar y responder sin depender de reuniones constantes.
- **Control profesional:** el estudio obtiene seguimiento comercial, técnico y administrativo en una misma plataforma.

## Funcionalidades principales

- Registro, autenticación y recuperación segura de sesión.
- Gestión de usuarios, perfiles, roles y estado de cuentas.
- Solicitudes de servicio y requerimientos del cliente.
- Cotizaciones versionadas, aceptación y control de comprobantes.
- Activación de proyectos y expediente digital centralizado.
- Estudios, actividades, responsables, fechas y evidencias.
- Propuestas con versiones, aprobación u observaciones del cliente.
- Consolidación de expediente final y seguimiento de trámites.
- Notificaciones, auditoría y exportación de información.
- Paneles por rol con señales de riesgo y tendencias experimentales para administradores y encargados.
- Asistente Lía para orientación dentro de la plataforma.
- Manual interactivo y específico para cada rol.

## Arquitectura

```mermaid
flowchart TB
    U[Usuario · Navegador] --> F[React + TypeScript]
    F -->|HTTPS / REST| B[Spring Boot + Spring Security]
    B --> D[(PostgreSQL / Supabase)]
    B --> C[Cloudinary · archivos]
    B --> G[Groq · asistente Lía]
    F -. despliegue .-> P[Cloudflare Pages / Netlify]
    B -. despliegue .-> R[Render]
```

| Capa | Tecnologías |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS, TanStack Query, React Hook Form, Zod |
| Backend | Java 21, Spring Boot 3.5, Spring Security, JPA, Bean Validation, OpenAPI |
| Datos | PostgreSQL, Supabase, Flyway |
| Archivos e IA | Cloudinary, Groq |
| Calidad | JUnit, Testcontainers, Vitest, Testing Library, ESLint, GitHub Actions |
| Despliegue | Cloudflare Pages / Netlify, Render |

## Seguridad y calidad

- Contraseñas cifradas y autorización por rol y pertenencia del recurso.
- Access token de corta duración y refresh token en cookie `HttpOnly`, `Secure` y `SameSite`.
- Validación de entradas, archivos y reglas de negocio en backend.
- Auditoría de operaciones relevantes y control de estados.
- Migraciones versionadas con Flyway.
- Pruebas automáticas de backend y frontend en cada cambio mediante GitHub Actions.
- Verificación de correo configurable para la transición a cuentas reales.

## Ejecución local

### Requisitos

- Java 21
- Node.js 22.22.2 o superior
- PostgreSQL 15 o superior
- Maven no es necesario: el repositorio incluye Maven Wrapper

### 1. Backend

Configura las variables descritas en `backend/.env.example` y ejecuta:

```powershell
cd backend
.\mvnw-java21.ps1 spring-boot:run -Dspring-boot.run.profiles=dev
```

La API se inicia en `http://localhost:8080`.

### 2. Frontend

En otra terminal:

```powershell
cd frontend
Copy-Item .env.example .env
npm ci
npm run dev
```

La aplicación se abre en `http://localhost:5173` y Vite redirige `/api` al backend local.

### 3. Validación completa

```powershell
cd backend
.\mvnw-java21.ps1 -B verify

cd ..\frontend
npm ci
npm run lint
npm test
npm run build
```

En Linux o GitHub Actions, el backend se valida con `./mvnw -B verify`.

## Estructura del repositorio

```text
ATELIER302/
├── backend/       API REST, seguridad, reglas de negocio y migraciones
├── frontend/      Aplicación React, portal público y paneles por rol
├── database/      Scripts de apoyo y conjunto académico de demostración
├── docs/          Arquitectura, API, despliegue, validación y modelo de datos
├── deliverables/  Materiales de presentación y documentación generada
└── .github/       Integración continua
```

## Documentación técnica

- [Arquitectura de la solución](docs/arquitectura.md)
- [Contrato y referencia de la API](docs/api.md)
- [Modelo de datos](docs/README_MODELO_DATOS.md)
- [Validación integral](docs/validacion-integral.md)
- [Plan de finalización](docs/plan-finalizacion.md)
- [Despliegue en Cloudflare Pages](docs/despliegue-cloudflare-pages.md)
- [Transición a cuentas reales](docs/transicion-cuentas-reales.md)
- [Configuración del asistente Lía](docs/chatbot-groq.md)
- [Paneles y analítica experimental](docs/dashboard-analitico.md)

## Estado actual

El flujo funcional principal, los cuatro roles, los manuales contextuales y la integración continua están implementados. Antes de considerar una puesta en producción real deben completarse la validación integral final, la prueba de migraciones sobre PostgreSQL real y la sustitución de las cuentas académicas por usuarios verificados.

---

**ATELIER Gestión Digital** · Proyecto académico de gestión integral de servicios arquitectónicos.
