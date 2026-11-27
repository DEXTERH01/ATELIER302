// @vitest-environment jsdom
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { consultarAsistente } from '../../features/asistente/api/asistenteApi';
import { useAuth } from '../../features/auth/AuthContext';
import { HelpChatbot } from './HelpChatbot';

vi.mock('../../features/asistente/api/asistenteApi', () => ({ consultarAsistente: vi.fn() }));
vi.mock('../../features/auth/AuthContext', () => ({ useAuth: vi.fn() }));

const authBase = { cargando: false, login: vi.fn(), register: vi.fn(), logout: vi.fn(), sincronizarNombre: vi.fn() };

describe('asistente de ayuda', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useAuth).mockReturnValue({ ...authBase, usuario: null });
  });

  it('ofrece orientación inmediata a visitantes sin consumir la API', async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><HelpChatbot /></MemoryRouter>);

    await user.click(screen.getByRole('button', { name: 'Abrir asistente de ayuda' }));
    await user.click(screen.getByRole('button', { name: '¿Cómo inicio un proyecto?' }));

    expect(await screen.findByText(/Crea tu cuenta de cliente/)).toBeInTheDocument();
    expect(consultarAsistente).not.toHaveBeenCalled();
  });

  it('envía preguntas personalizadas con contexto de ruta para usuarios autenticados', async () => {
    vi.mocked(useAuth).mockReturnValue({
      ...authBase,
      usuario: { id: '1', correo: 'cliente@example.com', nombreCompleto: 'Cliente Demo', rol: 'CLIENTE' },
    });
    vi.mocked(consultarAsistente).mockResolvedValue('Abre tu proyecto y revisa la propuesta vigente.');
    const user = userEvent.setup();
    render(<MemoryRouter initialEntries={['/proyectos']}><HelpChatbot /></MemoryRouter>);

    await user.click(screen.getByRole('button', { name: 'Abrir asistente de ayuda' }));
    await user.type(screen.getByLabelText('Escribe tu pregunta'), '¿Dónde reviso mi propuesta?');
    await user.click(screen.getByRole('button', { name: 'Enviar pregunta' }));

    await waitFor(() => expect(consultarAsistente).toHaveBeenCalledWith(
      expect.arrayContaining([{ rol: 'user', contenido: '¿Dónde reviso mi propuesta?' }]),
      '/proyectos',
    ));
    expect(await screen.findByText('Abre tu proyecto y revisa la propuesta vigente.')).toBeInTheDocument();
  });
});
