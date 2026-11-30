import { api } from '../../../lib/api/client';
import type { DashboardResumen } from '../../../types/domain';

export interface RiesgoProyecto {
  proyectoId: string;
  codigo: string;
  nombre: string;
  probabilidad: number;
  nivel: 'BAJO' | 'MEDIO' | 'ALTO';
  factores: string[];
}

export interface PuntoMensual {
  periodo: string;
  solicitudes: number;
  ingresos: number;
  estimado: boolean;
}

export interface AnaliticaResumen {
  demostracion: boolean;
  riesgo: {
    disponible: boolean;
    algoritmo: 'REGRESION_LOGISTICA';
    origen: 'REAL' | 'SINTETICO_DEMO';
    muestras: number;
    exactitudValidacion: number | null;
    mensaje: string;
    proyectos: RiesgoProyecto[];
  };
  pronostico: {
    disponible: boolean;
    algoritmo: 'REGRESION_LINEAL';
    origen: 'REAL' | 'SINTETICO_DEMO';
    mesesHistoricos: number;
    r2Solicitudes: number | null;
    r2Ingresos: number | null;
    mensaje: string;
    historico: PuntoMensual[];
    proyeccion: PuntoMensual[];
  };
  generadoEn: string;
}

export async function obtenerResumen() {
  return (await api.get<DashboardResumen>('/dashboard/resumen')).data;
}

export async function obtenerAnalitica() {
  return (await api.get<AnaliticaResumen>('/analitica/resumen')).data;
}
