-- ATELIER Gestión Digital - Extensión demo para analítica y ML ligero
-- Requiere Flyway V12 y database/02_datos_demo_supabase.sql.
-- Todos los registros de este archivo son ficticios y de uso académico.

begin;

select pg_advisory_xact_lock(hashtext('atelier-analitica-demo-v12'));

do $$
begin
  if to_regclass('public.flyway_schema_history') is null
     or not exists (
       select 1 from flyway_schema_history where version = '12' and success
     ) then
    raise exception 'La base debe tener aplicada la migración Flyway V12';
  end if;
  if not exists (select 1 from usuarios where correo = 'admin@atelier.demo') then
    raise exception 'Primero debe ejecutarse database/02_datos_demo_supabase.sql';
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- Sexto cliente y tres casos operativos completos
-- Contraseña: AtelierDemo2026! (hash BCrypt de la demo académica)
-- ---------------------------------------------------------------------------

insert into usuarios
  (id_usuario,id_rol,correo,clave_hash,nombres,apellidos,telefono,activo,ultimo_acceso)
values
  ('00000000-0000-0000-0000-000000000106',4,'carolina.montes@atelier.demo',
   '$2a$12$UM4QVbdy/2PQjHLkw7/d0usjb/4dItbQQkyltECIW.QUeNg4Vge1q',
   'Carolina','Montes Aguirre','900000106',true,null)
on conflict (id_usuario) do update set
  id_rol=excluded.id_rol,correo=excluded.correo,clave_hash=excluded.clave_hash,
  nombres=excluded.nombres,apellidos=excluded.apellidos,telefono=excluded.telefono,activo=true;

insert into clientes
  (id_cliente,id_usuario,tipo_persona,tipo_documento,numero_documento,razon_social,direccion,distrito)
values
  ('10000000-0000-0000-0000-000000000006','00000000-0000-0000-0000-000000000106',
   'JURIDICA','RUC','20900000003','Desarrollos Montes Demo S.A.C.',
   'Av. Caminos del Inca 1450','Santiago de Surco')
on conflict (id_cliente) do update set
  id_usuario=excluded.id_usuario,tipo_persona=excluded.tipo_persona,
  tipo_documento=excluded.tipo_documento,numero_documento=excluded.numero_documento,
  razon_social=excluded.razon_social,direccion=excluded.direccion,distrito=excluded.distrito;

insert into proyectos
  (id_proyecto,codigo,id_cliente,id_encargado,nombre,descripcion,tipo_proyecto,
   ubicacion,area_terreno,estado,requiere_tramite_publico,fecha_solicitud,
   fecha_inicio,fecha_fin_estimada,fecha_cierre)
values
  ('30000000-0000-0000-0000-000000000018','PROY-2026-0018',
   '10000000-0000-0000-0000-000000000006','20000000-0000-0000-0000-000000000002',
   'Showroom Montes','Diseño interior y supervisión de showroom corporativo','COMERCIAL',
   'Santiago de Surco, Lima',180.00,'CERRADO',false,'2026-01-08','2026-01-25','2026-05-30','2026-05-27'),
  ('30000000-0000-0000-0000-000000000019','PROY-2026-0019',
   '10000000-0000-0000-0000-000000000006','20000000-0000-0000-0000-000000000003',
   'Centro Creativo Montes','Centro colaborativo con talleres, oficinas y auditorio','OFICINAS',
   'San Isidro, Lima',540.00,'EN_DISENO',true,'2026-06-06','2026-07-01','2027-02-28',null),
  ('30000000-0000-0000-0000-000000000020','PROY-2026-0020',
   '10000000-0000-0000-0000-000000000006','20000000-0000-0000-0000-000000000002',
   'Remodelación Sede Montes','Redistribución de recepción y salas de reuniones','REMODELACION',
   'Miraflores, Lima',260.00,'COTIZACION_ENVIADA',false,'2026-11-12',null,'2027-04-15',null)
on conflict (id_proyecto) do nothing;

insert into correlativos_proyecto (anio,ultimo_numero,actualizado_en)
values (2026,20,now())
on conflict (anio) do update set
  ultimo_numero=greatest(correlativos_proyecto.ultimo_numero,excluded.ultimo_numero),
  actualizado_en=now();

insert into requerimientos
  (id_requerimiento,id_proyecto,categoria,descripcion,prioridad,obligatorio,completado)
values
  ('31000000-0000-0000-0000-000000000018','30000000-0000-0000-0000-000000000018',
   'IMAGEN','Aplicar la identidad corporativa en exhibición y atención','MEDIA',true,true),
  ('31000000-0000-0000-0000-000000000019','30000000-0000-0000-0000-000000000019',
   'PROGRAMA','Talleres flexibles, auditorio para 120 personas y oficinas','ALTA',true,true),
  ('31000000-0000-0000-0000-000000000020','30000000-0000-0000-0000-000000000020',
   'OPERACION','Mantener la sede operativa durante la remodelación','ALTA',true,true)
on conflict (id_requerimiento) do nothing;

insert into cotizaciones
  (id_cotizacion,id_proyecto,creada_por,numero,version,tipo,subtotal,impuesto,
   porcentaje_adelanto,estado,emitida_en,vence_en,respondida_en,observacion)
values
  ('40000000-0000-0000-0000-000000000018','30000000-0000-0000-0000-000000000018',
   '20000000-0000-0000-0000-000000000002','COT-2026-0018',1,'INICIAL',8400.00,1512.00,50,
   'ACEPTADA','2026-01-10 09:00:00-05','2026-01-20 23:59:59-05','2026-01-11 16:20:00-05',
   'Diseño interior y supervisión'),
  ('40000000-0000-0000-0000-000000000019','30000000-0000-0000-0000-000000000019',
   '20000000-0000-0000-0000-000000000003','COT-2026-0019',1,'INICIAL',19800.00,3564.00,50,
   'ACEPTADA','2026-06-09 10:00:00-05','2026-06-19 23:59:59-05','2026-06-10 12:30:00-05',
   'Arquitectura, especialidades y expediente'),
  ('40000000-0000-0000-0000-000000000020','30000000-0000-0000-0000-000000000020',
   '20000000-0000-0000-0000-000000000002','COT-2026-0020',1,'INICIAL',11200.00,2016.00,50,
   'ENVIADA','2026-11-15 11:00:00-05','2026-12-05 23:59:59-05',null,
   'Remodelación por etapas para continuidad operativa')
on conflict (id_cotizacion) do nothing;

insert into detalle_cotizacion
  (id_detalle,id_cotizacion,concepto,descripcion,cantidad,precio_unitario)
values
  ('41000000-0000-0000-0000-000000000018','40000000-0000-0000-0000-000000000018',
   'Diseño de showroom','Diseño interior, detalles y supervisión',1,8400.00),
  ('41000000-0000-0000-0000-000000000019','40000000-0000-0000-0000-000000000019',
   'Centro creativo','Arquitectura y coordinación de especialidades',1,19800.00),
  ('41000000-0000-0000-0000-000000000020','40000000-0000-0000-0000-000000000020',
   'Remodelación corporativa','Diseño y expediente por etapas',1,11200.00)
on conflict (id_detalle) do nothing;

insert into pagos
  (id_pago,id_cotizacion,validado_por,tipo,metodo,monto,moneda,numero_operacion,
   comprobante_url,comprobante_public_id,comprobante_tipo_mime,
   comprobante_tamano_bytes,comprobante_categoria,comprobante_resource_type,
   estado,motivo_rechazo,pagado_en,validado_en)
values
  ('42000000-0000-0000-0000-000000000018','40000000-0000-0000-0000-000000000018',
   '20000000-0000-0000-0000-000000000001','ADELANTO','TRANSFERENCIA',4956.00,'PEN','OP-DEMO-2026-0018',
   'https://res.cloudinary.com/demo/image/upload/sample.jpg','atelier/demo/comprobantes/pago-0018',
   'image/jpeg',188400,'COMPROBANTE_PAGO','image','VALIDADO',null,
   '2026-01-12 09:30:00-05','2026-01-12 11:00:00-05'),
  ('42000000-0000-0000-0000-000000000019','40000000-0000-0000-0000-000000000019',
   '20000000-0000-0000-0000-000000000001','ADELANTO','TRANSFERENCIA',11682.00,'PEN','OP-DEMO-2026-0019',
   'https://res.cloudinary.com/demo/image/upload/sample.jpg','atelier/demo/comprobantes/pago-0019',
   'image/jpeg',195700,'COMPROBANTE_PAGO','image','VALIDADO',null,
   '2026-06-11 10:15:00-05','2026-06-11 12:00:00-05'),
  ('42000000-0000-0000-0000-000000000020','40000000-0000-0000-0000-000000000018',
   '20000000-0000-0000-0000-000000000001','SALDO','TRANSFERENCIA',4956.00,'PEN','OP-DEMO-2026-0020',
   'https://res.cloudinary.com/demo/image/upload/sample.jpg','atelier/demo/comprobantes/pago-0020',
   'image/jpeg',190150,'COMPROBANTE_PAGO','image','VALIDADO',null,
   '2026-05-26 09:45:00-05','2026-05-26 11:10:00-05')
on conflict (id_pago) do nothing;

insert into expedientes (id_expediente,id_proyecto,codigo,estado,creado_en,cerrado_en)
values
  ('50000000-0000-0000-0000-000000000018','30000000-0000-0000-0000-000000000018',
   'EXP-2026-0018','ARCHIVADO','2026-01-12 11:00:00-05','2026-05-27 17:00:00-05'),
  ('50000000-0000-0000-0000-000000000019','30000000-0000-0000-0000-000000000019',
   'EXP-2026-0019','EN_REVISION','2026-06-11 12:00:00-05',null)
on conflict (id_expediente) do nothing;

insert into asignaciones
  (id_asignacion,id_proyecto,id_empleado,id_especialidad,rol_proyecto,fecha_asignacion,fecha_fin,estado)
values
  ('60000000-0000-0000-0000-000000000018','30000000-0000-0000-0000-000000000018',
   '20000000-0000-0000-0000-000000000004',1,'Diseño interior','2026-01-25','2026-05-25','FINALIZADA'),
  ('60000000-0000-0000-0000-000000000019','30000000-0000-0000-0000-000000000019',
   '20000000-0000-0000-0000-000000000004',1,'Arquitecta líder','2026-07-01',null,'ACTIVA'),
  ('60000000-0000-0000-0000-000000000020','30000000-0000-0000-0000-000000000019',
   '20000000-0000-0000-0000-000000000005',2,'Responsable estructural','2026-07-01',null,'ACTIVA')
on conflict (id_asignacion) do nothing;

insert into tareas
  (id_tarea,id_asignacion,titulo,descripcion,prioridad,estado,fecha_inicio,fecha_limite,completada_en)
values
  ('61000000-0000-0000-0000-000000000018','60000000-0000-0000-0000-000000000018',
   'Cerrar supervisión del showroom','Validar acabados y dossier final','MEDIA','COMPLETADA',
   '2026-05-05','2026-05-25','2026-05-24 16:00:00-05'),
  ('61000000-0000-0000-0000-000000000019','60000000-0000-0000-0000-000000000019',
   'Desarrollar anteproyecto','Plantas, cortes, fachadas y esquema funcional','ALTA','COMPLETADA',
   '2026-07-05','2026-08-15','2026-08-14 18:00:00-05'),
  ('61000000-0000-0000-0000-000000000020','60000000-0000-0000-0000-000000000019',
   'Compatibilizar auditorio','Coordinar arquitectura, evacuación y acústica','CRITICA','BLOQUEADA',
   '2026-10-01','2026-11-20',null),
  ('61000000-0000-0000-0000-000000000021','60000000-0000-0000-0000-000000000020',
   'Definir sistema estructural','Evaluar luces del auditorio y juntas','ALTA','EN_PROCESO',
   '2026-10-10','2026-12-12',null)
on conflict (id_tarea) do nothing;

insert into historial_estados
  (id_proyecto,cambiado_por,estado_anterior,estado_nuevo,comentario,cambiado_en)
select * from (values
  ('30000000-0000-0000-0000-000000000018'::uuid,'00000000-0000-0000-0000-000000000002'::uuid,
   'APROBADO','CERRADO','Entrega final aceptada por el cliente','2026-05-27 17:00:00-05'::timestamptz),
  ('30000000-0000-0000-0000-000000000019'::uuid,'00000000-0000-0000-0000-000000000003'::uuid,
   'EN_ESTUDIOS','EN_DISENO','Estudios base revisados','2026-09-22 10:00:00-05'::timestamptz),
  ('30000000-0000-0000-0000-000000000020'::uuid,'00000000-0000-0000-0000-000000000002'::uuid,
   'EN_COTIZACION','COTIZACION_ENVIADA','Cotización enviada para revisión','2026-11-15 11:00:00-05'::timestamptz)
) as nuevos(id_proyecto,cambiado_por,estado_anterior,estado_nuevo,comentario,cambiado_en)
where not exists (
  select 1 from historial_estados h
  where h.id_proyecto=nuevos.id_proyecto and h.estado_nuevo=nuevos.estado_nuevo
    and h.cambiado_en=nuevos.cambiado_en
);

-- ---------------------------------------------------------------------------
-- Serie histórica agregada: 36 meses sintéticos, separada de la operación.
-- Puede convivir con meses consolidados de origen REAL gracias a la clave compuesta.
-- ---------------------------------------------------------------------------

with meses as (
  select periodo::date,
         (row_number() over (order by periodo) - 1)::integer as n
  from generate_series(date '2023-11-01', date '2026-10-01', interval '1 month') periodo
), datos as (
  select periodo,
         7 + (n % 5) + case when extract(month from periodo) in (1,3,8) then 2 else 0 end as solicitudes,
         4 + (n % 4) as cotizaciones_aceptadas,
         2 + (n % 3) as proyectos_cerrados,
         (24500 + n * 920 + (n % 4) * 3100
           + case when extract(month from periodo) in (6,7,12) then 4800 else 0 end)::numeric(14,2)
           as ingresos_validados,
         (4.5 + (n % 6) * 1.15 + case when n % 10 = 0 then 2.4 else 0 end)::numeric(7,2)
           as retraso_promedio_dias
  from meses
)
insert into metricas_mensuales_analitica
  (periodo,solicitudes,cotizaciones_aceptadas,proyectos_cerrados,
   ingresos_validados,retraso_promedio_dias,origen)
select periodo,solicitudes,least(solicitudes,cotizaciones_aceptadas),proyectos_cerrados,
       ingresos_validados,retraso_promedio_dias,'SINTETICO_DEMO'
from datos
on conflict (periodo,origen) do nothing;

-- ---------------------------------------------------------------------------
-- Casos anonimizados para el futuro clasificador de riesgo (60 observaciones).
-- Las etiquetas son deterministas para que la carga sea repetible y auditable.
-- ---------------------------------------------------------------------------

with base as (
  select n,
         (array['VIVIENDA','REMODELACION','COMERCIAL','OFICINAS','MULTIFAMILIAR','USO_MIXTO'])
           [1 + ((n - 1) % 6)] as tipo_proyecto,
         (85 + ((n * 47) % 920))::numeric(12,2) as area_terreno,
         (55 + ((n * 19) % 210))::integer as duracion_planificada_dias,
         (((n * 7) % 12)::numeric / 20)::numeric(5,4) as porcentaje_tareas_vencidas,
         case when n % 11 = 0 then 2 when n % 4 = 0 then 1 else 0 end as tareas_bloqueadas,
         ((n * 3) % 4)::integer as observaciones_abiertas,
         ((n * 7) % 5)::integer as rondas_cambio
  from generate_series(1,60) n
), etiquetados as (
  select *,
         (1.5 * porcentaje_tareas_vencidas
          + 0.30 * tareas_bloqueadas
          + 0.10 * observaciones_abiertas
          + 0.05 * rondas_cambio
          + case when area_terreno > 650 and duracion_planificada_dias < 150
              then 0.15 else 0 end >= 0.80) as tuvo_retraso
  from base
)
insert into historial_ml_proyectos
  (id_historial,tipo_proyecto,area_terreno,duracion_planificada_dias,
   porcentaje_tareas_vencidas,tareas_bloqueadas,observaciones_abiertas,rondas_cambio,
   duracion_real_dias,tuvo_retraso,origen)
select md5('atelier-ml-demo-' || n::text)::uuid,tipo_proyecto,area_terreno,
       duracion_planificada_dias,porcentaje_tareas_vencidas,tareas_bloqueadas,
       observaciones_abiertas,rondas_cambio,
       greatest(1,duracion_planificada_dias
         + case when tuvo_retraso then 8 + ((n * 13) % 48) else -((n * 3) % 8) end),
       tuvo_retraso,'SINTETICO_DEMO'
from etiquetados
on conflict (id_historial) do nothing;

commit;

-- Verificación esperada después de la carga:
-- select count(*) from metricas_mensuales_analitica where origen='SINTETICO_DEMO'; -- 36
-- select count(*) from historial_ml_proyectos where origen='SINTETICO_DEMO';       -- 60
