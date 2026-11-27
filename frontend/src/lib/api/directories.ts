import { api } from './client';
import type { Cliente, Empleado, Pagina, Usuario } from '../../types/domain';
export type CrearUsuario = Pick<Usuario, 'correo' | 'nombres' | 'apellidos'> & {
  password: string; telefono: string; rol: 'ADMINISTRADOR' | 'ENCARGADO' | 'ESPECIALISTA';
};
export type ActualizarUsuario = Pick<Usuario, 'nombres' | 'apellidos' | 'telefono'>;
export type DatosCliente = Pick<Cliente, 'tipoPersona' | 'tipoDocumento' | 'numeroDocumento' | 'razonSocial' | 'direccion' | 'distrito'>;
export type CrearCliente = DatosCliente & Pick<CrearUsuario, 'correo' | 'password' | 'nombres' | 'apellidos' | 'telefono'>;
export type CrearEmpleado = Pick<Empleado, 'usuarioId' | 'codigoColegiatura' | 'cargo' | 'tipo' | 'disponible'>;
export type ActualizarEmpleado = Omit<CrearEmpleado, 'usuarioId'>;
export async function listarClientes(q = '', pagina = 0, tamano = 100) {
  return (await api.get<Pagina<Cliente>>('/clientes', { params: { q, pagina, tamano } })).data;
}
export async function listarEmpleados(q = '', pagina = 0, tamano = 100) {
  return (await api.get<Pagina<Empleado>>('/empleados', { params: { q, pagina, tamano } })).data;
}
export async function listarUsuarios(q = '', pagina = 0, tamano = 100) {
  return (await api.get<Pagina<Usuario>>('/usuarios', { params: { q, pagina, tamano } })).data;
}
export async function cambiarEstadoUsuario(id: string, activo: boolean) {
  return (await api.patch<Usuario>(`/usuarios/${id}/estado`, { activo })).data;
}
export async function crearUsuario(input: CrearUsuario) {
  return (await api.post<Usuario>('/usuarios', input)).data;
}
export async function actualizarUsuario(id: string, input: ActualizarUsuario) {
  return (await api.patch<Usuario>(`/usuarios/${id}`, input)).data;
}
export async function crearCliente(input: CrearCliente) {
  return (await api.post<Cliente>('/clientes', input)).data;
}
export async function actualizarCliente(id: string, input: DatosCliente) {
  return (await api.patch<Cliente>(`/clientes/${id}`, input)).data;
}
export async function crearEmpleado(input: CrearEmpleado) {
  return (await api.post<Empleado>('/empleados', input)).data;
}
export async function actualizarEmpleado(id: string, input: ActualizarEmpleado) {
  return (await api.patch<Empleado>(`/empleados/${id}`, input)).data;
}
