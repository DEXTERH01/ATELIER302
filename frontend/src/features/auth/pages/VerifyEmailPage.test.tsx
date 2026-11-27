// @vitest-environment jsdom
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { resendVerification, verifyEmail } from '../api/authApi';
import { VerifyEmailPage } from './VerifyEmailPage';

vi.mock('../api/authApi', () => ({ verifyEmail: vi.fn(), resendVerification: vi.fn() }));

describe('confirmación de correo', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(verifyEmail).mockResolvedValue(undefined);
    vi.mocked(resendVerification).mockResolvedValue(undefined);
  });

  it('requiere una acción explícita antes de consumir el enlace', async () => {
    const user = userEvent.setup();
    render(<MemoryRouter initialEntries={['/verificar-correo#token=token-123']}><VerifyEmailPage /></MemoryRouter>);
    expect(verifyEmail).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Confirmar mi correo' }));
    await waitFor(() => expect(verifyEmail).toHaveBeenCalledWith('token-123'));
    expect(await screen.findByText(/Correo confirmado/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'iniciar sesión' })).toHaveAttribute('href', '/login');
  });

  it('permite solicitar otro enlace sin revelar el estado de la cuenta', async () => {
    const user = userEvent.setup();
    render(<MemoryRouter initialEntries={['/verificar-correo']}><VerifyEmailPage /></MemoryRouter>);
    await user.type(screen.getByLabelText('Reenviar enlace a mi correo'), 'ana@example.com');
    await user.click(screen.getByRole('button', { name: 'Reenviar' }));
    await waitFor(() => expect(resendVerification).toHaveBeenCalledWith('ana@example.com'));
    expect(screen.getByText('Si la cuenta está pendiente, enviaremos otro enlace.')).toBeInTheDocument();
  });
});
