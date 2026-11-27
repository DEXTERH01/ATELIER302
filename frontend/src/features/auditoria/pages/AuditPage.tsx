import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { PageHeader } from '../../../components/layout/PageHeader';
import { ListFeedback } from '../../../components/ui/ListFeedback';
import { Pagination } from '../../../components/ui/Pagination';
import { listarAuditoria } from '../api/auditoriaApi';

const fecha = new Intl.DateTimeFormat('es-PE', { dateStyle: 'short', timeStyle: 'medium', timeZone: 'America/Lima' });

export function AuditPage() {
  const [pagina, setPagina] = useState(0);
  const auditoria = useQuery({ queryKey: ['auditoria', pagina], queryFn: () => listarAuditoria(pagina) });
  return <>
    <PageHeader eyebrow="Trazabilidad" title="Auditoría" />
    <section className="mx-auto max-w-7xl p-5 md:p-9">
      {auditoria.data && <div className="overflow-x-auto rounded-xl border border-atelier-stone bg-white shadow-sm">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-atelier-paper text-xs uppercase tracking-wide text-neutral-600"><tr>
            <th className="px-4 py-3">Fecha</th><th className="px-4 py-3">Usuario</th><th className="px-4 py-3">Acción</th><th className="px-4 py-3">Recurso</th><th className="px-4 py-3">Detalle</th>
          </tr></thead>
          <tbody className="divide-y divide-atelier-stone">{auditoria.data.contenido.map((evento) => <tr key={evento.id}>
            <td className="whitespace-nowrap px-4 py-3 text-neutral-600">{fecha.format(new Date(evento.creadoEn))}</td>
            <td className="px-4 py-3"><p className="font-medium">{evento.usuario}</p><p className="text-xs text-neutral-500">{evento.correo ?? 'Proceso del sistema'}</p></td>
            <td className="px-4 py-3"><span className="rounded-full bg-atelier-paper px-2 py-1 text-xs font-semibold">{evento.accion}</span></td>
            <td className="px-4 py-3">{evento.tablaAfectada}</td>
            <td className="max-w-xs px-4 py-3 text-xs text-neutral-600">{Object.keys(evento.detalle ?? {}).length ? JSON.stringify(evento.detalle) : '—'}</td>
          </tr>)}</tbody>
        </table>
      </div>}
      <ListFeedback pending={auditoria.isPending} error={auditoria.isError} empty={auditoria.data?.contenido.length === 0} loading="Cargando auditoría…" emptyMessage="Aún no hay eventos registrados." onRetry={() => void auditoria.refetch()} />
      {auditoria.data && <Pagination page={auditoria.data} onChange={setPagina} />}
    </section>
  </>;
}
