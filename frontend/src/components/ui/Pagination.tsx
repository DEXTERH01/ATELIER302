import type { Pagina } from '../../types/domain';

type PageInfo = Pick<Pagina<unknown>, 'pagina' | 'tamano' | 'totalElementos' | 'totalPaginas'>;

export function Pagination({ page, onChange }: { page: PageInfo; onChange: (page: number) => void }) {
  if (page.totalPaginas <= 1 || page.pagina >= page.totalPaginas) return null;
  const desde = page.pagina * page.tamano + 1;
  const hasta = Math.min((page.pagina + 1) * page.tamano, page.totalElementos);
  return <nav aria-label="Paginación" className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-atelier-stone bg-white px-4 py-3 text-sm">
    <span className="text-neutral-600">{desde}–{hasta} de {page.totalElementos} · Página {page.pagina + 1} de {page.totalPaginas}</span>
    <div className="flex gap-2">
      <button type="button" disabled={page.pagina === 0} onClick={() => onChange(page.pagina - 1)} className="rounded-md border border-atelier-stone px-3 py-2 font-medium disabled:opacity-40">Anterior</button>
      <button type="button" disabled={page.pagina + 1 >= page.totalPaginas} onClick={() => onChange(page.pagina + 1)} className="rounded-md border border-atelier-stone px-3 py-2 font-medium disabled:opacity-40">Siguiente</button>
    </div>
  </nav>;
}
