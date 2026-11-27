import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { PageHeader } from '../../../components/layout/PageHeader';
import { FormField } from '../../../components/ui/FormField';
import { ListFeedback } from '../../../components/ui/ListFeedback';
import { Pagination } from '../../../components/ui/Pagination';
import { useAuth } from '../../auth/AuthContext';
import {
  actualizarUsuario, cambiarEstadoUsuario, crearUsuario, listarUsuarios,
  type ActualizarUsuario, type CrearUsuario,
} from '../../../lib/api/directories';
import { errorMessage } from '../../../lib/api/errorMessage';
import type { Usuario } from '../../../types/domain';

type Editor = { tipo: 'crear' } | { tipo: 'editar'; usuario: Usuario };
const campo = 'rounded-md border border-atelier-stone bg-white px-3 py-2.5';

export function UsersPage() {
  const { usuario: sesion, sincronizarNombre } = useAuth();
  const [q, setQ] = useState('');
  const [pagina, setPagina] = useState(0);
  const [editor, setEditor] = useState<Editor | null>(null);
  const [aviso, setAviso] = useState('');
  const qc = useQueryClient();
  const datos = useQuery({ queryKey: ['usuarios', q, pagina], queryFn: () => listarUsuarios(q, pagina, 20) });
  const cerrar = async (mensaje: string) => {
    setEditor(null);
    setAviso(mensaje);
    await qc.invalidateQueries({ queryKey: ['usuarios'] });
  };
  const crear = useMutation({ mutationFn: crearUsuario, onSuccess: (nuevo) => cerrar(nuevo.correoPendiente ? 'Usuario creado. Debe confirmar su correo antes de ingresar.' : 'Usuario creado.') });
  const editar = useMutation({
    mutationFn: ({ id, input }: { id: string; input: ActualizarUsuario }) => actualizarUsuario(id, input),
    onSuccess: (actualizado) => {
      if (actualizado.id === sesion?.id) sincronizarNombre(`${actualizado.nombres} ${actualizado.apellidos}`);
      return cerrar('Usuario actualizado.');
    },
  });
  const estado = useMutation({
    mutationFn: ({ id, activo }: { id: string; activo: boolean }) => cambiarEstadoUsuario(id, activo),
    onSuccess: async () => { setAviso('Estado actualizado.'); await qc.invalidateQueries({ queryKey: ['usuarios'] }); },
  });

  function abrir(nuevo: Editor | null) {
    crear.reset(); editar.reset(); estado.reset(); setAviso(''); setEditor(nuevo);
  }
  function guardar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const datos: ActualizarUsuario = {
      nombres: String(form.get('nombres') ?? '').trim(),
      apellidos: String(form.get('apellidos') ?? '').trim(),
      telefono: String(form.get('telefono') ?? '').trim() || null,
    };
    if (editor?.tipo === 'editar') editar.mutate({ id: editor.usuario.id, input: datos });
    else {
      const input: CrearUsuario = {
        ...datos, telefono: datos.telefono ?? '',
        correo: String(form.get('correo') ?? '').trim(),
        password: String(form.get('password') ?? ''),
        rol: String(form.get('rol')) as CrearUsuario['rol'],
      };
      crear.mutate(input);
    }
  }

  const pendiente = crear.isPending || editar.isPending;
  const error = crear.error || editar.error;
  return <>
    <PageHeader eyebrow="Seguridad" title="Usuarios">
      <button className="rounded-lg bg-atelier-accent px-4 py-2.5 font-semibold text-white" onClick={() => abrir({ tipo: 'crear' })}>Nuevo usuario</button>
    </PageHeader>
    <section className="mx-auto max-w-7xl p-5 md:p-9">
      {aviso && <p role="status" className="mb-4 text-sm text-green-700">{aviso}</p>}
      {estado.isError && <p role="alert" className="mb-4 text-sm text-red-700">{errorMessage(estado.error)}</p>}
      {editor && <form key={editor.tipo === 'crear' ? 'crear' : editor.usuario.id} onSubmit={guardar} className="mb-6 grid gap-4 rounded-xl border border-atelier-stone bg-white p-5 md:grid-cols-2">
        <div className="flex items-center justify-between md:col-span-2">
          <h2 className="text-xl font-semibold">{editor.tipo === 'crear' ? 'Crear usuario' : 'Editar usuario'}</h2>
          <button type="button" className="text-sm underline" onClick={() => abrir(null)}>Cerrar</button>
        </div>
        {editor.tipo === 'crear' ? <>
          <FormField label="Correo" name="correo" type="email" required maxLength={150} autoComplete="off" />
          <label className="grid gap-1 text-sm font-medium">Rol
            <select name="rol" required className={campo} defaultValue="ESPECIALISTA">
              <option value="ADMINISTRADOR">Administrador</option><option value="ENCARGADO">Encargado</option><option value="ESPECIALISTA">Especialista</option>
            </select>
          </label>
          <FormField label="Contraseña inicial" name="password" type="password" required minLength={12} maxLength={72} autoComplete="new-password" title="Usa mayúscula, minúscula, número y símbolo, sin espacios" />
          <p className="self-center text-xs text-neutral-600">Mínimo 12 caracteres, con mayúscula, minúscula, número y símbolo.</p>
        </> : <p className="text-sm text-neutral-600 md:col-span-2">{editor.usuario.correo} · {editor.usuario.rol}. Correo y rol no se modifican aquí.</p>}
        <FormField label="Nombres" name="nombres" required maxLength={100} defaultValue={editor.tipo === 'editar' ? editor.usuario.nombres : ''} />
        <FormField label="Apellidos" name="apellidos" required maxLength={120} defaultValue={editor.tipo === 'editar' ? editor.usuario.apellidos : ''} />
        <FormField label="Teléfono" name="telefono" type="tel" maxLength={20} defaultValue={editor.tipo === 'editar' ? editor.usuario.telefono ?? '' : ''} />
        {error && <p role="alert" className="text-sm text-red-700 md:col-span-2">{errorMessage(error)}</p>}
        <div className="flex gap-3 md:col-span-2">
          <button disabled={pendiente} className="rounded-lg bg-atelier-ink px-4 py-2.5 font-semibold text-white disabled:opacity-50">{pendiente ? 'Guardando…' : 'Guardar'}</button>
          <button type="button" className="rounded-lg border border-atelier-stone px-4 py-2.5" onClick={() => abrir(null)}>Cancelar</button>
        </div>
      </form>}
      <input aria-label="Buscar usuarios" value={q} onChange={(event) => { setQ(event.target.value); setPagina(0); }} placeholder="Buscar por correo o nombre" className="mb-4 w-full rounded-lg border border-atelier-stone bg-white px-4 py-3" />
      <div className="overflow-x-auto rounded-xl border border-atelier-stone bg-white">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-atelier-paper"><tr><th className="p-4">Usuario</th><th className="p-4">Rol</th><th className="p-4">Estado</th><th className="p-4">Acciones</th></tr></thead>
          <tbody className="divide-y divide-atelier-stone">{datos.data?.contenido.map((u) => <tr key={u.id}>
            <td className="p-4"><strong>{u.nombres} {u.apellidos}</strong><br /><span className="text-xs text-neutral-500">{u.correo}</span></td>
            <td className="p-4">{u.rol}</td><td className="p-4">{!u.activo ? 'Inactivo' : u.correoPendiente ? 'Correo pendiente' : 'Activo'}</td>
            <td className="p-4"><div className="flex gap-2">
              <button className="rounded-md border border-atelier-stone px-3 py-2 font-medium" onClick={() => abrir({ tipo: 'editar', usuario: u })}>Editar</button>
              <button disabled={estado.isPending || (u.id === sesion?.id && u.activo)} title={u.id === sesion?.id && u.activo ? 'No puedes desactivar tu propia cuenta' : undefined} className="rounded-md border border-atelier-stone px-3 py-2 font-medium disabled:opacity-50" onClick={() => estado.mutate({ id: u.id, activo: !u.activo })}>{u.activo ? 'Desactivar' : 'Activar'}</button>
            </div></td>
          </tr>)}</tbody>
        </table>
        <ListFeedback pending={datos.isPending} error={datos.isError} empty={datos.data?.contenido.length === 0} loading="Cargando usuarios…" emptyMessage={q ? 'No hay usuarios para esta búsqueda.' : 'Todavía no hay usuarios.'} onRetry={() => void datos.refetch()} />
      </div>
      {datos.data && <Pagination page={datos.data} onChange={setPagina} />}
    </section>
  </>;
}
