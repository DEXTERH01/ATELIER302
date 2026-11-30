import {
  AlertCircle,
  BellRing,
  Building2,
  CircleCheck,
  ClipboardCheck,
  FileBarChart,
  FolderKanban,
  BookOpenCheck,
  ReceiptText,
  ShieldAlert,
  TrendingUp,
  Users,
  UserRound,
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { PageHeader } from '../../../components/layout/PageHeader';
import { useAuth } from '../../auth/AuthContext';
import { obtenerAnalitica, obtenerResumen, type PuntoMensual, type RiesgoProyecto } from '../api/dashboardApi';
import { estadoEtiquetas } from '../../proyectos/projectState';
import { listar as listarProyectos } from '../../proyectos/api/proyectosApi';
import type { DashboardResumen, EstadoProyecto, Proyecto } from '../../../types/domain';

const moneda = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN', maximumFractionDigits: 0 });
const mes = new Intl.DateTimeFormat('es-PE', { month: 'short', timeZone: 'UTC' });

export function DashboardPage() {
  const { usuario } = useAuth();
  const esGestor = usuario?.rol === 'ADMINISTRADOR' || usuario?.rol === 'ENCARGADO';
  const resumen = useQuery({ queryKey: ['dashboard'], queryFn: obtenerResumen });
  const analitica = useQuery({
    queryKey: ['dashboard', 'analitica'],
    queryFn: obtenerAnalitica,
    enabled: esGestor,
  });
  const proyectosParticipante = useQuery({
    queryKey: ['dashboard', 'proyectos-participante'],
    queryFn: () => listarProyectos('', 0, 6),
    enabled: !esGestor,
  });

  if (!esGestor) return <PanelParticipante data={resumen.data} cargando={resumen.isPending} error={resumen.isError} proyectos={proyectosParticipante.data?.contenido ?? []} cargandoProyectos={proyectosParticipante.isPending} />;

  const riesgos = analitica.data?.riesgo.proyectos ?? [];
  const riesgoAlto = riesgos.filter((proyecto) => proyecto.nivel === 'ALTO').length;
  const valorRiesgo = analitica.isPending ? '—' : analitica.data?.riesgo.disponible ? String(riesgoAlto) : 'Sin datos';
  const siguienteMes = analitica.data?.pronostico.proyeccion[0];
  const acciones = usuario?.rol === 'ADMINISTRADOR'
    ? [
        { to: '/pagos', label: 'Revisar pagos', detail: 'Validaciones pendientes', icon: ReceiptText },
        { to: '/usuarios', label: 'Gestionar usuarios', detail: 'Accesos y roles', icon: Users },
        { to: '/auditoria', label: 'Ver auditoría', detail: 'Actividad del sistema', icon: ClipboardCheck },
        { to: '/reportes', label: 'Abrir reportes', detail: 'Exportaciones operativas', icon: FileBarChart },
      ]
    : [
        { to: '/proyectos', label: 'Gestionar proyectos', detail: 'Seguimiento operativo', icon: FolderKanban },
        { to: '/clientes', label: 'Revisar clientes', detail: 'Cartera y solicitudes', icon: Building2 },
        { to: '/notificaciones', label: 'Ver alertas', detail: 'Acciones pendientes', icon: BellRing },
        { to: '/reportes', label: 'Abrir reportes', detail: 'Exportaciones operativas', icon: FileBarChart },
      ];

  return (
    <>
      <PageHeader eyebrow={`${usuario?.rol} · Control operativo`} title={`Bienvenido, ${usuario?.nombreCompleto ?? ''}`}>
        <Link className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-atelier-ink px-4 py-2.5 text-sm font-semibold text-white" to="/reportes">
          <FileBarChart size={18} aria-hidden="true" /> Ver reportes
        </Link>
      </PageHeader>
      <div className="mx-auto max-w-7xl p-4 sm:p-6 md:p-9">
        {resumen.isError && <Aviso>El resumen operativo no está disponible temporalmente.</Aviso>}
        {analitica.isError && <Aviso>La analítica predictiva no está disponible. Los indicadores operativos continúan activos.</Aviso>}

        <section aria-labelledby="indicadores-title">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-atelier-accent">Vista ejecutiva</p>
              <h2 id="indicadores-title" className="text-xl font-semibold">Indicadores principales</h2>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Kpi icon={FolderKanban} label="Proyectos en cartera" value={resumen.isPending ? '—' : String(resumen.data?.totalProyectos ?? 0)} detail={`${resumen.data?.totalClientes ?? 0} clientes registrados`} />
            <Kpi icon={AlertCircle} label="Requerimientos pendientes" value={resumen.isPending ? '—' : String(resumen.data?.requerimientosPendientes ?? 0)} detail="Requieren seguimiento" tone="warning" />
            <Kpi icon={ShieldAlert} label="Proyectos con riesgo alto" value={valorRiesgo} detail={analitica.data?.riesgo.disponible ? `Modelo sobre ${analitica.data.riesgo.muestras} casos` : 'Modelo aún no disponible'} tone="danger" />
            <Kpi icon={TrendingUp} label="Ingreso proyectado" value={analitica.isPending ? '—' : siguienteMes ? moneda.format(siguienteMes.ingresos) : 'Sin datos'} detail={siguienteMes ? `${siguienteMes.solicitudes} solicitudes estimadas` : 'Próximo mes'} tone="positive" />
          </div>
        </section>

        <section className="mt-6 grid gap-5 xl:grid-cols-[0.9fr_1.6fr]">
          <SaludPortafolio proyectos={riesgos} cargando={analitica.isPending} />
          <Tendencia puntos={[...(analitica.data?.pronostico.historico ?? []), ...(analitica.data?.pronostico.proyeccion ?? [])]} disponible={analitica.data?.pronostico.disponible ?? false} cargando={analitica.isPending} r2={analitica.data?.pronostico.r2Solicitudes ?? null} />
        </section>

        <section className="mt-6 grid gap-5 xl:grid-cols-[1.65fr_1fr]">
          <Riesgos proyectos={riesgos} cargando={analitica.isPending} disponible={analitica.data?.riesgo.disponible ?? false} />
          <Distribucion data={resumen.data} cargando={resumen.isPending} />
        </section>

        <section className="mt-6" aria-labelledby="acciones-title">
          <div className="mb-4">
            <p className="text-sm font-semibold text-atelier-accent">Acceso directo</p>
            <h2 id="acciones-title" className="text-xl font-semibold">Acciones frecuentes</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {acciones.map(({ to, label, detail, icon: Icon }) => (
              <Link key={to} to={to} className="group flex min-h-24 items-center gap-4 rounded-xl border border-atelier-stone bg-white p-4 shadow-sm transition hover:border-atelier-accent hover:shadow-md">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-atelier-paper text-atelier-accent"><Icon size={21} aria-hidden="true" /></span>
                <span><strong className="block text-sm group-hover:text-atelier-accent">{label}</strong><span className="mt-1 block text-sm text-neutral-600">{detail}</span></span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}

function PanelParticipante({ data, cargando, error, proyectos, cargandoProyectos }: { data?: DashboardResumen; cargando: boolean; error: boolean; proyectos: Proyecto[]; cargandoProyectos: boolean }) {
  const { usuario } = useAuth();
  const esCliente = usuario?.rol === 'CLIENTE';
  const activos = Object.entries(data?.porEstado ?? {}).reduce((total, [estado, cantidad]) =>
    ['CERRADO', 'CANCELADO', 'NO_VIABLE'].includes(estado) ? total : total + cantidad, 0);
  const cards = [
    { label: esCliente ? 'Mis proyectos' : 'Proyectos asignados', value: data?.totalProyectos ?? 0, icon: FolderKanban },
    { label: 'Proyectos activos', value: activos, icon: CircleCheck },
    { label: 'Requerimientos pendientes', value: data?.requerimientosPendientes ?? 0, icon: AlertCircle },
  ];
  const acciones = [
    { to: '/proyectos', label: esCliente ? 'Ver mis proyectos' : 'Abrir asignaciones', icon: FolderKanban },
    { to: '/notificaciones', label: 'Revisar notificaciones', icon: BellRing },
    { to: '/manual', label: 'Consultar manual', icon: BookOpenCheck },
    { to: '/perfil', label: 'Actualizar perfil', icon: UserRound },
  ];
  return <><PageHeader eyebrow={`${usuario?.rol ?? ''} · Seguimiento`} title={`Bienvenido, ${usuario?.nombreCompleto ?? ''}`}>
      <Link to="/proyectos" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-atelier-ink px-4 py-2.5 text-sm font-semibold text-white"><FolderKanban size={18} aria-hidden="true" /> Abrir proyectos</Link>
    </PageHeader>
    <div className="mx-auto max-w-7xl p-5 md:p-9">
      {error && <Aviso>No fue posible cargar el resumen.</Aviso>}
      <div className="grid gap-4 sm:grid-cols-3">{cards.map(({ label, value, icon: Icon }) => <Kpi key={label} label={label} value={cargando ? '—' : String(value)} icon={Icon} />)}</div>
      <section className="mt-6 grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        <article className="rounded-2xl border border-atelier-stone bg-white p-5 shadow-sm sm:p-6">
          <p className="text-sm font-semibold text-atelier-accent">{esCliente ? 'Seguimiento personal' : 'Trabajo técnico'}</p>
          <h2 className="text-xl font-semibold">{esCliente ? 'Estado de mis proyectos' : 'Proyectos asignados'}</h2>
          <p className="mt-1 text-sm text-neutral-500">El porcentaje es referencial y se calcula según la etapa actual del flujo.</p>
          {cargandoProyectos ? <p className="mt-6 text-neutral-500">Cargando proyectos…</p> : proyectos.length === 0 ? <p className="mt-6 text-neutral-500">Todavía no hay proyectos para mostrar.</p> : <div className="mt-5 grid gap-3">{proyectos.map((proyecto) => <TarjetaProyecto key={proyecto.id} proyecto={proyecto} cliente={esCliente} />)}</div>}
        </article>
        <Distribucion data={data} cargando={cargando} />
      </section>
      <section className="mt-6" aria-labelledby="acciones-participante"><h2 id="acciones-participante" className="mb-4 text-xl font-semibold">Accesos rápidos</h2><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{acciones.map(({ to, label, icon: Icon }) => <Link key={to} to={to} className="flex min-h-20 items-center gap-3 rounded-xl border border-atelier-stone bg-white p-4 font-semibold shadow-sm hover:border-atelier-accent"><span className="grid size-10 place-items-center rounded-lg bg-atelier-paper text-atelier-accent"><Icon size={20} aria-hidden="true" /></span>{label}</Link>)}</div></section>
    </div></>;
}

const avanceEstado: Record<EstadoProyecto, number> = {
  SOLICITUD_REGISTRADA: 8, DATOS_INCOMPLETOS: 10, EN_COTIZACION: 18, COTIZACION_ENVIADA: 24,
  ESPERANDO_PAGO: 30, PAGO_EN_REVISION: 34, PROYECTO_ACTIVO: 42, EN_ESTUDIOS: 52,
  EN_DISENO: 64, REVISION_CLIENTE: 72, EXPEDIENTE_FINAL: 82, EN_TRAMITE_PUBLICO: 88,
  CON_OBSERVACIONES: 86, APROBADO: 96, NO_VIABLE: 100, CERRADO: 100, CANCELADO: 100,
};

function TarjetaProyecto({ proyecto, cliente }: { proyecto: Proyecto; cliente: boolean }) {
  const siguiente = cliente
    ? proyecto.estado === 'REVISION_CLIENTE' ? 'Revisa la propuesta y registra tu respuesta.'
      : ['COTIZACION_ENVIADA', 'ESPERANDO_PAGO'].includes(proyecto.estado) ? 'Revisa la cotización o el pago pendiente.'
      : 'Consulta los avances y documentos disponibles.'
    : proyecto.estado === 'EN_DISENO' ? 'Continúa el desarrollo técnico y los entregables.'
      : proyecto.estado === 'EN_ESTUDIOS' ? 'Revisa estudios y evidencias pendientes.'
      : 'Consulta el detalle y las actividades asignadas.';
  return <div className="rounded-xl border border-neutral-200 p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><strong>{proyecto.nombre}</strong><p className="mt-1 text-sm text-neutral-500">{proyecto.codigo} · {estadoEtiquetas[proyecto.estado]}</p></div><Link to={`/proyectos/${proyecto.id}`} className="rounded-lg border border-atelier-stone px-3 py-2 text-sm font-semibold hover:border-atelier-accent">Abrir</Link></div><div className="mt-4 h-2 overflow-hidden rounded-full bg-neutral-100"><div className="h-full rounded-full bg-atelier-accent" style={{ width: `${avanceEstado[proyecto.estado]}%` }} /></div><div className="mt-2 flex justify-between gap-3 text-sm"><span className="text-neutral-600">{siguiente}</span><strong>{avanceEstado[proyecto.estado]}%</strong></div></div>;
}

function Kpi({ icon: Icon, label, value, detail, tone = 'default' }: { icon: typeof FolderKanban; label: string; value: string; detail?: string; tone?: 'default' | 'warning' | 'danger' | 'positive' }) {
  const tones = { default: 'bg-atelier-paper text-atelier-accent', warning: 'bg-amber-100 text-amber-800', danger: 'bg-red-100 text-red-700', positive: 'bg-emerald-100 text-emerald-700' };
  return <article className="rounded-2xl border border-atelier-stone bg-white p-5 shadow-sm">
    <div className={`grid size-11 place-items-center rounded-xl ${tones[tone]}`}><Icon size={22} aria-hidden="true" /></div>
    <p className="mt-5 break-words text-3xl font-semibold tracking-tight">{value}</p>
    <p className="mt-1 text-sm font-semibold text-neutral-800">{label}</p>
    {detail && <p className="mt-2 text-sm text-neutral-500">{detail}</p>}
  </article>;
}

function SaludPortafolio({ proyectos, cargando }: { proyectos: RiesgoProyecto[]; cargando: boolean }) {
  const total = proyectos.length;
  const alto = proyectos.filter((p) => p.nivel === 'ALTO').length;
  const medio = proyectos.filter((p) => p.nivel === 'MEDIO').length;
  const bajo = total - alto - medio;
  const bajoPct = total ? (bajo / total) * 100 : 0;
  const medioPct = total ? (medio / total) * 100 : 0;
  const fondo = total
    ? `conic-gradient(#16805d 0 ${bajoPct}%, #d38b22 ${bajoPct}% ${bajoPct + medioPct}%, #b64040 ${bajoPct + medioPct}% 100%)`
    : '#e5e0d8';
  return <article className="rounded-2xl border border-atelier-stone bg-white p-5 shadow-sm sm:p-6">
    <p className="text-sm font-semibold text-atelier-accent">Modelo de riesgo</p><h2 className="text-xl font-semibold">Salud del portafolio</h2>
    <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row sm:justify-center">
      <div className="relative grid size-44 shrink-0 place-items-center rounded-full" style={{ background: fondo }} role="img" aria-label={`${bajo} proyectos estables, ${medio} en atención y ${alto} con riesgo alto`}>
        <div className="grid size-28 place-items-center rounded-full bg-white text-center"><span><strong className="block text-3xl">{cargando ? '—' : total}</strong><span className="text-sm text-neutral-500">evaluados</span></span></div>
      </div>
      <div className="grid w-full gap-3 text-sm">
        <Leyenda color="bg-emerald-600" label="Estables" value={bajo} />
        <Leyenda color="bg-amber-500" label="Requieren atención" value={medio} />
        <Leyenda color="bg-red-600" label="Riesgo alto" value={alto} />
      </div>
    </div>
  </article>;
}

function Leyenda({ color, label, value }: { color: string; label: string; value: number }) {
  return <div className="flex items-center justify-between rounded-lg bg-neutral-50 px-3 py-2.5"><span className="flex items-center gap-2"><span className={`size-2.5 rounded-full ${color}`} />{label}</span><strong>{value}</strong></div>;
}

function Tendencia({ puntos, disponible, cargando, r2 }: { puntos: PuntoMensual[]; disponible: boolean; cargando: boolean; r2: number | null }) {
  const max = Math.max(1, ...puntos.map((p) => p.solicitudes));
  const coordenadas = puntos.map((p, index) => ({ p, x: puntos.length <= 1 ? 20 : 20 + index * (560 / (puntos.length - 1)), y: 145 - (p.solicitudes / max) * 115 }));
  const primerEstimado = puntos.findIndex((p) => p.estimado);
  const historico = coordenadas.slice(0, primerEstimado < 0 ? coordenadas.length : primerEstimado).map(({ x, y }) => `${x},${y}`).join(' ');
  const estimado = (primerEstimado < 0 ? [] : coordenadas.slice(Math.max(0, primerEstimado - 1))).map(({ x, y }) => `${x},${y}`).join(' ');
  return <article className="rounded-2xl border border-atelier-stone bg-white p-5 shadow-sm sm:p-6">
    <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-sm font-semibold text-atelier-accent">Tendencia y proyección</p><h2 className="text-xl font-semibold">Solicitudes mensuales</h2></div>{r2 !== null && <span className="rounded-full bg-neutral-100 px-3 py-1 text-sm font-semibold">R² {Math.round(r2 * 100)}%</span>}</div>
    {cargando ? <p className="mt-12 text-center text-neutral-500">Calculando tendencia…</p> : !disponible || puntos.length === 0 ? <p className="mt-12 text-center text-neutral-500">Aún no existe historia suficiente para proyectar.</p> : <>
      <svg viewBox="0 0 600 170" className="mt-5 h-48 w-full" role="img" aria-label="Tendencia de solicitudes históricas y proyectadas">
        {[30, 68, 106, 145].map((y) => <line key={y} x1="20" x2="580" y1={y} y2={y} stroke="#e5e0d8" strokeWidth="1" />)}
        <polyline points={historico} fill="none" stroke="#8c4f36" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        {estimado && <polyline points={estimado} fill="none" stroke="#d38b22" strokeWidth="4" strokeDasharray="8 7" strokeLinecap="round" strokeLinejoin="round" />}
        {coordenadas.map(({ p, x, y }) => <circle key={p.periodo} cx={x} cy={y} r="4" fill={p.estimado ? '#d38b22' : '#8c4f36'} />)}
      </svg>
      <div className="flex justify-between text-sm text-neutral-500"><span>{mes.format(new Date(`${puntos[0].periodo}T00:00:00Z`))}</span><span className="font-medium text-amber-700">Proyección a 3 meses</span><span>{mes.format(new Date(`${puntos.at(-1)!.periodo}T00:00:00Z`))}</span></div>
      <p className="mt-3 text-sm text-neutral-500">R² describe el ajuste sobre el historial; la proyección es orientativa, no una garantía de ingresos o demanda.</p>
    </>}
  </article>;
}

function Riesgos({ proyectos, cargando, disponible }: { proyectos: RiesgoProyecto[]; cargando: boolean; disponible: boolean }) {
  const ordenados = [...proyectos].sort((a, b) => b.probabilidad - a.probabilidad).slice(0, 5);
  return <article className="rounded-2xl border border-atelier-stone bg-white p-5 shadow-sm sm:p-6">
    <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-sm font-semibold text-atelier-accent">Priorización inteligente</p><h2 className="text-xl font-semibold">Proyectos que requieren atención</h2></div><Link to="/proyectos" className="text-sm font-semibold text-atelier-accent underline-offset-4 hover:underline">Ver todos los proyectos</Link></div>
    {cargando ? <p className="mt-8 text-neutral-500">Evaluando proyectos…</p> : !disponible ? <p className="mt-8 text-neutral-500">El modelo todavía no cuenta con suficientes casos históricos.</p> : ordenados.length === 0 ? <p className="mt-8 text-neutral-500">No hay proyectos activos para evaluar.</p> : <div className="mt-5 grid gap-3">{ordenados.map((proyecto) => <ProyectoRiesgo key={proyecto.proyectoId} proyecto={proyecto} />)}</div>}
  </article>;
}

function ProyectoRiesgo({ proyecto }: { proyecto: RiesgoProyecto }) {
  const tonos = { ALTO: 'bg-red-100 text-red-800', MEDIO: 'bg-amber-100 text-amber-900', BAJO: 'bg-emerald-100 text-emerald-800' };
  return <div className="grid gap-3 rounded-xl border border-neutral-200 p-4 sm:grid-cols-[1fr_auto] sm:items-center">
    <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><strong className="truncate">{proyecto.nombre}</strong><span className="text-sm text-neutral-500">{proyecto.codigo}</span></div><p className="mt-1 line-clamp-2 text-sm text-neutral-600">{proyecto.factores.join(' · ')}</p></div>
    <div className="flex items-center justify-between gap-3 sm:justify-end"><span className={`rounded-full px-3 py-1 text-sm font-bold ${tonos[proyecto.nivel]}`}>{Math.round(proyecto.probabilidad * 100)}% · {proyecto.nivel}</span><Link to={`/proyectos/${proyecto.proyectoId}`} className="rounded-lg border border-atelier-stone px-3 py-2 text-sm font-semibold hover:border-atelier-accent">Abrir</Link></div>
  </div>;
}

function Distribucion({ data, cargando }: { data?: DashboardResumen; cargando: boolean }) {
  const estados = Object.entries(data?.porEstado ?? {}).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const max = Math.max(1, ...estados.map(([, total]) => total));
  return <article className="mt-6 rounded-2xl border border-atelier-stone bg-white p-5 shadow-sm sm:p-6 xl:mt-0">
    <p className="text-sm font-semibold text-atelier-accent">Composición</p><h2 className="text-xl font-semibold">Proyectos por estado</h2>
    {cargando ? <p className="mt-8 text-neutral-500">Cargando distribución…</p> : estados.length === 0 ? <p className="mt-8 text-neutral-500">Todavía no hay proyectos.</p> : <div className="mt-5 grid gap-4">{estados.map(([estado, total]) => <div key={estado}><div className="mb-1.5 flex justify-between gap-3 text-sm"><span>{estadoEtiquetas[estado as EstadoProyecto]}</span><strong>{total}</strong></div><div className="h-2 overflow-hidden rounded-full bg-neutral-100"><div className="h-full rounded-full bg-atelier-accent" style={{ width: `${Math.max(8, (total / max) * 100)}%` }} /></div></div>)}</div>}
  </article>;
}

function Aviso({ children }: { children: string }) {
  return <p role="alert" className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">{children}</p>;
}
