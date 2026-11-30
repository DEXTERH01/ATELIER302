import {
  BookOpenCheck,
  CheckCircle2,
  CircleAlert,
  Clock3,
  ExternalLink,
  FileDown,
  KeyRound,
  Map,
  ShieldCheck,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../../../components/layout/PageHeader';
import type { Rol } from '../../../types/auth';
import { useAuth } from '../../auth/AuthContext';

type ManualStep = {
  title: string;
  location: string;
  action: string;
  expected: string;
  utility: string;
  link?: { label: string; to: string };
};

type RoleManual = {
  label: string;
  title: string;
  summary: string;
  duration: string;
  demoEmail: string;
  can: string[];
  cannot: string[];
  steps: ManualStep[];
  checklist: string[];
};

const commonPassword = 'AtelierDemo2026!';

const manuals: Record<Rol, RoleManual> = {
  CLIENTE: {
    label: 'Cliente',
    title: 'Manual del cliente',
    summary: 'Inicia una solicitud, revisa la propuesta económica, registra pagos y participa en las decisiones de diseño de tu propio proyecto.',
    duration: '8 minutos',
    demoEmail: 'elena.rojas@atelier.demo',
    can: [
      'Crear y completar sus propios proyectos.',
      'Aceptar o rechazar cotizaciones vigentes.',
      'Registrar comprobantes de adelanto, saldo o adicionales.',
      'Revisar propuestas, dar conformidad o registrar observaciones.',
      'Consultar documentos autorizados, trámites, historial y notificaciones.',
    ],
    cannot: [
      'Consultar proyectos de otros clientes.',
      'Validar pagos o cambiar estados administrativos.',
      'Asignar especialistas, crear tareas o modificar trámites.',
      'Ver documentos que el equipo no haya autorizado.',
    ],
    steps: [
      {
        title: 'Revisar el panel personal',
        location: 'Resumen',
        action: 'Comprueba cuántos proyectos y requerimientos pendientes tienes. La información se limita a tu perfil.',
        expected: 'El panel muestra únicamente los proyectos que te pertenecen.',
        utility: 'Permite identificar rápidamente qué necesita tu atención.',
        link: { label: 'Abrir resumen', to: '/dashboard' },
      },
      {
        title: 'Registrar una solicitud',
        location: 'Proyectos > Nuevo proyecto',
        action: 'Indica nombre, tipo, ubicación, área, descripción y si requiere trámite público. Pulsa Registrar proyecto.',
        expected: 'Se genera un código PROY-AAAA-NNNN y el estado Solicitud registrada.',
        utility: 'La necesidad del cliente se convierte en un expediente rastreable.',
        link: { label: 'Ir a proyectos', to: '/proyectos' },
      },
      {
        title: 'Completar requerimientos',
        location: 'Proyecto > Requerimientos',
        action: 'Agrega las necesidades del proyecto y marca como completadas las que ya estén definidas.',
        expected: 'Los requerimientos quedan visibles para el encargado antes de cotizar.',
        utility: 'Evita iniciar el diseño con información incompleta.',
      },
      {
        title: 'Responder una cotización',
        location: 'Proyecto > Comercial',
        action: 'Revisa partidas, impuesto, total, adelanto y vigencia. Pulsa Aceptar o registra el motivo del rechazo.',
        expected: 'La decisión queda asociada a la versión exacta de la cotización.',
        utility: 'Formaliza el acuerdo económico dentro del proyecto.',
      },
      {
        title: 'Registrar un pago',
        location: 'Proyecto > Comercial > Comprobantes',
        action: 'Selecciona tipo y método, ingresa el monto y adjunta un PDF, JPG o PNG real.',
        expected: 'El comprobante queda pendiente de validación administrativa.',
        utility: 'El pago no se pierde entre correos o mensajes y conserva su evidencia.',
      },
      {
        title: 'Revisar una propuesta',
        location: 'Proyecto > Propuestas',
        action: 'Abre el archivo enviado. Da conformidad o describe con precisión las correcciones solicitadas.',
        expected: 'La respuesta crea una ronda de revisión y actualiza el estado del proyecto.',
        utility: 'Cada observación queda vinculada a la versión que fue revisada.',
      },
      {
        title: 'Consultar expediente y trámite',
        location: 'Proyecto > Expediente y Trámites',
        action: 'Abre los documentos autorizados y revisa el avance, observaciones oficiales y resolución.',
        expected: 'Solo aparecen archivos expresamente visibles para el cliente.',
        utility: 'Ofrece transparencia sin exponer documentación interna.',
      },
      {
        title: 'Revisar avisos e historial',
        location: 'Notificaciones y Proyecto > Historial',
        action: 'Lee los avisos pendientes y confirma quién realizó cada cambio de estado.',
        expected: 'El contador disminuye y el historial conserva fecha, responsable y comentario.',
        utility: 'Permite entender el avance sin solicitar reportes informales.',
        link: { label: 'Ver notificaciones', to: '/notificaciones' },
      },
    ],
    checklist: [
      'La solicitud tiene ubicación, descripción y requerimientos claros.',
      'La cotización revisada corresponde a la última versión.',
      'El monto del comprobante coincide con el adelanto o saldo requerido.',
      'Las observaciones describen cambios concretos.',
      'Los documentos necesarios pueden abrirse desde el expediente.',
    ],
  },
  ENCARGADO: {
    label: 'Encargado',
    title: 'Manual del encargado',
    summary: 'Coordina el proyecto desde la revisión de requerimientos hasta la cotización, ejecución técnica, expediente, trámite y cierre.',
    duration: '12 minutos',
    demoEmail: 'diego.ramirez@atelier.demo',
    can: [
      'Gestionar proyectos, requerimientos y transiciones permitidas.',
      'Crear, versionar y enviar cotizaciones.',
      'Asignar especialistas, tareas y estudios técnicos.',
      'Crear y enviar propuestas de diseño.',
      'Completar expedientes, gestionar trámites y descargar reportes.',
    ],
    cannot: [
      'Validar o rechazar pagos.',
      'Administrar usuarios, empleados o el catálogo de especialidades.',
      'Consultar la auditoría administrativa.',
      'Saltar estados protegidos por pagos, estudios, propuestas o resoluciones.',
    ],
    steps: [
      {
        title: 'Revisar la solicitud',
        location: 'Proyectos > Requerimientos',
        action: 'Confirma que los requerimientos obligatorios estén completos. Usa Datos incompletos cuando falte información.',
        expected: 'El proyecto solo avanza a En cotización cuando el alcance está definido.',
        utility: 'Reduce retrabajo y cotizaciones basadas en supuestos.',
        link: { label: 'Abrir proyectos', to: '/proyectos' },
      },
      {
        title: 'Preparar y enviar la cotización',
        location: 'Proyecto > Comercial',
        action: 'Registra partidas, impuesto, adelanto y observaciones. Guarda el borrador, revísalo y pulsa Enviar al cliente.',
        expected: 'La cotización recibe número, versión y vigencia de diez días.',
        utility: 'Conserva una oferta económica calculada y versionada.',
      },
      {
        title: 'Confirmar la activación',
        location: 'Proyecto > Comercial e Historial',
        action: 'Después de la validación administrativa del adelanto, confirma que el proyecto esté Activo y que exista un expediente.',
        expected: 'El expediente se crea una sola vez cuando se alcanza el adelanto validado.',
        utility: 'Impide iniciar trabajo técnico sin respaldo comercial.',
      },
      {
        title: 'Asignar el equipo y las tareas',
        location: 'Proyecto > Equipo y tareas',
        action: 'Selecciona empleado y especialidad, define el rol del proyecto y crea tareas con prioridad y fechas.',
        expected: 'El especialista recibe acceso al proyecto y a sus propias actividades.',
        utility: 'Hace visibles las responsabilidades y los vencimientos.',
      },
      {
        title: 'Planificar y validar estudios',
        location: 'Proyecto > Estudios',
        action: 'Registra estudios requeridos. Para completar uno, exige resultado, fecha y documento técnico relacionado.',
        expected: 'El último estudio obligatorio completado habilita la etapa de diseño.',
        utility: 'Evita aprobar estudios sin evidencia.',
      },
      {
        title: 'Gestionar propuestas',
        location: 'Proyecto > Propuestas',
        action: 'Crea una versión, revisa el borrador y envíalo. Atiende las observaciones antes de crear la siguiente versión.',
        expected: 'El proyecto alterna entre Diseño y Revisión del cliente hasta obtener conformidad.',
        utility: 'Ordena versiones, decisiones y rondas de corrección.',
      },
      {
        title: 'Controlar cambios adicionales',
        location: 'Proyecto > Propuestas > Observaciones',
        action: 'Desde la tercera ronda, marca el trabajo adicional y genera la cotización vinculada cuando corresponda.',
        expected: 'No puede atenderse la ronda ni crearse otra versión hasta completar el pago adicional requerido.',
        utility: 'Protege el alcance acordado y documenta cambios comerciales.',
      },
      {
        title: 'Completar el expediente',
        location: 'Proyecto > Expediente y Trámites',
        action: 'Carga al menos un documento de expediente, define su visibilidad y pulsa Marcar completo.',
        expected: 'La plataforma exige una propuesta final conforme y un documento vigente.',
        utility: 'Evita presentar expedientes incompletos.',
      },
      {
        title: 'Gestionar el trámite público',
        location: 'Proyecto > Trámites',
        action: 'Registra entidad, responsable y número externo. Presenta el trámite, controla observaciones y adjunta la resolución.',
        expected: 'El proyecto refleja revisión, observaciones, subsanación y resultado final.',
        utility: 'Mantiene trazabilidad entre el expediente interno y la entidad pública.',
      },
      {
        title: 'Cerrar y reportar',
        location: 'Proyecto > Historial y Reportes',
        action: 'Después de Aprobado o No viable, cambia a Cerrado. Revisa el historial y descarga los reportes necesarios.',
        expected: 'El proyecto y el expediente quedan cerrados con evidencia completa.',
        utility: 'Entrega un cierre verificable para gestión y presentación.',
        link: { label: 'Abrir reportes', to: '/reportes' },
      },
    ],
    checklist: [
      'Los requerimientos obligatorios están completos antes de cotizar.',
      'La cotización enviada contiene partidas e importes revisados.',
      'Cada especialista tiene una asignación activa y tareas claras.',
      'Los estudios completados poseen documento, fecha y resultado.',
      'La propuesta final tiene conformidad del cliente.',
      'El expediente y el trámite conservan documentos vigentes.',
      'El cierre aparece en el historial del proyecto.',
    ],
  },
  ESPECIALISTA: {
    label: 'Especialista',
    title: 'Manual del especialista',
    summary: 'Ejecuta el trabajo técnico de los proyectos asignados, actualiza tareas y estudios, y entrega documentos o propuestas dentro de su alcance.',
    duration: '6 minutos',
    demoEmail: 'lucia.torres@atelier.demo',
    can: [
      'Ver proyectos con una asignación activa.',
      'Actualizar el estado de sus propias tareas.',
      'Registrar avances y resultados de estudios asignados.',
      'Cargar entregables técnicos y propuestas en proyectos autorizados.',
      'Consultar notificaciones e historial visible.',
    ],
    cannot: [
      'Cambiar títulos, fechas o prioridades definidas por el gestor.',
      'Modificar asignaciones o actividades de otros especialistas.',
      'Enviar borradores al cliente o aprobar estudios.',
      'Gestionar cotizaciones, pagos, clientes o trámites.',
    ],
    steps: [
      {
        title: 'Identificar proyectos asignados',
        location: 'Proyectos',
        action: 'Revisa la lista y abre el proyecto que corresponde a tu asignación activa.',
        expected: 'Solo aparecen los proyectos en los que formas parte del equipo.',
        utility: 'Reduce exposición de información y evita trabajo sobre proyectos ajenos.',
        link: { label: 'Ver proyectos', to: '/proyectos' },
      },
      {
        title: 'Revisar el contexto',
        location: 'Detalle del proyecto',
        action: 'Consulta estado, tipo, ubicación, responsable, requerimientos e historial antes de iniciar.',
        expected: 'Comprendes el alcance y la etapa actual del proyecto.',
        utility: 'Alinea el trabajo técnico con las decisiones ya tomadas.',
      },
      {
        title: 'Actualizar una tarea',
        location: 'Proyecto > Equipo y tareas',
        action: 'Cambia tu tarea de Pendiente a En progreso y finalmente a Completada.',
        expected: 'El gestor ve el avance sin que puedas alterar la definición de la tarea.',
        utility: 'Separa la planificación del gestor de la ejecución del especialista.',
      },
      {
        title: 'Registrar avance de estudio',
        location: 'Proyecto > Estudios',
        action: 'Cambia el estudio a En proceso y registra un resultado o avance claro.',
        expected: 'El avance queda asociado a tu usuario y al estudio correspondiente.',
        utility: 'Permite supervisar el desarrollo técnico con contexto.',
      },
      {
        title: 'Cargar un entregable',
        location: 'Proyecto > Expediente',
        action: 'Selecciona Estudio técnico, relaciona el estudio correcto y adjunta un PDF, JPG o PNG.',
        expected: 'El documento queda vigente, versionado y vinculado al estudio.',
        utility: 'Evita archivos sin relación con la actividad que los produjo.',
      },
      {
        title: 'Publicar un avance de diseño',
        location: 'Proyecto > Propuestas',
        action: 'Cuando el proyecto esté En diseño, crea un anteproyecto o proyecto final con vista previa y descripción.',
        expected: 'La propuesta queda en Borrador hasta que un gestor la envíe al cliente.',
        utility: 'Permite colaborar en diseño sin controlar la comunicación formal.',
      },
      {
        title: 'Cerrar el trabajo propio',
        location: 'Equipo y tareas, Estudios y Notificaciones',
        action: 'Comprueba que las tareas estén completas, los avances guardados y los entregables disponibles.',
        expected: 'El encargado dispone de evidencia para validar el estudio o continuar el diseño.',
        utility: 'Entrega un cierre técnico verificable.',
      },
    ],
    checklist: [
      'El proyecto aparece dentro de una asignación activa.',
      'Cada tarea refleja el avance real.',
      'El estudio tiene un resultado comprensible.',
      'El entregable utiliza el formato y la categoría correctos.',
      'No quedan tareas propias pendientes sin explicación.',
    ],
  },
  ADMINISTRADOR: {
    label: 'Administrador',
    title: 'Manual del administrador',
    summary: 'Controla la configuración, las cuentas, la validación financiera, los reportes y la auditoría de toda la operación.',
    duration: '10 minutos',
    demoEmail: 'admin@atelier.demo',
    can: [
      'Gestionar usuarios, clientes, empleados y especialidades.',
      'Ver y gestionar todos los proyectos.',
      'Validar o rechazar comprobantes de pago.',
      'Descargar reportes operativos.',
      'Consultar la auditoría de operaciones y exportaciones.',
    ],
    cannot: [
      'Activar un proyecto sin alcanzar el adelanto validado.',
      'Aprobar estudios sin resultado, fecha y documento.',
      'Aprobar trámites con observaciones pendientes o sin resolución.',
      'Cambiar datos sin que la operación quede sometida a permisos y trazabilidad.',
    ],
    steps: [
      {
        title: 'Revisar el estado general',
        location: 'Resumen',
        action: 'Consulta proyectos visibles, requerimientos pendientes, clientes y distribución por estado.',
        expected: 'El panel resume toda la operación autorizada para administración.',
        utility: 'Permite priorizar incidencias y cuellos de botella.',
        link: { label: 'Abrir resumen', to: '/dashboard' },
      },
      {
        title: 'Mantener usuarios y personal',
        location: 'Usuarios, Clientes y Empleados',
        action: 'Crea o edita registros siguiendo el rol correcto. Desactiva cuentas que no deban iniciar sesión.',
        expected: 'Las cuentas y perfiles quedan vinculados sin alterar el historial existente.',
        utility: 'Centraliza identidades y evita accesos informales.',
        link: { label: 'Gestionar usuarios', to: '/usuarios' },
      },
      {
        title: 'Mantener especialidades',
        location: 'Especialidades',
        action: 'Crea, actualiza o desactiva las especialidades disponibles para asignaciones técnicas.',
        expected: 'Los encargados solo pueden elegir especialidades activas.',
        utility: 'Mantiene ordenado el catálogo técnico.',
        link: { label: 'Ver especialidades', to: '/especialidades' },
      },
      {
        title: 'Validar pagos',
        location: 'Pagos',
        action: 'Abre el comprobante, contrasta proyecto, tipo y monto, y pulsa Validar o Rechazar con un motivo.',
        expected: 'Al alcanzar el adelanto requerido, el proyecto se activa y crea un expediente único.',
        utility: 'Separa el registro del cliente de la aprobación administrativa.',
        link: { label: 'Revisar pagos', to: '/pagos' },
      },
      {
        title: 'Supervisar proyectos',
        location: 'Proyectos',
        action: 'Revisa estados, responsables, documentos, estudios, propuestas y trámites. Intervén solo cuando el proceso lo requiera.',
        expected: 'La vista integral permite detectar bloqueos sin saltar reglas de negocio.',
        utility: 'Combina supervisión operativa con control de permisos.',
        link: { label: 'Abrir proyectos', to: '/proyectos' },
      },
      {
        title: 'Descargar reportes',
        location: 'Reportes',
        action: 'Genera Proyectos por estado, Pagos y validaciones, Carga técnica y Tareas por especialista.',
        expected: 'Cada Excel incluye fecha de Lima, filtros y datos de la consulta.',
        utility: 'Facilita seguimiento, exposición y análisis externo.',
        link: { label: 'Abrir reportes', to: '/reportes' },
      },
      {
        title: 'Consultar auditoría',
        location: 'Auditoría',
        action: 'Busca operaciones sensibles, cambios y exportaciones. Conserva el identificador de correlación ante incidentes.',
        expected: 'La actividad muestra actor, fecha y operación registrada.',
        utility: 'Permite investigar acciones sin depender de testimonios.',
        link: { label: 'Abrir auditoría', to: '/auditoria' },
      },
      {
        title: 'Comprobar el cierre',
        location: 'Proyecto > Historial',
        action: 'Confirma que un proyecto cerrado conserve cotización, pagos, expediente, resultado y responsables.',
        expected: 'El historial recorre el ciclo completo sin estados imposibles ni evidencias faltantes.',
        utility: 'Entrega una prueba final de integridad del proceso.',
      },
    ],
    checklist: [
      'Las cuentas activas corresponden a personas autorizadas.',
      'Los pagos pendientes fueron revisados contra su comprobante.',
      'Los proyectos activos poseen expediente.',
      'Los reportes se descargan sin errores.',
      'La auditoría registra operaciones y exportaciones sensibles.',
      'No existe ningún error 500 pendiente de investigación.',
    ],
  },
};

function PermissionList({ title, items, allowed }: { title: string; items: string[]; allowed: boolean }) {
  return (
    <article className="rounded-2xl border border-atelier-stone bg-white p-5 shadow-sm sm:p-6">
      <h2 className="flex items-center gap-2 text-lg font-semibold">
        {allowed ? <ShieldCheck className="text-emerald-700" aria-hidden="true" /> : <CircleAlert className="text-amber-700" aria-hidden="true" />}
        {title}
      </h2>
      <ul className="mt-4 grid gap-3 text-sm leading-6 text-neutral-700">
        {items.map((item) => <li key={item} className="flex gap-2"><CheckCircle2 className="mt-1 shrink-0 text-atelier-accent" size={16} aria-hidden="true" /><span>{item}</span></li>)}
      </ul>
    </article>
  );
}

export function ManualPage() {
  const { usuario } = useAuth();
  const manual = manuals[usuario!.rol];
  return (
    <div className="manual-print-page">
      <PageHeader eyebrow="Centro de ayuda" title={manual.title}>
        <button type="button" onClick={() => window.print()} className="manual-print-hidden inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-atelier-ink px-4 py-2.5 font-semibold text-white">
          <FileDown size={18} aria-hidden="true" />
          Imprimir o guardar PDF
        </button>
      </PageHeader>
      <div className="manual-print-root mx-auto max-w-7xl p-5 md:p-9">
        <section className="overflow-hidden rounded-3xl bg-atelier-ink text-white shadow-[0_22px_55px_rgba(41,39,36,.16)]">
          <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[.22em] text-[#d9a58f]">Guía personalizada para {manual.label}</p>
              <h2 className="mt-3 max-w-3xl text-2xl font-semibold leading-tight sm:text-3xl">{manual.summary}</h2>
              <div className="mt-6 flex flex-wrap gap-3 text-sm text-white/80">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/20 px-3 py-1.5"><Clock3 size={15} aria-hidden="true" />Lectura {manual.duration}</span>
                <span className="inline-flex items-center gap-2 rounded-full border border-white/20 px-3 py-1.5"><BookOpenCheck size={15} aria-hidden="true" />Actualizado con el flujo integral</span>
              </div>
            </div>
            <a href="#recorrido" className="manual-print-hidden inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-white px-4 py-2.5 font-semibold text-atelier-ink">Comenzar recorrido <Map size={17} aria-hidden="true" /></a>
          </div>
        </section>

        <nav aria-label="Contenido del manual" className="manual-print-hidden mt-6 flex gap-2 overflow-x-auto pb-2 text-sm font-semibold whitespace-nowrap">
          {[['#acceso', 'Acceso demo'], ['#permisos', 'Permisos'], ['#recorrido', 'Paso a paso'], ['#cierre', 'Comprobación final'], ['#ayuda', 'Errores comunes']].map(([to, label]) => <a key={to} href={to} className="rounded-full border border-atelier-stone bg-white px-4 py-2 hover:border-atelier-accent hover:text-atelier-accent">{label}</a>)}
        </nav>

        <section id="acceso" className="mt-8 grid gap-5 lg:grid-cols-[1fr_1.15fr]">
          <article className="rounded-2xl border border-atelier-stone bg-white p-5 shadow-sm sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-[.18em] text-atelier-accent">Entorno académico</p>
            <h2 className="mt-2 flex items-center gap-2 text-xl font-semibold"><KeyRound className="text-atelier-accent" aria-hidden="true" />Cuenta de demostración</h2>
            <dl className="mt-5 grid gap-3 text-sm">
              <div><dt className="font-semibold text-neutral-500">Correo</dt><dd className="mt-1 break-all font-medium">{manual.demoEmail}</dd></div>
              <div><dt className="font-semibold text-neutral-500">Contraseña</dt><dd className="mt-1 font-medium">{commonPassword}</dd></div>
            </dl>
            <p className="mt-5 text-xs leading-5 text-neutral-500">Credenciales ficticias. No deben copiarse a producción ni utilizarse como cuentas reales.</p>
          </article>
          <article className="rounded-2xl border border-atelier-stone bg-atelier-paper p-5 sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-[.18em] text-atelier-accent">Antes de empezar</p>
            <h2 className="mt-2 text-xl font-semibold">Prepara una prueba segura</h2>
            <ul className="mt-4 grid gap-3 text-sm leading-6 text-neutral-700">
              <li>Usa un proyecto nuevo para conservar los ejemplos existentes.</li>
              <li>Trabaja con documentos sintéticos en PDF, JPG o PNG.</li>
              <li>No cargues datos personales, comprobantes reales ni planos confidenciales.</li>
              <li>Si la aplicación tarda, comprueba la API y espera el arranque del servidor.</li>
            </ul>
            <a className="manual-print-hidden mt-5 inline-flex items-center gap-2 font-semibold text-atelier-accent" href="https://atelier-gestion-digital-api.onrender.com/actuator/health" target="_blank" rel="noreferrer">Comprobar estado de la API <ExternalLink size={16} aria-hidden="true" /></a>
          </article>
        </section>

        <section id="permisos" className="mt-10">
          <p className="text-xs font-semibold uppercase tracking-[.18em] text-atelier-accent">Alcance del rol</p>
          <h2 className="mt-2 text-2xl font-semibold">Qué puedes hacer y qué protege la plataforma</h2>
          <div className="mt-5 grid gap-5 lg:grid-cols-2">
            <PermissionList title="Acciones disponibles" items={manual.can} allowed />
            <PermissionList title="Acciones restringidas" items={manual.cannot} allowed={false} />
          </div>
        </section>

        <section id="recorrido" className="mt-12">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[.18em] text-atelier-accent">Recorrido recomendado</p>
            <h2 className="mt-2 text-2xl font-semibold">Paso a paso para utilizar la plataforma</h2>
            <p className="mt-3 leading-7 text-neutral-600">Sigue el orden propuesto. Cada paso explica dónde trabajar, qué resultado debe aparecer y por qué esa función es útil.</p>
          </div>
          <ol className="mt-7 grid gap-5">
            {manual.steps.map((step, index) => (
              <li key={step.title} className="manual-step grid gap-4 rounded-2xl border border-atelier-stone bg-white p-5 shadow-sm sm:grid-cols-[3.25rem_minmax(0,1fr)] sm:p-6">
                <span className="grid size-11 place-items-center rounded-full bg-atelier-accent font-semibold text-white" aria-hidden="true">{index + 1}</span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div><p className="text-xs font-semibold uppercase tracking-[.16em] text-atelier-accent">{step.location}</p><h3 className="mt-1 text-xl font-semibold">{step.title}</h3></div>
                    {step.link && <Link to={step.link.to} className="manual-print-hidden inline-flex items-center gap-1.5 rounded-lg border border-atelier-stone px-3 py-2 text-sm font-semibold text-atelier-accent hover:border-atelier-accent">{step.link.label}<ExternalLink size={14} aria-hidden="true" /></Link>}
                  </div>
                  <p className="mt-4 leading-7 text-neutral-700">{step.action}</p>
                  <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                    <div className="rounded-xl bg-emerald-50 p-4"><dt className="font-semibold text-emerald-800">Resultado esperado</dt><dd className="mt-1 leading-6 text-emerald-950">{step.expected}</dd></div>
                    <div className="rounded-xl bg-atelier-paper p-4"><dt className="font-semibold text-atelier-accent">Utilidad</dt><dd className="mt-1 leading-6 text-neutral-700">{step.utility}</dd></div>
                  </dl>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section id="cierre" className="mt-12 rounded-2xl border border-atelier-stone bg-white p-5 shadow-sm sm:p-7">
          <p className="text-xs font-semibold uppercase tracking-[.18em] text-atelier-accent">Control final</p>
          <h2 className="mt-2 text-2xl font-semibold">Comprueba tu trabajo antes de terminar</h2>
          <ul className="mt-5 grid gap-3 text-sm leading-6 sm:grid-cols-2">
            {manual.checklist.map((item) => <li key={item} className="flex gap-2"><CheckCircle2 className="mt-1 shrink-0 text-emerald-700" size={17} aria-hidden="true" /><span>{item}</span></li>)}
          </ul>
        </section>

        <section id="ayuda" className="mt-10 grid gap-5 lg:grid-cols-2">
          <article className="rounded-2xl bg-atelier-ink p-6 text-white">
            <p className="text-xs font-semibold uppercase tracking-[.18em] text-[#d9a58f]">Si una acción no aparece</p>
            <h2 className="mt-2 text-xl font-semibold">Revisa rol, estado y requisitos previos</h2>
            <p className="mt-3 text-sm leading-6 text-white/75">La mayoría de botones dependen del rol y del estado del proyecto. También pueden requerir un pago, documento, estudio, propuesta o resolución previa.</p>
          </article>
          <article className="rounded-2xl border border-atelier-stone bg-white p-6">
            <p className="text-xs font-semibold uppercase tracking-[.18em] text-atelier-accent">Si aparece un error</p>
            <h2 className="mt-2 text-xl font-semibold">Conserva la evidencia mínima</h2>
            <p className="mt-3 text-sm leading-6 text-neutral-600">Anota la cuenta, código del proyecto, estado anterior, acción, hora de Lima, mensaje y correlationId. Un 401 indica falta de sesión; 403, falta de permiso; 422, una regla de negocio; y 500, un defecto inesperado.</p>
          </article>
        </section>
      </div>
    </div>
  );
}
