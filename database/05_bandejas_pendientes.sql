-- Agrega una validación financiera y una notificación accionable para administración.
-- Ejecutable más de una vez sin duplicar registros.

begin;

insert into pagos
  (id_pago,id_cotizacion,validado_por,tipo,metodo,monto,moneda,numero_operacion,
   comprobante_url,comprobante_public_id,comprobante_tipo_mime,
   comprobante_tamano_bytes,comprobante_categoria,comprobante_resource_type,
   estado,motivo_rechazo,pagado_en,validado_en)
values
  ('42000000-0000-0000-0000-000000000021',
   '40000000-0000-0000-0000-000000000019',null,'SALDO','TRANSFERENCIA',11682.00,'PEN',
   'OP-2026-0021','https://res.cloudinary.com/demo/image/upload/sample.jpg',
   'atelier/demo/comprobantes/pago-0021','image/jpeg',188400,'COMPROBANTE_PAGO','image',
   'PENDIENTE',null,now(),null)
on conflict (id_pago) do nothing;

insert into notificaciones
  (id_notificacion,id_usuario,id_proyecto,titulo,mensaje,tipo,leida,creada_en,leida_en)
values
  ('90000000-0000-0000-0000-000000000007',
   '00000000-0000-0000-0000-000000000001',
   '30000000-0000-0000-0000-000000000019',
   U&'Pago pendiente de validaci\00f3n',
   U&'El comprobante del saldo del Centro Creativo Montes est\00e1 listo para revisi\00f3n.',
   'ACCION',false,now(),null)
on conflict (id_notificacion) do nothing;

commit;

