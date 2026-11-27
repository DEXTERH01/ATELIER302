# Despliegue paralelo en Cloudflare Pages

Esta configuración prepara Cloudflare Pages como frontend alternativo sin retirar ni modificar el
despliegue actual de Netlify. Render continúa alojando la API; Supabase y Cloudinary continúan detrás
de ella.

## Configuración del proyecto Pages

Conecta el repositorio Git y crea el proyecto con estos valores:

| Opción | Valor |
|---|---|
| Rama de producción | `main` |
| Directorio raíz | `frontend` |
| Comando de build | `npm run build` |
| Directorio de salida | `dist` |
| Versión de Node.js | `22.22.2` |

`frontend/.node-version` fija la versión de Node para el build. También puede declararse
`NODE_VERSION=22.22.2` en Pages; si se usan ambos mecanismos, deben conservar el mismo valor.

Configura estas variables tanto para **Production** como para **Preview**:

```text
API_ORIGIN=https://atelier-gestion-digital-api.onrender.com
VITE_API_BASE_URL=/api/v1
```

`API_ORIGIN` debe ser solo el origen HTTPS público de Render: sin `/api`, parámetros ni fragmento.
No contiene un secreto, pero debe administrarse desde la configuración de Pages para poder cambiar
el backend sin recompilar el código. `VITE_API_BASE_URL` permanece relativo para que el navegador
siempre use el mismo dominio del frontend.

## Enrutamiento y proxy

La Function `frontend/functions/api/[[path]].ts` atiende cualquier profundidad bajo `/api/` y cambia
únicamente el origen de la URL antes de llamar a Render. El método, la cadena de consulta, las
cabeceras (incluidas `Authorization` y `Cookie`) y el cuerpo se reenvían mediante el mismo objeto
`Request`; por eso se conservan JSON, cargas multipart y sus límites. La respuesta de Render se
devuelve directamente, incluidos estado, cuerpo, `Set-Cookie` y `X-Correlation-Id`.

Vite copia `frontend/public/_routes.json` a `dist/_routes.json`. Su única regla incluida es
`/api/*`, de modo que los recursos estáticos y las rutas de la SPA no consumen invocaciones de la
Function. Cloudflare Pages conserva su fallback estático para la navegación directa de la SPA.

## Render y cookies

Agrega a `CORS_ALLOWED_ORIGINS` el origen exacto generado por Pages y, cuando corresponda, el dominio
definitivo. Durante la convivencia no retires el origen de Netlify ni `http://localhost:5173`. Por
ejemplo:

```text
CORS_ALLOWED_ORIGINS=https://atelier-gestion-digital.netlify.app,https://atelier-gestion-digital-cf.pages.dev,http://localhost:5173
```

No uses comillas ni barras finales. Mantén `REFRESH_COOKIE_SECURE=true`. El backend ya emite
`ATELIER_REFRESH` sin atributo `Domain` y con `HttpOnly`, `Secure`, `SameSite=Lax` y
`Path=/api/v1/auth`; al pasar intacta por la Function, el navegador la asocia al dominio de Pages.

## Validación antes de promover Pages

1. Confirma que el build publique `dist/_routes.json` y que solo `/api/*` invoque la Function.
2. Abre una ruta interna de la SPA y recarga para descartar respuestas `404`.
3. Inicia sesión con los cuatro roles y comprueba que las llamadas van a `/api/v1`, no directamente
   a Render.
4. Inspecciona `ATELIER_REFRESH`, renueva la sesión, verifica su rotación y cierra sesión.
5. Prueba solicitudes `GET`, `POST`, `PATCH` y `DELETE`, además de cargas PDF/JPG/PNG multipart.
6. Verifica respuestas de negocio `422`, autorización `403`, descargas y `X-Correlation-Id`.
7. Mantén Netlify desplegando y disponible como respaldo hasta completar el periodo de observación y
   el cambio de dominio descritos en `docs/plan-finalizacion.md`.

La configuración oficial de Pages para Vite usa `npm run build` y `dist`; `_routes.json` debe quedar
en ese directorio de salida y `functions` debe permanecer en la raíz del proyecto Pages.
