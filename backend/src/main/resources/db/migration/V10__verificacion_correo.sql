alter table usuarios add column verificacion_requerida boolean not null default false;
alter table usuarios add column correo_verificado_en timestamptz;

create table verificaciones_correo (
  id_verificacion uuid primary key,
  id_usuario uuid not null unique references usuarios(id_usuario) on delete cascade,
  token_hash varchar(64) not null unique,
  expira_en timestamptz not null,
  enviado_en timestamptz not null
);

create index idx_verificaciones_correo_expira on verificaciones_correo(expira_en);
