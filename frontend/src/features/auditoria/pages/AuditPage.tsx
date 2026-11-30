import { useQuery } from '@tanstack/react-query';
import { Eye, Filter, RotateCcw, Search, ShieldCheck, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { PageHeader } from '../../../components/layout/PageHeader';
import { ListFeedback } from '../../../components/ui/ListFeedback';
import { Pagination } from '../../../components/ui/Pagination';
import type { EventoAuditoria } from '../../../types/domain';
import { listarAuditoria, type FiltrosAuditoria } from '../api/auditoriaApi';

const fecha = new Intl.DateTimeFormat('es-PE', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'America/Lima',
});

const filtrosVacios: FiltrosAuditoria = { q: '', accion: '', recurso: '', desde: '', hasta: '' };

const acciones: Record<EventoAuditoria['accion'], { etiqueta: string; clase: string }> = {
  INSERT: { etiqueta: 'Creación', clase: 'bg-emerald-50 text-emerald-800 ring-emerald-200' },
  UPDATE: { etiqueta: 'Actualización', clase: 'bg-sky-50 text-sky-800 ring-sky-200' },
  DELETE: { etiqueta: 'Eliminación', clase: 'bg-red-50 text-red-800 ring-red-200' },
  LOGIN: { etiqueta: 'Inicio de sesión', clase: 'bg-violet-50 text-violet-800 ring-violet-200' },
  LOGOUT: { etiqueta: 'Cierre de sesión', clase: 'bg-neutral-100 text-neutral-700 ring-neutral-200' },
  EXPORT: { etiqueta: 'Exportación', clase: 'bg-amber-50 text-amber-900 ring-amber-200' },
};

const recursos: Record<string, string> = {
  asignaciones: 'Asignaciones',
  clientes: 'Clientes',
  cotizaciones: 'Cotizaciones',
  documentos: 'Documentos',
  empleados: 'Empleados',
  especialidades: 'Especialidades',
  estudios_tecnicos: 'Estudios técnicos',
  expedientes: 'Expedientes',
  observaciones_cliente: 'Observaciones del cliente',
  pagos: 'Pagos',
  proyectos: 'Proyectos',
  propuestas: 'Propuestas',
  reportes: 'Reportes',
  requerimientos: 'Requerimientos',
  tareas: 'Tareas',
  tramites_publicos: 'Trámites públicos',
  usuarios: 'Usuarios',
};

const etiquetasDetalle: Record<string, string> = {
  activo: 'Cuenta activa',
  adicional: 'Ronda adicional',
  campos: 'Campos modificados',
  codigo: 'Código',
  estado: 'Estado',
  filas: 'Filas exportadas',
  formato: 'Formato',
  ip: 'Dirección IP',
  monto: 'Monto',
  operacion: 'Operación',
  origen: 'Origen',
  publicId: 'Identificador de archivo',
  reporte: 'Reporte',
  resultado: 'Resultado',
  rol: 'Rol',
  ronda: 'Ronda',
  tipo: 'Tipo',
  userAgent: 'Navegador y dispositivo',
  version: 'Versión',
};

function etiquetaRecurso(recurso: string) {
  return recursos[recurso] ?? recurso.replaceAll('_', ' ');
}

function valorLegible(valor: unknown) {
  if (valor === true) return 'Sí';
  if (valor === false) return 'No';
  if (valor === null || valor === undefined || valor === '') return 'Sin dato';
  if (typeof valor === 'object') return JSON.stringify(valor);
  return String(valor).replaceAll('_', ' ');
}

function resumenDetalle(evento: EventoAuditoria) {
  const entradas = Object.entries(evento.detalle ?? {}).filter(
    ([clave]) => clave !== 'userAgent' && clave !== 'ip',
  );
  if (!entradas.length)
    return evento.idRegistro ? `Registro ${evento.idRegistro}` : 'Sin información adicional';
  return entradas
    .slice(0, 2)
    .map(([clave, valor]) => `${etiquetasDetalle[clave] ?? clave}: ${valorLegible(valor)}`)
    .join(' · ');
}

function AccionBadge({ accion }: { accion: EventoAuditoria['accion'] }) {
  const presentacion = acciones[accion];
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[13px] font-semibold ring-1 ring-inset ${presentacion.clase}`}
    >
      {presentacion.etiqueta}
    </span>
  );
}

function AuditDetail({ evento, onClose }: { evento: EventoAuditoria; onClose: () => void }) {
  useEffect(() => {
    const cerrar = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', cerrar);
    return () => window.removeEventListener('keydown', cerrar);
  }, [onClose]);

  const detalle = Object.entries(evento.detalle ?? {});
  return (
    <div
      className="fixed inset-0 z-[60] flex justify-end bg-black/35 backdrop-blur-[2px]"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="audit-detail-title"
        className="h-full w-full max-w-lg overflow-y-auto bg-white shadow-2xl"
      >
        <header className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-atelier-stone bg-white/95 px-5 py-5 backdrop-blur sm:px-7">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-atelier-accent">
              Evento #{evento.id}
            </p>
            <h2 id="audit-detail-title" className="mt-1 text-2xl font-semibold text-atelier-ink">
              Detalle de auditoría
            </h2>
            <p className="mt-1 text-sm text-neutral-500">{fecha.format(new Date(evento.creadoEn))}</p>
          </div>
          <button
            type="button"
            autoFocus
            onClick={onClose}
            className="grid size-11 shrink-0 place-items-center rounded-full border border-atelier-stone text-neutral-600 hover:bg-atelier-paper"
            aria-label="Cerrar detalle"
          >
            <X size={20} />
          </button>
        </header>

        <div className="grid gap-6 p-5 sm:p-7">
          <section className="rounded-2xl border border-atelier-stone bg-atelier-paper/60 p-5">
            <div className="flex flex-wrap items-center gap-2">
              <AccionBadge accion={evento.accion} />
              <span className="rounded-full bg-white px-2.5 py-1 text-[13px] font-medium ring-1 ring-inset ring-atelier-stone">
                {etiquetaRecurso(evento.tablaAfectada)}
              </span>
            </div>
            <dl className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-[13px] font-semibold uppercase tracking-wide text-neutral-500">
                  Responsable
                </dt>
                <dd className="mt-1 font-medium">{evento.usuario}</dd>
                <dd className="text-sm text-neutral-500">{evento.correo ?? 'Proceso del sistema'}</dd>
              </div>
              <div>
                <dt className="text-[13px] font-semibold uppercase tracking-wide text-neutral-500">
                  Registro afectado
                </dt>
                <dd className="mt-1 break-all font-mono text-sm">{evento.idRegistro ?? 'No aplica'}</dd>
              </div>
            </dl>
          </section>

          <section>
            <h3 className="text-lg font-semibold">Información registrada</h3>
            {detalle.length ? (
              <dl className="mt-3 divide-y divide-atelier-stone rounded-xl border border-atelier-stone">
                {detalle.map(([clave, valor]) => (
                  <div key={clave} className="grid gap-1 px-4 py-3 sm:grid-cols-[170px_1fr] sm:gap-4">
                    <dt className="text-sm font-medium text-neutral-500">
                      {etiquetasDetalle[clave] ?? clave}
                    </dt>
                    <dd className="break-words text-[15px] text-atelier-ink">{valorLegible(valor)}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="mt-3 rounded-xl border border-dashed border-atelier-stone p-4 text-neutral-500">
                Este evento no contiene información adicional.
              </p>
            )}
          </section>

          {detalle.length > 0 && (
            <details className="rounded-xl border border-atelier-stone bg-neutral-950 text-neutral-100">
              <summary className="cursor-pointer px-4 py-3 text-sm font-semibold">Ver JSON técnico</summary>
              <pre className="overflow-x-auto border-t border-white/15 p-4 text-xs leading-relaxed">
                {JSON.stringify(evento.detalle, null, 2)}
              </pre>
            </details>
          )}
          <p className="flex gap-2 rounded-xl bg-amber-50 p-4 text-sm leading-relaxed text-amber-950">
            <ShieldCheck className="mt-0.5 shrink-0" size={18} />
            Estos datos son de uso administrativo. Evita compartir direcciones IP o información del
            dispositivo fuera del equipo autorizado.
          </p>
        </div>
      </aside>
    </div>
  );
}

function Filtros({
  value,
  onChange,
  onApply,
  onClear,
  activos,
}: {
  value: FiltrosAuditoria;
  onChange: (value: FiltrosAuditoria) => void;
  onApply: () => void;
  onClear: () => void;
  activos: number;
}) {
  const campo =
    'min-h-11 w-full rounded-lg border border-atelier-stone bg-white px-3 py-2.5 text-[15px] outline-none transition focus:border-atelier-accent focus:ring-2 focus:ring-atelier-accent/15';
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onApply();
      }}
      className="rounded-2xl border border-atelier-stone bg-white p-4 shadow-sm sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 font-semibold">
            <Filter size={18} className="text-atelier-accent" />
            Filtrar actividad
          </h2>
          <p className="mt-1 text-sm text-neutral-500">
            Encuentra eventos por responsable, registro, fecha o tipo de acción.
          </p>
        </div>
        {activos > 0 && (
          <span className="rounded-full bg-atelier-paper px-3 py-1 text-sm font-semibold text-atelier-accent">
            {activos} {activos === 1 ? 'filtro activo' : 'filtros activos'}
          </span>
        )}
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-5">
        <label className="grid gap-1 text-sm font-medium xl:col-span-2">
          Usuario, correo, recurso o ID
          <span className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
              size={18}
            />
            <input
              value={value.q}
              onChange={(event) => onChange({ ...value, q: event.target.value })}
              maxLength={100}
              placeholder="Buscar en auditoría"
              className={`${campo} pl-10`}
            />
          </span>
        </label>
        <label className="grid gap-1 text-sm font-medium">
          Acción
          <select
            value={value.accion}
            onChange={(event) => onChange({ ...value, accion: event.target.value })}
            className={campo}
          >
            <option value="">Todas</option>
            {Object.entries(acciones).map(([valor, item]) => (
              <option key={valor} value={valor}>
                {item.etiqueta}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 text-sm font-medium">
          Recurso
          <select
            value={value.recurso}
            onChange={(event) => onChange({ ...value, recurso: event.target.value })}
            className={campo}
          >
            <option value="">Todos</option>
            {Object.entries(recursos).map(([valor, etiqueta]) => (
              <option key={valor} value={valor}>
                {etiqueta}
              </option>
            ))}
          </select>
        </label>
        <div className="grid grid-cols-2 gap-3 md:col-span-2 xl:col-span-1">
          <label className="grid gap-1 text-sm font-medium">
            Desde
            <input
              type="date"
              value={value.desde}
              onChange={(event) => onChange({ ...value, desde: event.target.value })}
              className={campo}
            />
          </label>
          <label className="grid gap-1 text-sm font-medium">
            Hasta
            <input
              type="date"
              min={value.desde || undefined}
              value={value.hasta}
              onChange={(event) => onChange({ ...value, hasta: event.target.value })}
              className={campo}
            />
          </label>
        </div>
      </div>
      <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onClear}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-atelier-stone px-4 font-semibold text-neutral-700 hover:bg-atelier-paper"
        >
          <RotateCcw size={17} />
          Limpiar
        </button>
        <button
          type="submit"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-atelier-ink px-5 font-semibold text-white hover:bg-black"
        >
          <Search size={17} />
          Aplicar filtros
        </button>
      </div>
    </form>
  );
}

export function AuditPage() {
  const [pagina, setPagina] = useState(0);
  const [borrador, setBorrador] = useState<FiltrosAuditoria>({ ...filtrosVacios });
  const [filtros, setFiltros] = useState<FiltrosAuditoria>({ ...filtrosVacios });
  const [seleccionado, setSeleccionado] = useState<EventoAuditoria | null>(null);
  const auditoria = useQuery({
    queryKey: ['auditoria', pagina, filtros],
    queryFn: () => listarAuditoria(pagina, filtros),
    placeholderData: (anterior) => anterior,
  });
  const activos = Object.values(filtros).filter(Boolean).length;
  const eventos = auditoria.data?.contenido ?? [];

  function aplicar() {
    setPagina(0);
    setFiltros({ ...borrador });
  }
  function limpiar() {
    setPagina(0);
    setBorrador({ ...filtrosVacios });
    setFiltros({ ...filtrosVacios });
  }

  return (
    <>
      <PageHeader eyebrow="Trazabilidad" title="Auditoría" />
      <section className="mx-auto max-w-7xl p-5 pb-32 md:p-9 md:pb-28">
        <Filtros
          value={borrador}
          onChange={setBorrador}
          onApply={aplicar}
          onClear={limpiar}
          activos={activos}
        />
        {auditoria.data && (
          <div className="mt-5 flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-atelier-accent">
                Registro de actividad
              </p>
              <h2 className="mt-1 text-xl font-semibold">
                {auditoria.data.totalElementos}{' '}
                {auditoria.data.totalElementos === 1 ? 'evento encontrado' : 'eventos encontrados'}
              </h2>
            </div>
            <p className="text-sm text-neutral-500">Ordenados del más reciente al más antiguo</p>
          </div>
        )}

        {eventos.length > 0 && (
          <>
            <div className="mt-4 hidden overflow-hidden rounded-2xl border border-atelier-stone bg-white shadow-sm md:block">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] table-fixed text-left text-[15px]">
                  <thead className="bg-atelier-paper text-[13px] uppercase tracking-wide text-neutral-600">
                    <tr>
                      <th className="w-[175px] px-4 py-3">Fecha</th>
                      <th className="w-[220px] px-4 py-3">Responsable</th>
                      <th className="w-[155px] px-4 py-3">Acción</th>
                      <th className="w-[150px] px-4 py-3">Recurso</th>
                      <th className="px-4 py-3">Resumen</th>
                      <th className="w-[76px] px-3 py-3">
                        <span className="sr-only">Detalle</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-atelier-stone">
                    {eventos.map((evento) => (
                      <tr key={evento.id} className="align-top transition hover:bg-atelier-paper/45">
                        <td className="px-4 py-4 text-sm text-neutral-600">
                          {fecha.format(new Date(evento.creadoEn))}
                        </td>
                        <td className="px-4 py-4">
                          <p className="font-medium">{evento.usuario}</p>
                          <p className="mt-0.5 truncate text-[13px] text-neutral-500">
                            {evento.correo ?? 'Proceso del sistema'}
                          </p>
                        </td>
                        <td className="px-4 py-4">
                          <AccionBadge accion={evento.accion} />
                        </td>
                        <td className="px-4 py-4 capitalize">{etiquetaRecurso(evento.tablaAfectada)}</td>
                        <td className="px-4 py-4">
                          <p className="line-clamp-2 text-sm leading-relaxed text-neutral-600">
                            {resumenDetalle(evento)}
                          </p>
                          {evento.idRegistro && (
                            <p className="mt-1 truncate font-mono text-xs text-neutral-400">
                              ID {evento.idRegistro}
                            </p>
                          )}
                        </td>
                        <td className="px-3 py-3">
                          <button
                            type="button"
                            onClick={() => setSeleccionado(evento)}
                            className="grid size-11 place-items-center rounded-full text-atelier-accent hover:bg-atelier-paper"
                            aria-label={`Ver detalle del evento ${evento.id}`}
                          >
                            <Eye size={19} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="mt-4 grid gap-3 md:hidden">
              {eventos.map((evento) => (
                <article
                  key={evento.id}
                  className="rounded-2xl border border-atelier-stone bg-white p-4 shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <AccionBadge accion={evento.accion} />
                    <time className="text-[13px] text-neutral-500">
                      {fecha.format(new Date(evento.creadoEn))}
                    </time>
                  </div>
                  <h3 className="mt-4 font-semibold">{evento.usuario}</h3>
                  <p className="text-[13px] text-neutral-500">{evento.correo ?? 'Proceso del sistema'}</p>
                  <div className="mt-3 rounded-xl bg-atelier-paper/70 p-3">
                    <p className="text-[13px] font-semibold uppercase tracking-wide text-neutral-500">
                      {etiquetaRecurso(evento.tablaAfectada)}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-neutral-700">{resumenDetalle(evento)}</p>
                    {evento.idRegistro && (
                      <p className="mt-2 break-all font-mono text-xs text-neutral-500">
                        ID {evento.idRegistro}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setSeleccionado(evento)}
                    className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-atelier-stone font-semibold text-atelier-accent"
                  >
                    <Eye size={18} />
                    Ver detalle
                  </button>
                </article>
              ))}
            </div>
          </>
        )}

        <ListFeedback
          pending={auditoria.isPending}
          error={auditoria.isError}
          empty={auditoria.data?.contenido.length === 0}
          loading="Cargando auditoría…"
          emptyMessage={
            activos ? 'No hay eventos que coincidan con los filtros.' : 'Aún no hay eventos registrados.'
          }
          onRetry={() => void auditoria.refetch()}
        />
        {auditoria.data && <Pagination page={auditoria.data} onChange={setPagina} />}
      </section>
      {seleccionado && <AuditDetail evento={seleccionado} onClose={() => setSeleccionado(null)} />}
    </>
  );
}
