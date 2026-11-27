// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  listarNotificaciones,
  marcarNotificacionLeida,
  marcarTodasLeidas,
} from '../api/notificacionesApi';
import { NotificationsPage } from './NotificationsPage';

vi.mock('../api/notificacionesApi', () => ({
  listarNotificaciones: vi.fn(),
  marcarNotificacionLeida: vi.fn(),
  marcarTodasLeidas: vi.fn(),
}));

const pagina = {
  contenido: [
    {
      id: 'notif-1',
      proyectoId: 'proyecto-1',
      titulo: 'Cotización pendiente',
      mensaje: 'La cotización está lista para tu revisión',
      tipo: 'ACCION' as const,
      leida: false,
      creadaEn: '2026-11-23T15:30:00Z',
      leidaEn: null,
    },
  ],
  pagina: 0,
  tamano: 20,
  totalElementos: 1,
  totalPaginas: 1,
};

function renderizar() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <NotificationsPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('NotificationsPage', () => {
  beforeEach(() => {
    vi.mocked(listarNotificaciones).mockResolvedValue(pagina);
    vi.mocked(marcarNotificacionLeida).mockResolvedValue({ ...pagina.contenido[0], leida: true });
    vi.mocked(marcarTodasLeidas).mockResolvedValue(undefined);
  });

  it('muestra la actividad y permite marcar una notificación como leída', async () => {
    const user = userEvent.setup();
    renderizar();

    expect(await screen.findByText('Cotización pendiente')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /abrir proyecto/i })).toHaveAttribute(
      'href',
      '/proyectos/proyecto-1',
    );

    await user.click(screen.getByRole('button', { name: 'Marcar como leída' }));
    expect(vi.mocked(marcarNotificacionLeida).mock.calls[0]?.[0]).toBe('notif-1');
  });
});
