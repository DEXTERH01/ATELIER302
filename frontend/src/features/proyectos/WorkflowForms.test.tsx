// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Cotizacion, Proyecto } from '../../types/domain';
import { useAuth } from '../auth/AuthContext';
import * as cotizaciones from '../cotizaciones/api/cotizacionesApi';
import { ProjectCommercialPanel } from '../cotizaciones/components/ProjectCommercialPanel';
import * as propuestas from '../propuestas/api/propuestasApi';
import { ProposalsPanel } from '../propuestas/components/ProposalsPanel';
import * as tramites from '../tramites/api/tramitesApi';
import { ProceduresPanel } from '../tramites/components/ProceduresPanel';
import { obtenerExpediente } from '../asignaciones/api/ejecucionApi';
import { listarEmpleados } from '../../lib/api/directories';

vi.mock('../auth/AuthContext', () => ({ useAuth: vi.fn() }));
vi.mock('../cotizaciones/api/cotizacionesApi', () => ({ listar: vi.fn(), crear: vi.fn(), enviar: vi.fn(), renovar: vi.fn(), responder: vi.fn(), obtenerExpediente: vi.fn(), listarPagos: vi.fn(), registrarPago: vi.fn() }));
vi.mock('../propuestas/api/propuestasApi', () => ({ listar: vi.fn(), crear: vi.fn(), enviar: vi.fn(), responder: vi.fn() }));
vi.mock('../tramites/api/tramitesApi', () => ({ listar: vi.fn(), crear: vi.fn() }));
vi.mock('../asignaciones/api/ejecucionApi', () => ({ obtenerExpediente: vi.fn() }));
vi.mock('../../lib/api/directories', () => ({ listarEmpleados: vi.fn() }));

const proyecto: Proyecto = {
  id: 'pr-1', codigo: 'AT-001', clienteId: 'cl-1', cliente: 'Ana Rojas', encargadoId: null,
  encargado: null, nombre: 'Casa', descripcion: null, tipoProyecto: 'Vivienda', ubicacion: null,
  areaTerreno: null, estado: 'EN_COTIZACION', requiereTramitePublico: true,
  fechaSolicitud: '2026-11-26', fechaInicio: null, fechaFinEstimada: null, fechaCierre: null,
};
const cotizacionAceptada: Cotizacion = {
  id: 'co-1', proyectoId: proyecto.id, numero: 'CO-001', version: 1, tipo: 'INICIAL',
  subtotal: 100, impuesto: 18, total: 118, porcentajeAdelanto: 50, adelantoRequerido: 59,
  estado: 'ACEPTADA', emitidaEn: null, venceEn: null, respondidaEn: null, observacion: null,
  detalles: [{ id: 'd-1', concepto: 'Planos', descripcion: null, cantidad: 1, precioUnitario: 100, importe: 100 }],
};
function sesion(rol: 'ADMINISTRADOR' | 'CLIENTE' | 'ESPECIALISTA') {
  vi.mocked(useAuth).mockReturnValue({
    usuario: { id: 'u-1', correo: 'ana@atelier.pe', nombreCompleto: 'Ana Rojas', rol },
    cargando: false, login: vi.fn(), register: vi.fn(), logout: vi.fn(), sincronizarNombre: vi.fn(),
  });
}
function abrir(panel: React.ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(<QueryClientProvider client={client}>{panel}</QueryClientProvider>);
}

describe('formularios del flujo comercial y técnico', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(cotizaciones.listar).mockResolvedValue([]);
    vi.mocked(cotizaciones.obtenerExpediente).mockResolvedValue(null as never);
    vi.mocked(cotizaciones.listarPagos).mockResolvedValue([]);
    vi.mocked(propuestas.listar).mockResolvedValue([]);
    vi.mocked(tramites.listar).mockResolvedValue([]);
    vi.mocked(obtenerExpediente).mockResolvedValue(null as never);
  });

  it('crea una cotización con partidas e importes numéricos', async () => {
    sesion('ADMINISTRADOR');
    vi.mocked(cotizaciones.crear).mockResolvedValue(cotizacionAceptada);
    const user = userEvent.setup();
    abrir(<ProjectCommercialPanel proyecto={proyecto} />);
    await screen.findByRole('heading', { name: 'Preparar cotización' });
    await user.type(screen.getByPlaceholderText('Concepto'), 'Planos');
    await user.type(screen.getByPlaceholderText('Precio unitario'), '100');
    await user.click(screen.getByRole('button', { name: 'Guardar borrador' }));
    await waitFor(() => expect(cotizaciones.crear).toHaveBeenCalledWith('pr-1', expect.objectContaining({
      tipo: 'INICIAL', porcentajeImpuesto: 18, porcentajeAdelanto: 50,
      detalles: [expect.objectContaining({ concepto: 'Planos', cantidad: 1, precioUnitario: 100 })],
    })));
  });

  it('adjunta un comprobante con el importe y archivo elegidos por el cliente', async () => {
    sesion('CLIENTE');
    vi.mocked(cotizaciones.listar).mockResolvedValue([cotizacionAceptada]);
    vi.mocked(cotizaciones.registrarPago).mockResolvedValue({} as Awaited<ReturnType<typeof cotizaciones.registrarPago>>);
    const user = userEvent.setup();
    abrir(<ProjectCommercialPanel proyecto={{ ...proyecto, estado: 'ESPERANDO_PAGO' }} />);
    await screen.findByRole('button', { name: 'Registrar pago' });
    await user.type(screen.getByPlaceholderText('Monto'), '59');
    const archivo = new window.File(['comprobante'], 'pago.pdf', { type: 'application/pdf' });
    await user.upload(screen.getByLabelText('Comprobante PDF, JPG o PNG'), archivo);
    expect((screen.getByLabelText('Comprobante PDF, JPG o PNG') as HTMLInputElement).files?.[0]?.name).toBe('pago.pdf');
    fireEvent.submit(screen.getByRole('button', { name: 'Registrar pago' }).closest('form')!);
    await waitFor(() => expect(cotizaciones.registrarPago).toHaveBeenCalledWith('co-1', expect.any(FormData)));
    const form = vi.mocked(cotizaciones.registrarPago).mock.calls[0][1];
    expect(form.get('tipo')).toBe('ADELANTO');
    expect(form.get('monto')).toBe('59');
    expect(form.has('archivo')).toBe(true);
  });

  it('permite al especialista publicar una propuesta con archivo', async () => {
    sesion('ESPECIALISTA');
    vi.mocked(propuestas.crear).mockResolvedValue({} as Awaited<ReturnType<typeof propuestas.crear>>);
    const user = userEvent.setup();
    abrir(<ProposalsPanel proyecto={{ ...proyecto, estado: 'EN_DISENO' }} />);
    await screen.findByRole('heading', { name: 'Publicar avance de diseño' });
    const archivo = new window.File(['plano'], 'plano.pdf', { type: 'application/pdf' });
    await user.upload(screen.getByLabelText('Vista previa PDF, JPG o PNG'), archivo);
    expect((screen.getByLabelText('Vista previa PDF, JPG o PNG') as HTMLInputElement).files?.[0]?.name).toBe('plano.pdf');
    await user.type(screen.getByPlaceholderText('Descripción de la versión y cambios incluidos'), 'Plano actualizado');
    fireEvent.submit(screen.getByRole('button', { name: 'Guardar propuesta' }).closest('form')!);
    await waitFor(() => expect(propuestas.crear).toHaveBeenCalledWith('pr-1', expect.any(FormData)));
    const form = vi.mocked(propuestas.crear).mock.calls[0][1];
    expect(form.get('tipo')).toBe('ANTEPROYECTO');
    expect(form.get('descripcion')).toBe('Plano actualizado');
    expect(form.has('archivo')).toBe(true);
  });

  it('prepara un trámite público con responsable y entidad', async () => {
    sesion('ADMINISTRADOR');
    vi.mocked(listarEmpleados).mockResolvedValue({ contenido: [{ id: 'emp-1', nombreCompleto: 'Luis Pérez', cargo: 'Arquitecto', rol: 'ESPECIALISTA', disponible: true }], pagina: 0, tamano: 20, totalElementos: 1, totalPaginas: 1 } as Awaited<ReturnType<typeof listarEmpleados>>);
    vi.mocked(tramites.crear).mockResolvedValue({} as Awaited<ReturnType<typeof tramites.crear>>);
    const user = userEvent.setup();
    abrir(<ProceduresPanel proyecto={{ ...proyecto, estado: 'EXPEDIENTE_FINAL' }} />);
    await screen.findByRole('option', { name: /Luis Pérez/ });
    await user.selectOptions(screen.getByRole('combobox'), 'emp-1');
    await user.type(screen.getByPlaceholderText('Municipalidad o entidad'), 'Municipalidad de Lima');
    await user.type(screen.getByPlaceholderText('Tipo de trámite'), 'Licencia de obra');
    await user.type(screen.getByPlaceholderText('N.º de expediente externo'), 'EXP-123');
    expect(Array.from(screen.getByRole('button', { name: 'Crear trámite' }).closest('form')!.querySelectorAll(':invalid')).map(e => e.getAttribute('name'))).toEqual([]);
    await user.click(screen.getByRole('button', { name: 'Crear trámite' }));
    await waitFor(() => expect(tramites.crear).toHaveBeenCalledWith('pr-1', expect.objectContaining({
      responsableId: 'emp-1', entidad: 'Municipalidad de Lima', tipoTramite: 'Licencia de obra',
    })));
  });
});
