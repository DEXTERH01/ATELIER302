// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useAuth } from '../features/auth/AuthContext';
import { listarNotificaciones } from '../features/notificaciones/api/notificacionesApi';
import type { Rol } from '../types/auth';
import { App } from './App';

vi.mock('../features/auth/AuthContext', () => ({ useAuth: vi.fn() }));
vi.mock('../features/notificaciones/api/notificacionesApi', () => ({ listarNotificaciones: vi.fn() }));
vi.mock('../features/dashboard/pages/DashboardPage', () => ({ DashboardPage: () => <h1>Resumen de prueba</h1> }));
vi.mock('../features/usuarios/pages/UsersPage', () => ({ UsersPage: () => <h1>Usuarios de prueba</h1> }));
vi.mock('../features/clientes/pages/ClientsPage', () => ({ ClientsPage: () => <h1>Clientes de prueba</h1> }));

function abrir(ruta: string, rol: Rol | null) {
  vi.mocked(useAuth).mockReturnValue({
    usuario: rol ? { id: 'u-1', correo: 'ana@atelier.pe', nombreCompleto: 'Ana Rojas', rol } : null,
    cargando: false, login: vi.fn(), register: vi.fn(), logout: vi.fn(), sincronizarNombre: vi.fn(),
  });
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(<QueryClientProvider client={client}><MemoryRouter initialEntries={[ruta]}><App /></MemoryRouter></QueryClientProvider>);
}

describe('rutas y roles', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(listarNotificaciones).mockResolvedValue({ contenido: [], pagina: 0, tamano: 1, totalElementos: 0, totalPaginas: 0 });
  });

  it('envía al inicio de sesión a quien no tiene sesión', async () => {
    abrir('/dashboard', null);
    expect(await screen.findByRole('heading', { name: /iniciar sesión/i })).toBeInTheDocument();
  });

  it('redirige a un cliente fuera de una ruta administrativa y oculta el acceso', async () => {
    abrir('/usuarios', 'CLIENTE');
    expect(await screen.findByRole('heading', { name: 'Resumen de prueba' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Usuarios' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Clientes' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Manual de usuario' })).toBeInTheDocument();
  });

  it('permite clientes al encargado, pero reserva usuarios al administrador', async () => {
    abrir('/clientes', 'ENCARGADO');
    expect(await screen.findByRole('heading', { name: 'Clientes de prueba' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Clientes' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Usuarios' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Manual de usuario' })).toBeInTheDocument();
  });

  it('mantiene al especialista fuera de las rutas de gestión', async () => {
    abrir('/clientes', 'ESPECIALISTA');
    expect(await screen.findByRole('heading', { name: 'Resumen de prueba' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Clientes' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Manual de usuario' })).toBeInTheDocument();
  });

  it('permite la ruta y el enlace de usuarios al administrador', async () => {
    abrir('/usuarios', 'ADMINISTRADOR');
    expect(await screen.findByRole('heading', { name: 'Usuarios de prueba' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Usuarios' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Manual de usuario' })).toBeInTheDocument();
  });
});

