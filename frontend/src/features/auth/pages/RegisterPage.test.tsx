// @vitest-environment jsdom
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useAuth } from '../AuthContext';
import { RegisterPage } from './RegisterPage';

vi.mock('../AuthContext', () => ({ useAuth: vi.fn() }));

describe('registro con correo pendiente', () => {
  const registrar = vi.fn();
  beforeEach(() => {
    vi.clearAllMocks();
    registrar.mockResolvedValue('pending');
    vi.mocked(useAuth).mockReturnValue({ usuario: null, cargando: false, login: vi.fn(), register: registrar,
      logout: vi.fn(), sincronizarNombre: vi.fn() });
  });

  it('pide confirmar el buzón y no entra al panel tras el alta', async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><RegisterPage /></MemoryRouter>);
    await user.type(screen.getByLabelText('Nombres'), 'Ana');
    await user.type(screen.getByLabelText('Apellidos'), 'Pérez');
    await user.type(screen.getByLabelText('Correo'), 'ana@example.com');
    await user.type(screen.getByLabelText('Contraseña segura'), 'Segura1234!x');
    await user.type(screen.getByLabelText('Número de documento'), '12345678');
    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));
    await waitFor(() => expect(registrar).toHaveBeenCalled());
    expect(await screen.findByText(/Enviamos un enlace de confirmación/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Crear cuenta' })).not.toBeInTheDocument();
  });
});
