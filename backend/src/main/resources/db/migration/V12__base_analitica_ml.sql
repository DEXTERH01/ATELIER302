-- Base mínima para analítica predictiva. Las migraciones de producción crean
-- la estructura, pero nunca cargan observaciones sintéticas automáticamente.

create table metricas_mensuales_analitica (
    periodo date not null,
    solicitudes integer not null check (solicitudes >= 0),
    cotizaciones_aceptadas integer not null check (cotizaciones_aceptadas >= 0),
    proyectos_cerrados integer not null check (proyectos_cerrados >= 0),
    ingresos_validados numeric(14,2) not null check (ingresos_validados >= 0),
    retraso_promedio_dias numeric(7,2) not null check (retraso_promedio_dias >= 0),
    origen varchar(25) not null default 'REAL'
        check (origen in ('REAL','SINTETICO_DEMO')),
    creado_en timestamptz not null default now(),
    primary key (periodo, origen),
    check (periodo = date_trunc('month', periodo)::date)
);

create table historial_ml_proyectos (
    id_historial uuid primary key default gen_random_uuid(),
    tipo_proyecto varchar(60) not null,
    area_terreno numeric(12,2) not null check (area_terreno > 0),
    duracion_planificada_dias integer not null check (duracion_planificada_dias > 0),
    porcentaje_tareas_vencidas numeric(5,4) not null
        check (porcentaje_tareas_vencidas between 0 and 1),
    tareas_bloqueadas integer not null check (tareas_bloqueadas >= 0),
    observaciones_abiertas integer not null check (observaciones_abiertas >= 0),
    rondas_cambio integer not null check (rondas_cambio >= 0),
    duracion_real_dias integer not null check (duracion_real_dias > 0),
    tuvo_retraso boolean not null,
    origen varchar(25) not null default 'REAL'
        check (origen in ('REAL','SINTETICO_DEMO')),
    creado_en timestamptz not null default now()
);

create index idx_metricas_analitica_origen_periodo
    on metricas_mensuales_analitica(origen, periodo);

create index idx_historial_ml_origen_tipo
    on historial_ml_proyectos(origen, tipo_proyecto);

comment on table metricas_mensuales_analitica is
    'Serie mensual agregada para tendencias y pronósticos; origen distingue datos reales de demo';
comment on table historial_ml_proyectos is
    'Observaciones cerradas y anonimizadas para entrenar o validar modelos ligeros de riesgo';
comment on column historial_ml_proyectos.tuvo_retraso is
    'Etiqueta objetivo: la duración real superó la duración planificada';
