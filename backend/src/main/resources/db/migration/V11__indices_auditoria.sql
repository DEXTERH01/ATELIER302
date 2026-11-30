create index if not exists idx_auditoria_fecha
    on auditoria(creado_en desc, id_auditoria desc);

create index if not exists idx_auditoria_accion_fecha
    on auditoria(accion, creado_en desc);

create index if not exists idx_auditoria_recurso_fecha
    on auditoria(tabla_afectada, creado_en desc);
