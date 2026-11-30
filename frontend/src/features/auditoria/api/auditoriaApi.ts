import { api } from '../../../lib/api/client';
import type { EventoAuditoria, Pagina } from '../../../types/domain';

export interface FiltrosAuditoria {
  q: string;
  accion: string;
  recurso: string;
  desde: string;
  hasta: string;
}

export async function listarAuditoria(pagina = 0, filtros: FiltrosAuditoria) {
  const { data } = await api.get<Pagina<EventoAuditoria>>('/auditoria', {
    params: {
      pagina,
      tamano: 30,
      q: filtros.q || undefined,
      accion: filtros.accion || undefined,
      recurso: filtros.recurso || undefined,
      desde: filtros.desde || undefined,
      hasta: filtros.hasta || undefined,
    },
  });
  return data;
}
