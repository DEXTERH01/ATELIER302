import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, CheckCheck, CircleAlert, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../../../components/layout/PageHeader';
import { ListFeedback } from '../../../components/ui/ListFeedback';
import { Pagination } from '../../../components/ui/Pagination';
import type { TipoNotificacion } from '../../../types/domain';
import {
  listarNotificaciones,
  marcarNotificacionLeida,
  marcarTodasLeidas,
} from '../api/notificacionesApi';

const fecha = new Intl.DateTimeFormat('es-PE', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'America/Lima',
});

const etiqueta: Record<TipoNotificacion, string> = {
  INFORMATIVA: 'Información',
  ACCION: 'Acción requerida',
  ALERTA: 'Alerta',
  VENCIMIENTO: 'Vencimiento',
};

export function NotificationsPage() {
  const [pagina, setPagina] = useState(0);
  const queryClient = useQueryClient();
  const bandeja = useQuery({
    queryKey: ['notificaciones', pagina],
    queryFn: () => listarNotificaciones({ pagina, tamano: 20 }),
  });
  const refrescar = () => queryClient.invalidateQueries({ queryKey: ['notificaciones'] });
  const leer = useMutation({ mutationFn: marcarNotificacionLeida, onSuccess: refrescar });
  const leerTodas = useMutation({ mutationFn: marcarTodasLeidas, onSuccess: refrescar });
  const hayNotificaciones = (bandeja.data?.totalElementos ?? 0) > 0;

  return (
    <>
      <PageHeader eyebrow="Actividad" title="Notificaciones" />
      <section className="mx-auto max-w-5xl p-5 md:p-9">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-neutral-600">
            Cambios y acciones relevantes de tus proyectos.
          </p>
          <button
            type="button"
            disabled={!hayNotificaciones || leerTodas.isPending}
            onClick={() => leerTodas.mutate()}
            className="inline-flex items-center gap-2 rounded-lg border border-atelier-stone bg-white px-4 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50"
          >
            <CheckCheck size={17} />
            Marcar todas como leídas
          </button>
        </div>

        <ListFeedback pending={bandeja.isPending} error={bandeja.isError} empty={bandeja.data?.contenido.length === 0} loading="Cargando notificaciones…" emptyMessage="No tienes notificaciones todavía." onRetry={() => void bandeja.refetch()} />
        {bandeja.data && (
          <div className="grid gap-3">
            {bandeja.data.contenido.map((notificacion) => (
              <article
                key={notificacion.id}
                className={`rounded-xl border p-5 shadow-sm ${
                  notificacion.leida
                    ? 'border-atelier-stone bg-white'
                    : 'border-atelier-accent/40 bg-amber-50/50'
                }`}
              >
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 rounded-full bg-white p-2 text-atelier-accent shadow-sm">
                    {notificacion.tipo === 'ALERTA' || notificacion.tipo === 'VENCIMIENTO' ? (
                      <CircleAlert size={18} />
                    ) : (
                      <Bell size={18} />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-atelier-accent">
                          {etiqueta[notificacion.tipo]}
                        </p>
                        <h2 className="mt-1 font-semibold text-atelier-ink">{notificacion.titulo}</h2>
                      </div>
                      <time className="text-xs text-neutral-500" dateTime={notificacion.creadaEn}>
                        {fecha.format(new Date(notificacion.creadaEn))}
                      </time>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-neutral-700">{notificacion.mensaje}</p>
                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      {notificacion.proyectoId && (
                        <Link
                          to={`/proyectos/${notificacion.proyectoId}`}
                          className="inline-flex items-center gap-1 text-sm font-semibold text-atelier-accent hover:underline"
                          onClick={() => {
                            if (!notificacion.leida) leer.mutate(notificacion.id);
                          }}
                        >
                          Abrir proyecto <ExternalLink size={14} />
                        </Link>
                      )}
                      {!notificacion.leida && (
                        <button
                          type="button"
                          disabled={leer.isPending}
                          onClick={() => leer.mutate(notificacion.id)}
                          className="text-sm font-medium text-neutral-600 hover:text-atelier-ink disabled:opacity-50"
                        >
                          Marcar como leída
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
        {bandeja.data && <Pagination page={bandeja.data} onChange={setPagina} />}
      </section>
    </>
  );
}
