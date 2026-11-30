// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Rol } from '../../../types/auth';
import { useAuth } from '../../auth/AuthContext';
import * as api from '../api/dashboardApi';
import * as proyectosApi from '../../proyectos/api/proyectosApi';
import type { AnaliticaResumen } from '../api/dashboardApi';
import { DashboardPage } from './DashboardPage';

vi.mock('../../auth/AuthContext', () => ({ useAuth: vi.fn() }));
vi.mock('../api/dashboardApi', () => ({ obtenerResumen: vi.fn(), obtenerAnalitica: vi.fn() }));
vi.mock('../../proyectos/api/proyectosApi', () => ({ listar: vi.fn() }));

const resumen = {
  totalProyectos: 20,
  requerimientosPendientes: 3,
  totalClientes: 6,
  porEstado: { EN_DISENO: 4, COTIZACION_ENVIADA: 2 },
};

const analitica: AnaliticaResumen = {
  demostracion: true,
  generadoEn: '2026-11-30T13:00:00-05:00',
  riesgo: {
    disponible: true,
    algoritmo: 'REGRESION_LOGISTICA',
    origen: 'SINTETICO_DEMO',
    muestras: 60,
    exactitudValidacion: 0.91,
    mensaje: 'Resultado experimental.',
    proyectos: [
      { proyectoId: 'p-19', codigo: 'PROY-2026-0019', nombre: 'Centro Creativo Montes', probabilidad: 0.82, nivel: 'ALTO', factores: ['1 tarea bloqueada'] },
      { proyectoId: 'p-20', codigo: 'PROY-2026-0020', nombre: 'Sede Montes', probabilidad: 0.44, nivel: 'MEDIO', factores: ['Sin señales críticas'] },
      { proyectoId: 'p-7', codigo: 'PROY-2026-0007', nombre: 'Casa Quinteros', probabilidad: 0.18, nivel: 'BAJO', factores: ['Sin señales críticas'] },
    ],
  },
  pronostico: {
    disponible: true,
    algoritmo: 'REGRESION_LINEAL',
    origen: 'SINTETICO_DEMO',
    mesesHistoricos: 36,
    r2Solicitudes: 0.78,
    r2Ingresos: 0.89,
    mensaje: 'Pronóstico demostrativo.',
    historico: [
      { periodo: '2026-09-01', solicitudes: 9, ingresos: 42000, estimado: false },
      { periodo: '2026-10-01', solicitudes: 11, ingresos: 44800, estimado: false },
    ],
    proyeccion: [
      { periodo: '2026-11-01', solicitudes: 12, ingresos: 46500, estimado: true },
      { periodo: '2026-12-01', solicitudes: 12, ingresos: 47800, estimado: true },
      { periodo: '2027-01-01', solicitudes: 13, ingresos: 49100, estimado: true },
    ],
  },
};

function abrir(rol: Rol) {
  vi.mocked(useAuth).mockReturnValue({
    usuario: { id: 'u-1', correo: 'usuario@atelier.demo', nombreCompleto: 'Alexandra Vega', rol },
    cargando: false, login: vi.fn(), register: vi.fn(), logout: vi.fn(), sincronizarNombre: vi.fn(),
  });
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(<QueryClientProvider client={client}><MemoryRouter><DashboardPage /></MemoryRouter></QueryClientProvider>);
}

describe('dashboard por rol', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(api.obtenerResumen).mockResolvedValue(resumen);
    vi.mocked(api.obtenerAnalitica).mockResolvedValue(analitica);
    vi.mocked(proyectosApi.listar).mockResolvedValue({ contenido: [], pagina: 0, tamano: 6, totalElementos: 0, totalPaginas: 0 });
  });

  it('muestra al administrador indicadores, riesgo, tendencia y accesos directos', async () => {
    abrir('ADMINISTRADOR');

    expect(await screen.findByText('Indicadores principales')).toBeInTheDocument();
    expect(screen.queryByText(/datos demo/i)).not.toBeInTheDocument();
    expect(await screen.findByText('Centro Creativo Montes')).toBeInTheDocument();
    expect(screen.getByText('82% · ALTO')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /proyectos estables/ })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /tendencia de solicitudes/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /revisar pagos/i })).toHaveAttribute('href', '/pagos');
    expect(screen.getByRole('link', { name: /gestionar usuarios/i })).toHaveAttribute('href', '/usuarios');
  });

  it('ofrece al encargado accesos operativos sin administración de usuarios', async () => {
    abrir('ENCARGADO');

    expect(await screen.findByText('Indicadores principales')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /gestionar proyectos/i })).toHaveAttribute('href', '/proyectos');
    expect(screen.getByRole('link', { name: /revisar clientes/i })).toHaveAttribute('href', '/clientes');
    expect(screen.queryByRole('link', { name: /gestionar usuarios/i })).not.toBeInTheDocument();
  });

  it('conserva el panel básico para cliente sin solicitar analítica', async () => {
    abrir('CLIENTE');

    expect(await screen.findByText('Mis proyectos')).toBeInTheDocument();
    expect(screen.queryByText('Indicadores principales')).not.toBeInTheDocument();
    expect(api.obtenerAnalitica).not.toHaveBeenCalled();
  });
});
