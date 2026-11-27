# Transición a cuentas reales

Actualizado: 27 de noviembre de 2026.

## Estado de la aplicación

- Los roles son `ADMINISTRADOR`, `ENCARGADO`, `ESPECIALISTA` y `CLIENTE`. No existe un rol `DESARROLLADOR`; el acceso a GitHub, Cloudflare, Render y Supabase se concede en cada servicio.
- Las cuentas `@atelier.demo` provienen de la semilla académica o del perfil local `dev`. Antes de retirarlas, comprobar cuáles existen en la base desplegada.
- V10 incorpora verificación por enlace para cuentas nuevas. La función está desactivada por defecto hasta configurar un remitente. Las cuentas existentes mantienen su acceso y no se marcan como verificadas sin prueba de control del correo.
- Al desactivar una cuenta se impiden nuevos inicios de sesión y renovaciones. Un access token ya emitido puede durar hasta su vencimiento configurado (15 minutos por defecto).

## Configurar el envío en Render

1. Elegir un servicio SMTP transaccional con remitente autorizado. El Gmail personal de una persona puede ser destinatario sin convertirse en remitente de la plataforma.
2. Guardar como variables privadas de Render: `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM` y `PUBLIC_APP_URL` (origen HTTPS de Cloudflare Pages, sin ruta). No guardar secretos en Git ni conversaciones.
3. Establecer `EMAIL_VERIFICATION_ENABLED=true` y desplegar. El backend rechaza el arranque si falta `MAIL_HOST`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM` o `PUBLIC_APP_URL`, o si la URL pública no usa HTTPS fuera de localhost.
4. Crear una cuenta de prueba nueva y comprobar que recibe el mensaje, que el enlace abre `/verificar-correo`, que no se inicia sesión antes de pulsar **Confirmar mi correo** y que después sí se puede iniciar sesión. El token vence a los 60 minutos y solo funciona una vez. El reenvío espera al menos 60 segundos entre mensajes por cuenta.

El botón de confirmación evita consumir enlaces automáticamente cuando un filtro de correo visita la URL. La API guarda el hash del token, no su valor original. El envío y la base de datos deben estar disponibles para crear cuentas mientras la verificación está activa.

## Activar la cuenta propietaria y retirar las cuentas demo

1. Consultar en `Usuarios` si el correo de la persona propietaria ya existe. Si existe como cliente, detener el alta: correo y rol no se editan desde esa pantalla y se necesita una migración controlada de sus vínculos.
2. Con una sesión administrativa existente, crear la cuenta propietaria desde `Usuarios > Nuevo usuario` con rol `ADMINISTRADOR`, nombres y apellidos reales y contraseña única que cumpla la política. La contraseña se introduce en la interfaz y no se comparte en Git o mensajes.
3. Abrir el enlace recibido en el buzón personal y confirmar el correo. En una ventana privada, iniciar sesión con la cuenta nueva y comprobar `Mi perfil`, `Usuarios`, `Pagos` y `Auditoría`.
4. Desde esa cuenta, desactivar las cuentas administrativas `@atelier.demo` y luego las demás cuentas ficticias que no deban acceder. Conservar filas e historial vinculados a proyectos, pagos y auditoría; su eliminación física requiere una migración de datos.
5. Esperar al menos la vida máxima de los access tokens previos y probar que las cuentas desactivadas no pueden iniciar sesión ni renovar. Revisar registros de acceso de Render.

La verificación del correo acredita control del buzón en ese momento. No equivale a inicio de sesión con Google ni sustituye una segunda capa de seguridad para administradores.
