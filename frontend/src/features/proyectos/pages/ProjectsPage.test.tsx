// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useAuth } from '../../auth/AuthContext';
import * as api from '../api/proyectosApi';
import { ProjectsPage } from './ProjectsPage';

vi.mock('../../auth/AuthContext', () => ({ useAuth: vi.fn() }));
vi.mock('../api/proyectosApi', () => ({ listar: vi.fn(), crear: vi.fn() }));

const paginaVacia = { contenido: [], pagina: 0, tamano: 20, totalElementos: 0, totalPaginas: 0 };

describe('solicitud de proyecto', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useAuth).mockReturnValue({
      usuario: { id: 'cliente-1', correo: 'cliente@atelier.pe', nombreCompleto: 'Ana Rojas', rol: 'CLIENTE' },
      cargando: false, login: vi.fn(), register: vi.fn(), logout: vi.fn(), sincronizarNombre: vi.fn(),
    });
    vi.mocked(api.listar).mockResolvedValue(paginaVacia);
    vi.mocked(api.crear).mockResolvedValue({} as Awaited<ReturnType<typeof api.crear>>);
  });

  it('envía la solicitud del cliente y actualiza el listado', async () => {
    const user = userEvent.setup();
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(<QueryClientProvider client={client}><MemoryRouter><ProjectsPage /></MemoryRouter></QueryClientProvider>);
    expect(await screen.findByText('Todavía no hay proyectos.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Nuevo proyecto' }));
    expect(screen.queryByLabelText('Cliente')).not.toBeInTheDocument();
    await user.type(screen.getByLabelText('Nombre'), 'Casa Miraflores');
    await user.type(screen.getByLabelText('Tipo de proyecto'), 'Vivienda');
    await user.click(screen.getByLabelText('Requiere trámite público'));
    await user.click(screen.getByRole('button', { name: 'Registrar proyecto' }));
    await waitFor(() => expect(vi.mocked(api.crear).mock.calls[0]?.[0]).toEqual(expect.objectContaining({
      nombre: 'Casa Miraflores', tipoProyecto: 'Vivienda', requiereTramitePublico: true,
      clienteId: undefined, encargadoId: undefined,
    })));
    await waitFor(() => expect(api.listar).toHaveBeenCalledTimes(2));
    expect(screen.queryByRole('heading', { name: 'Registrar solicitud' })).not.toBeInTheDocument();
  });
});
