// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useAuth } from '../../auth/AuthContext';
import { HomePage, PublicLayout, ServicesPage } from './PublicPages';

vi.mock('../../auth/AuthContext', () => ({ useAuth: vi.fn() }));

describe('navegación pública adaptable', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.sessionStorage.clear();
    vi.mocked(useAuth).mockReturnValue({
      usuario: null, cargando: false, login: vi.fn(), register: vi.fn(), logout: vi.fn(), sincronizarNombre: vi.fn(),
    });
  });

  it('presenta la marca una vez por sesión y permite omitir la animación', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<MemoryRouter><HomePage /></MemoryRouter>);
    expect(screen.getByLabelText('Presentación de ATELIER 302')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Omitir introducción' }));
    expect(screen.queryByLabelText('Presentación de ATELIER 302')).not.toBeInTheDocument();
    expect(window.sessionStorage.getItem('atelier-brand-intro-seen')).toBe('true');

    unmount();
    render(<MemoryRouter><HomePage /></MemoryRouter>);
    expect(screen.queryByLabelText('Presentación de ATELIER 302')).not.toBeInTheDocument();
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
    expect(screen.getByRole('heading', { level: 1 })).toHaveClass('text-[clamp(2.5rem,10vw,4.75rem)]');
    expect(screen.getByRole('heading', { name: 'Residencia · Anteproyecto' })).toBeInTheDocument();
  });

  it('presenta el portafolio referencial en Servicios y no en Inicio', () => {
    const { unmount } = render(<MemoryRouter><HomePage /></MemoryRouter>);
    expect(screen.queryByRole('heading', { name: 'Del plano al modelo coordinado.' })).not.toBeInTheDocument();
    unmount();

    render(<MemoryRouter><ServicesPage /></MemoryRouter>);
    expect(screen.getByRole('heading', { name: 'Del plano al modelo coordinado.' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Planos arquitectónicos' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Visualización 3D' })).toBeInTheDocument();
    expect(screen.getByText('Vivienda Base')).toBeInTheDocument();
    expect(screen.getByText('Casa en Ladera')).toBeInTheDocument();
    expect(screen.getByText('Vivienda + Comercio')).toBeInTheDocument();
    expect(screen.getByText('Planos Arquitectónicos')).toBeInTheDocument();
    expect(screen.getByText('Modelo Estructural 3D')).toBeInTheDocument();
    expect(screen.getByText('Coordinación BIM')).toBeInTheDocument();
    expect(screen.queryByText('Patio Arequipeño')).not.toBeInTheDocument();
    expect(screen.getAllByRole('img')).toHaveLength(9);
    expect(screen.getAllByText('Alcance Esencial').length).toBeGreaterThan(1);
  });
});
