// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import type { Rol } from '../../../types/auth';
import { useAuth } from '../../auth/AuthContext';
import { ManualPage } from './ManualPage';

vi.mock('../../auth/AuthContext', () => ({ useAuth: vi.fn() }));

const cases: Array<[Rol, string, string]> = [
  ['CLIENTE', 'Manual del cliente', 'Registrar una solicitud'],
  ['ENCARGADO', 'Manual del encargado', 'Preparar y enviar la cotización'],
  ['ESPECIALISTA', 'Manual del especialista', 'Actualizar una tarea'],
  ['ADMINISTRADOR', 'Manual del administrador', 'Validar pagos'],
];

describe('manual por rol', () => {
  it.each(cases)('muestra únicamente la guía de %s sin credenciales', (rol, heading, step) => {
    const correo = `usuario-${rol.toLowerCase()}@example.test`;
    vi.mocked(useAuth).mockReturnValue({
      usuario: { id: 'u-1', correo, nombreCompleto: 'Usuario', rol },
      cargando: false,
      login: vi.fn(),
      register: vi.fn(),
      logout: vi.fn(),
      sincronizarNombre: vi.fn(),
    });
    render(<MemoryRouter><ManualPage /></MemoryRouter>);
    expect(screen.getByRole('heading', { name: heading })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: step })).toBeInTheDocument();
    expect(screen.queryByText(correo)).not.toBeInTheDocument();
    expect(screen.queryByText(/cuenta de demostración|contraseña/i)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /imprimir o guardar pdf/i })).toBeInTheDocument();
  });
});

