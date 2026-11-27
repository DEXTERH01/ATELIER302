import { api } from '../../../lib/api/client';
import type { Notificacion, Pagina } from '../../../types/domain';

interface ListarOpciones {
  soloNoLeidas?: boolean;
  pagina?: number;
  tamano?: number;
}

export async function listarNotificaciones(opciones: ListarOpciones = {}) {
  const { data } = await api.get<Pagina<Notificacion>>('/notificaciones', {
    params: {
      soloNoLeidas: opciones.soloNoLeidas ?? false,
      pagina: opciones.pagina ?? 0,
      tamano: opciones.tamano ?? 30,
    },
  });
  return data;
}

export async function marcarNotificacionLeida(id: string) {
  const { data } = await api.patch<Notificacion>(`/notificaciones/${id}/leer`);
  return data;
}

export async function marcarTodasLeidas() {
  await api.patch('/notificaciones/leer-todas');
}
