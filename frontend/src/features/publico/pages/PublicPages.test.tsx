// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useAuth } from '../../auth/AuthContext';
import { HomePage, PublicLayout } from './PublicPages';

vi.mock('../../auth/AuthContext', () => ({ useAuth: vi.fn() }));

describe('navegación pública adaptable', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useAuth).mockReturnValue({
      usuario: null, cargando: false, login: vi.fn(), register: vi.fn(), logout: vi.fn(), sincronizarNombre: vi.fn(),
    });
  });

  it('abre y cierra el menú compacto mediante controles accesibles', async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><Routes><Route element={<PublicLayout />}><Route index element={<HomePage />} /></Route></Routes></MemoryRouter>);
    const boton = screen.getByRole('button', { name: 'Abrir navegación' });
    const menu = document.getElementById('menu-publico');
    expect(boton).toHaveAttribute('aria-expanded', 'false');
    expect(menu).toHaveClass('hidden');
    await user.click(boton);
    expect(screen.getByRole('button', { name: 'Cerrar navegación' })).toHaveAttribute('aria-expanded', 'true');
    expect(menu).toHaveClass('grid');
    await user.keyboard('{Escape}');
    expect(screen.getByRole('button', { name: 'Abrir navegación' })).toHaveAttribute('aria-expanded', 'false');
  });

  it('ofrece acciones principales que ocupan el ancho móvil y se compactan desde tablet', () => {
    render(<MemoryRouter><Routes><Route element={<PublicLayout />}><Route index element={<HomePage />} /></Route></Routes></MemoryRouter>);
    expect(screen.getByRole('link', { name: 'Iniciar un proyecto' })).toHaveClass('w-full', 'sm:w-auto');
    expect(screen.getByRole('heading', { level: 1 })).toHaveClass('text-[clamp(2.35rem,10vw,4.5rem)]');
  });
});
