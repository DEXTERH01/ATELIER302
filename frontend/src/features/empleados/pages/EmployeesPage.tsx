import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { PageHeader } from '../../../components/layout/PageHeader';
import { FormField } from '../../../components/ui/FormField';
import { ListFeedback } from '../../../components/ui/ListFeedback';
import { Pagination } from '../../../components/ui/Pagination';
import {
  actualizarEmpleado, crearEmpleado, listarEmpleados, listarUsuarios,
  type ActualizarEmpleado, type CrearEmpleado,
} from '../../../lib/api/directories';
import { errorMessage } from '../../../lib/api/errorMessage';
import type { Empleado } from '../../../types/domain';

type Editor = { tipo: 'crear' } | { tipo: 'editar'; empleado: Empleado };
const campo = 'rounded-md border border-atelier-stone bg-white px-3 py-2.5';

export function EmployeesPage() {
  const [q, setQ] = useState('');
  const [pagina, setPagina] = useState(0);
  const [qUsuario, setQUsuario] = useState('');
  const [editor, setEditor] = useState<Editor | null>(null);
  const [aviso, setAviso] = useState('');
  const qc = useQueryClient();
  const datos = useQuery({ queryKey: ['empleados', q, pagina], queryFn: () => listarEmpleados(q, pagina, 20) });
  const usuarios = useQuery({
    queryKey: ['usuarios', 'selector-empleado', qUsuario],
    queryFn: () => listarUsuarios(qUsuario),
    enabled: editor?.tipo === 'crear',
  });
  const cerrar = async (mensaje: string) => {
    setEditor(null); setAviso(mensaje);
    await qc.invalidateQueries({ queryKey: ['empleados'] });
  };
  const crear = useMutation({ mutationFn: crearEmpleado, onSuccess: () => cerrar('Empleado creado.') });
  const editar = useMutation({
    mutationFn: ({ id, input }: { id: string; input: ActualizarEmpleado }) => actualizarEmpleado(id, input),
    onSuccess: () => cerrar('Empleado actualizado.'),
  });
  function abrir(nuevo: Editor | null) {
    crear.reset(); editar.reset(); setAviso(''); setQUsuario(''); setEditor(nuevo);
  }
  function guardar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const input: ActualizarEmpleado = {
      codigoColegiatura: String(form.get('codigoColegiatura') ?? '').trim() || null,
      cargo: String(form.get('cargo') ?? '').trim(),
      tipo: String(form.get('tipo')),
      disponible: form.get('disponible') === 'on',
    };
    if (editor?.tipo === 'editar') editar.mutate({ id: editor.empleado.id, input });
    else {
      const crearInput: CrearEmpleado = { ...input, usuarioId: String(form.get('usuarioId')) };
      crear.mutate(crearInput);
    }
  }
  const pendiente = crear.isPending || editar.isPending;
  const error = crear.error || editar.error;
  return <>
    <PageHeader eyebrow="Administración" title="Empleados">
      <button className="rounded-lg bg-atelier-accent px-4 py-2.5 font-semibold text-white" onClick={() => abrir({ tipo: 'crear' })}>Nuevo empleado</button>
    </PageHeader>
    <section className="mx-auto max-w-7xl p-5 md:p-9">
      {aviso && <p role="status" className="mb-4 text-sm text-green-700">{aviso}</p>}
      {editor && <form key={editor.tipo === 'crear' ? 'crear' : editor.empleado.id} onSubmit={guardar} className="mb-6 grid gap-4 rounded-xl border border-atelier-stone bg-white p-5 md:grid-cols-2">
        <div className="flex items-center justify-between md:col-span-2">
          <h2 className="text-xl font-semibold">{editor.tipo === 'crear' ? 'Crear perfil de empleado' : 'Editar empleado'}</h2>
          <button type="button" className="text-sm underline" onClick={() => abrir(null)}>Cerrar</button>
        </div>
        {editor.tipo === 'crear' ? <div className="grid gap-2 md:col-span-2">
          <FormField label="Buscar usuario por correo o nombre" value={qUsuario} onChange={(event) => setQUsuario(event.target.value)} placeholder="Busca un usuario registrado" />
          <label className="grid gap-1 text-sm font-medium">Usuario
            <select name="usuarioId" required className={campo} defaultValue="">
              <option value="">Seleccionar usuario</option>
              {usuarios.data?.contenido.filter((u) => u.activo && u.rol !== 'CLIENTE').map((u) => <option key={u.id} value={u.id}>{u.nombres} {u.apellidos} · {u.correo} · {u.rol}</option>)}
            </select>
          </label>
          {usuarios.isPending && <p role="status" className="text-sm text-neutral-600">Buscando usuarios…</p>}
          {usuarios.isError && <p role="alert" className="text-sm text-red-700">No se pudieron cargar los usuarios. <button type="button" className="underline" onClick={() => void usuarios.refetch()}>Reintentar</button></p>}
          {usuarios.data && usuarios.data.totalPaginas > 1 && <p className="text-xs text-neutral-600">Hay más resultados; escribe el correo o nombre para encontrar al usuario.</p>}
          <p className="text-xs text-neutral-600">El usuario debe tener rol interno y no contar ya con un perfil de empleado.</p>
        </div> : <p className="text-sm text-neutral-600 md:col-span-2">{editor.empleado.nombreCompleto} · {editor.empleado.correo}. Los datos de la cuenta se administran en Usuarios.</p>}
        <FormField label="Cargo" name="cargo" required maxLength={80} defaultValue={editor.tipo === 'editar' ? editor.empleado.cargo : ''} />
        <FormField label="Código de colegiatura" name="codigoColegiatura" maxLength={40} defaultValue={editor.tipo === 'editar' ? editor.empleado.codigoColegiatura ?? '' : ''} />
        <label className="grid gap-1 text-sm font-medium">Tipo
          <select name="tipo" required className={campo} defaultValue={editor.tipo === 'editar' ? editor.empleado.tipo : 'INTERNO'}>
            <option value="INTERNO">Interno</option><option value="EXTERNO">Externo</option>
          </select>
        </label>
        <label className="flex items-center gap-2 self-end py-2 text-sm font-medium"><input name="disponible" type="checkbox" defaultChecked={editor.tipo === 'crear' || editor.empleado.disponible} />Disponible para asignaciones</label>
        {error && <p role="alert" className="text-sm text-red-700 md:col-span-2">{errorMessage(error)}</p>}
        <div className="flex gap-3 md:col-span-2">
          <button disabled={pendiente} className="rounded-lg bg-atelier-ink px-4 py-2.5 font-semibold text-white disabled:opacity-50">{pendiente ? 'Guardando…' : 'Guardar'}</button>
          <button type="button" className="rounded-lg border border-atelier-stone px-4 py-2.5" onClick={() => abrir(null)}>Cancelar</button>
        </div>
      </form>}
      <input aria-label="Buscar empleados" value={q} onChange={(event) => { setQ(event.target.value); setPagina(0); }} placeholder="Buscar por cargo" className="mb-4 w-full rounded-lg border border-atelier-stone bg-white px-4 py-3" />
      <div className="overflow-x-auto rounded-xl border border-atelier-stone bg-white">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-atelier-paper"><tr><th className="p-4">Nombre</th><th className="p-4">Cargo</th><th className="p-4">Tipo</th><th className="p-4">Disponibilidad</th><th className="p-4">Acción</th></tr></thead>
          <tbody className="divide-y divide-atelier-stone">{datos.data?.contenido.map((e) => <tr key={e.id}>
            <td className="p-4"><strong>{e.nombreCompleto}</strong><br /><span className="text-xs text-neutral-500">{e.correo}</span></td>
            <td className="p-4">{e.cargo}</td><td className="p-4">{e.tipo}</td><td className="p-4">{e.disponible ? 'Disponible' : 'No disponible'}</td>
            <td className="p-4"><button className="rounded-md border border-atelier-stone px-3 py-2 font-medium" onClick={() => abrir({ tipo: 'editar', empleado: e })}>Editar</button></td>
          </tr>)}</tbody>
        </table>
        <ListFeedback pending={datos.isPending} error={datos.isError} empty={datos.data?.contenido.length === 0} loading="Cargando empleados…" emptyMessage={q ? 'No hay empleados para esta búsqueda.' : 'Todavía no hay empleados.'} onRetry={() => void datos.refetch()} />
      </div>
      {datos.data && <Pagination page={datos.data} onChange={setPagina} />}
    </section>
  </>;
}
