import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ExternalLink, ShieldCheck } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { PageHeader } from '../../../components/layout/PageHeader';
import { ListFeedback } from '../../../components/ui/ListFeedback';
import { Pagination } from '../../../components/ui/Pagination';
import { errorMessage } from '../../../lib/api/errorMessage';
import * as api from '../api/pagosApi';

const moneda = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' });
const fecha = new Intl.DateTimeFormat('es-PE', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Lima' });

export function PaymentsPage() {
  const qc = useQueryClient();
  const [pagina, setPagina] = useState(0);
  const [rechazoId, setRechazoId] = useState<string | null>(null);
  const [aviso, setAviso] = useState('');
  const pagos = useQuery({ queryKey: ['pagos', 'pendientes', pagina], queryFn: () => api.listarPendientes(pagina) });
  const refrescar = async () => qc.invalidateQueries({ queryKey: ['pagos', 'pendientes'] });
  const validar = useMutation({
    mutationFn: api.validar,
    onSuccess: async () => { setAviso('Pago validado.'); await refrescar(); },
  });
  const rechazar = useMutation({
    mutationFn: ({ id, motivo }: { id: string; motivo: string }) => api.rechazar(id, motivo),
    onSuccess: async () => { setRechazoId(null); setAviso('Pago rechazado.'); await refrescar(); },
  });
  useEffect(() => {
    if (pagos.data && pagina >= pagos.data.totalPaginas && pagina > 0) {
      setPagina(Math.max(0, pagos.data.totalPaginas - 1));
    }
  }, [pagos.data, pagina]);

  function confirmarRechazo(event: FormEvent<HTMLFormElement>, id: string) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    rechazar.mutate({ id, motivo: String(form.get('motivo') ?? '').trim() });
  }

  return <>
    <PageHeader eyebrow="Control financiero" title="Pagos por validar" />
    <section className="mx-auto grid max-w-7xl gap-4 p-5 md:p-9">
      {aviso && <p role="status" className="text-sm text-green-700">{aviso}</p>}
      {(validar.isError || rechazar.isError) && <p role="alert" className="rounded-lg bg-red-50 p-4 text-red-800">{errorMessage(validar.error || rechazar.error)}</p>}
      <ListFeedback pending={pagos.isPending} error={pagos.isError} empty={pagos.data?.contenido.length === 0} loading="Cargando pagos…" emptyMessage="No hay pagos pendientes de validación." onRetry={() => void pagos.refetch()} />
      {pagos.data?.contenido.map((p) => <article key={p.id} className="grid gap-4 rounded-xl border border-atelier-stone bg-white p-5 md:grid-cols-[1fr_auto] md:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2"><ShieldCheck className="text-atelier-accent" size={20} /><h2 className="font-semibold">{p.tipo} · {moneda.format(p.monto)}</h2></div>
          <p className="mt-2 text-sm text-neutral-600">Operación {p.numeroOperacion || 'sin número'} · {fecha.format(new Date(p.pagadoEn))}</p>
          <p className="mt-1 text-xs text-neutral-500">{p.comprobanteTipoMime} · {(p.comprobanteTamanoBytes / 1024).toFixed(1)} KB</p>
          <a href={p.comprobanteUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-atelier-accent">Abrir comprobante <ExternalLink size={14} /></a>
        </div>
        <div className="flex flex-wrap gap-2">
          <button disabled={validar.isPending || rechazar.isPending} onClick={() => validar.mutate(p.id)} className="rounded-lg bg-emerald-700 px-4 py-2 font-semibold text-white disabled:opacity-50">Validar</button>
          <button disabled={validar.isPending || rechazar.isPending} onClick={() => setRechazoId(p.id)} className="rounded-lg border border-red-700 px-4 py-2 font-semibold text-red-700 disabled:opacity-50">Rechazar</button>
        </div>
        {rechazoId === p.id && <form onSubmit={(event) => confirmarRechazo(event, p.id)} className="grid gap-2 border-t border-red-200 pt-3 md:col-span-2">
          <label className="text-sm font-semibold text-red-900">Motivo<textarea name="motivo" required maxLength={500} className="mt-1 w-full rounded-lg border border-red-200 bg-red-50 px-3 py-2" /></label>
          <div className="flex gap-2"><button disabled={rechazar.isPending} className="rounded-lg bg-red-700 px-4 py-2 font-semibold text-white disabled:opacity-50">Confirmar rechazo</button><button type="button" onClick={() => setRechazoId(null)} className="px-4 py-2 font-semibold">Cancelar</button></div>
        </form>}
      </article>)}
      {pagos.data && <Pagination page={pagos.data} onChange={setPagina} />}
    </section>
  </>;
}
