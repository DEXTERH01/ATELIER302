import { api } from '../../../lib/api/client';
import type { Usuario } from '../../../types/domain';

export type PerfilEditable = Pick<Usuario, 'nombres' | 'apellidos' | 'telefono'>;

export async function obtenerPerfil() {
  return (await api.get<Usuario>('/perfil')).data;
}

export async function actualizarPerfil(input: PerfilEditable) {
  return (await api.patch<Usuario>('/perfil', input)).data;
}
