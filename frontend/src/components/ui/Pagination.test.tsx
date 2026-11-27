// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Pagination } from './Pagination';

describe('Pagination', () => {
  it('muestra el rango y solo permite avanzar dentro de las páginas disponibles', async () => {
    const cambiar = vi.fn();
    const usuario = userEvent.setup();
    const { rerender } = render(<Pagination page={{ pagina: 0, tamano: 20, totalElementos: 45, totalPaginas: 3 }} onChange={cambiar} />);

    expect(screen.getByText('1–20 de 45 · Página 1 de 3')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Anterior' })).toBeDisabled();
    await usuario.click(screen.getByRole('button', { name: 'Siguiente' }));
    expect(cambiar).toHaveBeenCalledWith(1);

    rerender(<Pagination page={{ pagina: 2, tamano: 20, totalElementos: 45, totalPaginas: 3 }} onChange={cambiar} />);
    expect(screen.getByText('41–45 de 45 · Página 3 de 3')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Siguiente' })).toBeDisabled();
  });
});
