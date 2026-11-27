# Asistente inteligente Lía con Groq

Lía es el asistente de ayuda contextual de ATELIER. La interfaz ofrece respuestas rápidas sin
consumir servicios externos y utiliza Groq únicamente para preguntas libres de usuarios
autenticados.

## Arquitectura

1. El frontend muestra el asistente en páginas públicas y privadas.
2. Las respuestas frecuentes se resuelven localmente y funcionan aunque Groq esté deshabilitado.
3. Las preguntas libres se envían a `POST /api/v1/asistente/chat` con el historial reciente y la
   ruta actual.
4. Render añade las instrucciones de seguridad, el rol autenticado y llama a Groq mediante
   `https://api.groq.com/openai/v1/chat/completions`.
5. La clave de Groq nunca se entrega a Cloudflare Pages ni al navegador.

El endpoint exige JWT, admite como máximo diez mensajes de 600 caracteres y envía solo los ocho
mensajes más recientes al modelo. No se transmite el correo ni el nombre del usuario.

## Configuración en Render

Crea una clave en GroqCloud y configura estas variables únicamente en el servicio backend de
Render:

```text
GROQ_ENABLED=true
GROQ_API_KEY=<clave-generada-en-groq>
GROQ_MODEL=llama-3.3-70b-versatile
GROQ_MAX_COMPLETION_TOKENS=350
```

No agregues `GROQ_API_KEY` al frontend, Cloudflare Pages, archivos `.env` versionados, capturas o
logs. El modelo puede cambiarse sin recompilar, pero debe ser un modelo disponible en la cuenta de
Groq.

Después de guardar las variables, ejecuta un despliegue manual de Render y confirma:

- una respuesta rápida funciona sin iniciar sesión;
- una pregunta libre sin sesión invita a iniciar sesión y no llama a Groq;
- una pregunta libre autenticada recibe respuesta;
- un exceso de cuota devuelve `429 ASSISTANT_RATE_LIMIT` con un mensaje amigable;
- si Groq está deshabilitado o inaccesible, las respuestas rápidas siguen disponibles.

## Límites funcionales

Lía orienta sobre el uso de ATELIER, pero no consulta directamente proyectos ni toma decisiones.
No debe afirmar estados, fechas o montos reales. Para esa información dirige al usuario a
Proyectos o Notificaciones. La interfaz recuerda que no se deben compartir contraseñas ni datos
sensibles y que las respuestas generadas pueden contener errores.
