// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { EventoAuditoria } from '../../../types/domain';
import * as api from '../api/auditoriaApi';
import { AuditPage } from './AuditPage';

vi.mock('../api/auditoriaApi', () => ({ listarAuditoria: vi.fn() }));

const evento: EventoAuditoria = {
  id: 41,
  usuario: 'Alexandra Vega Campos',
  correo: 'admin@atelier.demo',
  tablaAfectada: 'usuarios',
  idRegistro: '7a2b9b1b-85d7-4a46-aebc-970fcad2bdd3',
  accion: 'LOGIN',
  detalle: {
    resultado: 'EXITOSO',
    origen: 'CREDENCIALES',
    ip: '192.0.2.10',
    userAgent: 'Navegador de prueba',
  },
  creadoEn: '2026-11-29T15:22:39Z',
};

const pagina = { contenido: [evento], pagina: 0, tamano: 30, totalElementos: 1, totalPaginas: 1 };

function abrir() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <AuditPage />
    </QueryClientProvider>,
  );
}

describe('auditoría administrativa', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(api.listarAuditoria).mockResolvedValue(pagina);
  });

  it('presenta un resumen legible y separa el detalle técnico', async () => {
    const user = userEvent.setup();
    abrir();
    const botonesDetalle = await screen.findAllByRole('button', { name: 'Ver detalle del evento 41' });
    expect((await screen.findAllByText('Inicio de sesión')).length).toBeGreaterThan(1);
    expect(screen.queryByText('Navegador de prueba')).not.toBeInTheDocument();
    await user.click(botonesDetalle[0]);
    expect(screen.getByRole('dialog', { name: 'Detalle de auditoría' })).toBeInTheDocument();
    expect(screen.getByText('Navegador de prueba')).toBeInTheDocument();
    expect(screen.getByText(evento.idRegistro!)).toBeInTheDocument();
  });

  it('envía al servidor los filtros aplicados', async () => {
    const user = userEvent.setup();
    abrir();
    await screen.findByText('1 evento encontrado');
    await user.type(screen.getByLabelText('Usuario, correo, recurso o ID'), 'alexandra');
    await user.selectOptions(screen.getByLabelText('Acción'), 'LOGIN');
    await user.click(screen.getByRole('button', { name: 'Aplicar filtros' }));
    await waitFor(() =>
      expect(api.listarAuditoria).toHaveBeenLastCalledWith(0, {
        q: 'alexandra',
        accion: 'LOGIN',
        recurso: '',
        desde: '',
        hasta: '',
      }),
    );
  });
});
