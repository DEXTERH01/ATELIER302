// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Pago } from '../../../types/domain';
import * as api from '../api/pagosApi';
import { PaymentsPage } from './PaymentsPage';

vi.mock('../api/pagosApi', () => ({ listarPendientes: vi.fn(), validar: vi.fn(), rechazar: vi.fn() }));

const pago: Pago = {
  id: 'p-1', cotizacionId: 'c-1', tipo: 'ADELANTO', metodo: 'TRANSFERENCIA', monto: 500,
  moneda: 'PEN', numeroOperacion: 'OP-7', comprobanteUrl: '/archivo.pdf', comprobantePublicId: 'file-1',
  comprobanteTipoMime: 'application/pdf', comprobanteTamanoBytes: 1024, comprobanteCategoria: 'PAGO',
  estado: 'PENDIENTE', motivoRechazo: null, validadoPor: null, validador: null,
  pagadoEn: '2026-11-26T12:00:00Z', validadoEn: null,
};
const pagina = (contenido: Pago[]) => ({ contenido, pagina: 0, tamano: 20, totalElementos: contenido.length, totalPaginas: contenido.length ? 1 : 0 });
function abrir() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(<QueryClientProvider client={client}><PaymentsPage /></QueryClientProvider>);
}

describe('validación de pagos', () => {
  beforeEach(() => { vi.clearAllMocks(); vi.mocked(api.validar).mockResolvedValue(pago); vi.mocked(api.rechazar).mockResolvedValue(pago); });

  it('muestra la espera y luego el estado vacío de la consulta', async () => {
    let resolver!: (value: ReturnType<typeof pagina>) => void;
    vi.mocked(api.listarPendientes).mockReturnValue(new Promise((resolve) => { resolver = resolve; }));
    abrir();
    expect(screen.getByText('Cargando pagos…')).toBeInTheDocument();
    resolver(pagina([]));
    expect(await screen.findByText('No hay pagos pendientes de validación.')).toBeInTheDocument();
  });

  it('valida un pago y refresca los pendientes', async () => {
    vi.mocked(api.listarPendientes).mockResolvedValueOnce(pagina([pago])).mockResolvedValue(pagina([]));
    const user = userEvent.setup();
    abrir();
    await screen.findByText(/Operación OP-7/);
    await user.click(screen.getByRole('button', { name: 'Validar' }));
    await waitFor(() => expect(vi.mocked(api.validar).mock.calls[0]?.[0]).toBe('p-1'));
    expect(await screen.findByText('Pago validado.')).toBeInTheDocument();
    expect(await screen.findByText('No hay pagos pendientes de validación.')).toBeInTheDocument();
  });

  it('exige un motivo y lo envía al rechazar', async () => {
    vi.mocked(api.listarPendientes).mockResolvedValue(pagina([pago]));
    const user = userEvent.setup();
    abrir();
    await screen.findByText(/Operación OP-7/);
    await user.click(screen.getByRole('button', { name: 'Rechazar' }));
    await user.click(screen.getByRole('button', { name: 'Confirmar rechazo' }));
    expect(api.rechazar).not.toHaveBeenCalled();
    await user.type(screen.getByLabelText('Motivo'), 'Comprobante ilegible');
    await user.click(screen.getByRole('button', { name: 'Confirmar rechazo' }));
    await waitFor(() => expect(api.rechazar).toHaveBeenCalledWith('p-1', 'Comprobante ilegible'));
  });

  it('muestra error y permite reintentar la consulta', async () => {
    vi.mocked(api.listarPendientes).mockRejectedValueOnce(new Error('Sin red')).mockResolvedValue(pagina([]));
    const user = userEvent.setup();
    abrir();
    const retry = await screen.findByRole('button', { name: /reintentar/i });
    await user.click(retry);
    expect(await screen.findByText('No hay pagos pendientes de validación.')).toBeInTheDocument();
    expect(api.listarPendientes).toHaveBeenCalledTimes(2);
  });
});
