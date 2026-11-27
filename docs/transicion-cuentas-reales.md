# Transición a cuentas reales

Actualizado: 27 de noviembre de 2026.

## Estado comprobado en el código

- Los roles de la aplicación son `ADMINISTRADOR`, `ENCARGADO`, `ESPECIALISTA` y `CLIENTE`. Representan permisos reales, no cuentas de prueba. No existe un rol `DESARROLLADOR`.
- `Usuarios > Nuevo usuario` permite a un administrador crear otro administrador, encargado o especialista. El registro público crea únicamente clientes.
- Los correos `@atelier.demo` proceden de la semilla académica o del perfil local `dev`. La semilla de Supabase contiene una contraseña conocida y publicada en el README. Su presencia en la base desplegada debe comprobarse antes de retirar el acceso.
- La cuenta puede desactivarse desde `Usuarios`. La desactivación impide nuevos inicios de sesión y renovaciones de refresh token. Un access token emitido antes de desactivar la cuenta conserva validez hasta su vencimiento configurado (15 minutos por defecto).
- El backend solo comprueba formato y unicidad del correo. Ni Gmail ni otro proveedor confirman automáticamente la propiedad del buzón en el flujo actual.

## Activar la cuenta propietaria

1. Consultar en `Usuarios` si la dirección de la persona propietaria ya existe. Si existe como cliente, detener el alta: el correo y el rol no se editan desde esa pantalla; se necesita una migración controlada que preserve los vínculos del usuario.
2. Con una sesión administrativa existente, abrir `Usuarios > Nuevo usuario`. Elegir `ADMINISTRADOR` e introducir el correo, nombres y apellidos de la persona propietaria. Crear una contraseña nueva y única de al menos 12 caracteres que cumpla la política de la aplicación. No introducirla en Git, tickets o conversaciones.
3. Abrir una ventana privada e iniciar sesión con la cuenta nueva. Comprobar `Mi perfil`, `Usuarios`, `Pagos` y `Auditoría`, además de una operación administrativa real. Confirmar en `Usuarios` que la cuenta nueva figura activa.
4. Desactivar desde la cuenta nueva las cuentas administrativas `@atelier.demo`. Desactivar también encargados, especialistas y clientes ficticios que no deban acceder. Conservar sus filas e historial mientras tengan referencias a proyectos, pagos o auditoría; eliminarlas físicamente requiere un plan de migración de datos.
5. Esperar al menos la duración máxima de los access tokens ya emitidos y probar que las cuentas desactivadas no pueden iniciar sesión ni renovar sesión. Revisar los registros de acceso de Render. Retirar o aislar la semilla académica de cualquier entorno productivo futuro.

La cuenta propietaria debe usar `ADMINISTRADOR`. El acceso de desarrollo a GitHub, Cloudflare, Render y Supabase se gestiona en esos servicios y no necesita un rol de aplicación adicional.

## Verificación del correo pendiente de implementar

Para que la plataforma demuestre que alguien controla una dirección Gmail u otra dirección real:

1. Configurar un servicio de envío transaccional y guardar sus credenciales solo en variables privadas de Render. El buzón personal puede ser destinatario; no necesita convertirse en el remitente de la aplicación.
2. Añadir `correo_verificado_en` y un token aleatorio de un solo uso, con hash almacenado, vencimiento y consumo atómico. Enviar un enlace al buzón nuevo y activar la cuenta solo tras abrirlo.
3. Permitir reenvío con límites de frecuencia, respuestas que no revelen si el correo existe y pruebas de token inválido, caducado y reutilizado. Aplicar el flujo también a los usuarios creados por un administrador y a los clientes registrados públicamente.
4. Definir una transición para cuentas existentes. Verificar la cuenta propietaria antes de exigir la nueva regla a todos los usuarios, para evitar perder el acceso administrativo.

La dirección de correo identifica la cuenta; recibir un enlace de verificación acredita control del buzón en ese momento. No equivale a inicio de sesión con Google ni sustituye una segunda capa de seguridad para administradores.
