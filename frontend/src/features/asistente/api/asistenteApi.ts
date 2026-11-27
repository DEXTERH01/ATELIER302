import { api } from '../../../lib/api/client';

export type MensajeAsistente = {
  rol: 'user' | 'assistant';
  contenido: string;
};

export async function consultarAsistente(mensajes: MensajeAsistente[], rutaActual: string) {
  const { data } = await api.post<{ respuesta: string }>('/asistente/chat', { mensajes, rutaActual });
  return data.respuesta;
}
