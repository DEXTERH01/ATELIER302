// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import type { Rol } from '../../../types/auth';
import { useAuth } from '../../auth/AuthContext';
import { ManualPage } from './ManualPage';

vi.mock('../../auth/AuthContext', () => ({ useAuth: vi.fn() }));

const cases: Array<[Rol, string, string, string]> = [
  ['CLIENTE', 'Manual del cliente', 'Registrar una solicitud', 'elena.rojas@atelier.demo'],
  ['ENCARGADO', 'Manual del encargado', 'Preparar y enviar la cotización', 'diego.ramirez@atelier.demo'],
  ['ESPECIALISTA', 'Manual del especialista', 'Actualizar una tarea', 'lucia.torres@atelier.demo'],
  ['ADMINISTRADOR', 'Manual del administrador', 'Validar pagos', 'admin@atelier.demo'],
];

describe('manual por rol', () => {
  it.each(cases)('muestra únicamente la guía de %s', (rol, heading, step, email) => {
    vi.mocked(useAuth).mockReturnValue({
      usuario: { id: 'u-1', correo: email, nombreCompleto: 'Usuario Demo', rol },
      cargando: false,
      login: vi.fn(),
      register: vi.fn(),
      logout: vi.fn(),
      sincronizarNombre: vi.fn(),
    });
    render(<MemoryRouter><ManualPage /></MemoryRouter>);
    expect(screen.getByRole('heading', { name: heading })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: step })).toBeInTheDocument();
    expect(screen.getByText(email)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /imprimir o guardar pdf/i })).toBeInTheDocument();
  });
});
