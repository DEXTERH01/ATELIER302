import { api } from '../../../lib/api/client';
import type { Pago, Pagina } from '../../../types/domain';

export const listarPendientes = (pagina = 0) => api.get<Pagina<Pago>>('/pagos/pendientes', { params: { pagina, tamano: 20 } }).then((r) => r.data);
export const validar = (id: string) => api.post<Pago>(`/pagos/${id}/validar`).then((r) => r.data);
export const rechazar = (id: string, motivo: string) =>
  api.post<Pago>(`/pagos/${id}/rechazar`, { motivo }).then((r) => r.data);
