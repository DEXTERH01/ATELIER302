import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Layers3 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { PageHeader } from '../../../components/layout/PageHeader';
import { ListFeedback } from '../../../components/ui/ListFeedback';
import { Pagination } from '../../../components/ui/Pagination';
import * as api from '../api/especialidadesApi';

const campo = 'rounded-lg border border-atelier-stone bg-white px-3 py-2.5';
const tamano = 20;

export function SpecialtiesPage() {
  const qc = useQueryClient();
  const [pagina, setPagina] = useState(0);
  const lista = useQuery({ queryKey: ['especialidades'], queryFn: api.listar });
  const refrescar = async () => qc.invalidateQueries({ queryKey: ['especialidades'] });
  const crear = useMutation({ mutationFn: api.crear, onSuccess: refrescar });
  const actualizar = useMutation({
    mutationFn: ({ id, ...input }: { id: number; nombre: string; descripcion?: string; activa: boolean }) => api.actualizar(id, input),
    onSuccess: refrescar,
  });
  const total = lista.data?.length ?? 0;
  const paginaInfo = { pagina, tamano, totalElementos: total, totalPaginas: Math.ceil(total / tamano) };

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    crear.mutate({ nombre: String(values.get('nombre')), descripcion: String(values.get('descripcion') || '') || undefined }, {
      onSuccess: () => form.reset(),
    });
  }

  return <>
    <PageHeader eyebrow="Configuración técnica" title="Especialidades" />
    <section className="mx-auto grid max-w-6xl gap-5 p-5 md:p-9 lg:grid-cols-[1fr_360px]">
      <div className="grid content-start gap-3">
        {lista.data?.slice(pagina * tamano, (pagina + 1) * tamano).map((especialidad) => <article key={especialidad.id} className="flex items-center gap-4 rounded-xl border border-atelier-stone bg-white p-4">
          <span className="rounded-lg bg-atelier-paper p-2 text-atelier-accent"><Layers3 /></span>
          <div className="flex-1"><h2 className="font-semibold">{especialidad.nombre}</h2><p className="text-sm text-neutral-600">{especialidad.descripcion || 'Sin descripción'}</p></div>
          <button disabled={actualizar.isPending} onClick={() => actualizar.mutate({ ...especialidad, descripcion: especialidad.descripcion || undefined, activa: !especialidad.activa })} className={`rounded-full px-3 py-1 text-xs font-semibold disabled:opacity-50 ${especialidad.activa ? 'bg-emerald-100 text-emerald-800' : 'bg-neutral-200 text-neutral-700'}`}>{especialidad.activa ? 'Activa' : 'Inactiva'}</button>
        </article>)}
        <ListFeedback pending={lista.isPending} error={lista.isError} empty={lista.data?.length === 0} loading="Cargando especialidades…" emptyMessage="Todavía no hay especialidades." onRetry={() => void lista.refetch()} />
        {actualizar.isError && <p role="alert" className="rounded-lg bg-red-50 p-4 text-red-800">No se pudo actualizar la especialidad.</p>}
        {lista.data && <Pagination page={paginaInfo} onChange={setPagina} />}
      </div>
      <form onSubmit={submit} className="grid content-start gap-3 rounded-xl border border-atelier-stone bg-white p-5">
        <h2 className="text-lg font-semibold">Nueva especialidad</h2>
        <input name="nombre" required maxLength={80} placeholder="Nombre" aria-label="Nombre de especialidad" className={campo} />
        <textarea name="descripcion" maxLength={250} placeholder="Descripción" aria-label="Descripción de especialidad" className={campo} />
        {crear.isError && <p role="alert" className="text-sm text-red-700">No se pudo crear; verifica que el nombre sea único.</p>}
        <button disabled={crear.isPending} className="rounded-lg bg-atelier-accent px-4 py-2.5 font-semibold text-white disabled:opacity-50">{crear.isPending ? 'Guardando…' : 'Crear especialidad'}</button>
      </form>
    </section>
  </>;
}
