# Paneles y analítica

## Qué muestra cada rol

- **Administrador:** cartera global, requerimientos pendientes, proyectos con nivel de riesgo alto, pronóstico, distribución por estado y accesos a pagos, usuarios, auditoría y reportes.
- **Encargado:** los mismos indicadores globales, con accesos operativos a proyectos, clientes, notificaciones y reportes.
- **Especialista:** proyectos asignados, estado, avance referencial por etapa y accesos a proyectos, notificaciones, manual y perfil.
- **Cliente:** sus proyectos, estado, avance referencial por etapa, siguiente acción sugerida y los mismos accesos personales.

El porcentaje de avance de cliente y especialista representa la etapa del flujo, no una medición de tareas completadas. El riesgo de retraso sí utiliza señales operativas como tareas vencidas o bloqueadas y observaciones abiertas.

## Modelos del panel gestor

`GET /api/v1/analitica/resumen` expone dos cálculos pequeños ejecutados dentro del backend Java:

1. **Regresión logística:** estima una probabilidad orientativa de retraso por proyecto y devuelve el nivel (bajo, medio o alto), factores asociados, origen y exactitud de validación cruzada.
2. **Regresión lineal:** estima solicitudes e ingresos para los siguientes tres meses. El panel dibuja la serie histórica y la proyección; R² describe el ajuste de la recta sobre el histórico y no garantiza el resultado futuro.

Ambos bloques indican su origen (`REAL` o `SINTETICO_DEMO`). Cuando la muestra no alcanza el mínimo establecido, la API devuelve `disponible=false`. Los modelos ayudan a priorizar la revisión; no sustituyen la evaluación del encargado ni deben tratarse como una calificación del personal.

## Demostración académica

1. Desplegar el backend para que Flyway aplique las migraciones hasta V12.
2. Cargar `database/02_datos_demo_supabase.sql` si la base todavía no tiene el conjunto integral de demostración.
3. Cargar `database/04_cliente_y_analitica_demo.sql`.
4. Iniciar sesión como `admin@atelier.demo` o `diego.ramirez@atelier.demo` con la contraseña documentada en el README y abrir **Resumen**.

El segundo script agrega el cliente `carolina.montes@atelier.demo`, tres proyectos y las series necesarias para la demostración. Sus 36 meses y 60 casos de entrenamiento son sintéticos y están etiquetados como `SINTETICO_DEMO`. Sirven para presentar el flujo y no representan desempeño real ni una precisión predictiva validada para producción.

Con datos reales, los casos de entrenamiento deben proceder de proyectos cerrados y anonimizados, con su duración planificada y real. Las métricas mensuales reales pueden coexistir con la serie demo porque la clave distingue el origen.
