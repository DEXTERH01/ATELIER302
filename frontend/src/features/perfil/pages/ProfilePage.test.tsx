// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useAuth } from '../../auth/AuthContext';
import { actualizarPerfil, obtenerPerfil } from '../api/perfilApi';
import { ProfilePage } from './ProfilePage';

vi.mock('../../auth/AuthContext', () => ({ useAuth: vi.fn() }));
vi.mock('../api/perfilApi', () => ({ obtenerPerfil: vi.fn(), actualizarPerfil: vi.fn() }));

const usuario = {
  id: 'usuario-1', correo: 'cliente@atelier.pe', nombres: 'Ana', apellidos: 'Rojas',
  telefono: '999111222', rol: 'CLIENTE', activo: true, ultimoAcceso: null,
  correoPendiente: false, correoVerificadoEn: null,
};

describe('ProfilePage', () => {
  const sincronizarNombre = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useAuth).mockReturnValue({
      usuario: { id: usuario.id, correo: usuario.correo, nombreCompleto: 'Ana Rojas', rol: 'CLIENTE' },
      cargando: false, login: vi.fn(), register: vi.fn(), logout: vi.fn(), sincronizarNombre,
    });
    vi.mocked(obtenerPerfil).mockResolvedValue(usuario);
    vi.mocked(actualizarPerfil).mockResolvedValue({ ...usuario, nombres: 'María', telefono: null });
  });

  it('guarda los datos editables y actualiza el nombre mostrado en la sesión', async () => {
    const user = userEvent.setup();
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(<QueryClientProvider client={queryClient}><ProfilePage /></QueryClientProvider>);

    const nombres = await screen.findByLabelText('Nombres');
    expect(screen.queryByText('cliente@atelier.pe')).not.toBeInTheDocument();
    await user.clear(nombres);
    await user.type(nombres, 'María');
    await user.clear(screen.getByLabelText('Teléfono'));
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }));

    await waitFor(() => expect(actualizarPerfil).toHaveBeenCalledWith({
      nombres: 'María', apellidos: 'Rojas', telefono: null,
    }));
    await waitFor(() => expect(sincronizarNombre).toHaveBeenCalledWith('María Rojas'));
    expect(screen.getByText('Perfil actualizado.')).toBeInTheDocument();
  });
});

