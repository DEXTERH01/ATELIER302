import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { PageHeader } from '../../../components/layout/PageHeader';
import { FormField } from '../../../components/ui/FormField';
import { ListFeedback } from '../../../components/ui/ListFeedback';
import { Pagination } from '../../../components/ui/Pagination';
import {
  actualizarCliente, crearCliente, listarClientes,
  type CrearCliente, type DatosCliente,
} from '../../../lib/api/directories';
import { errorMessage } from '../../../lib/api/errorMessage';
import type { Cliente } from '../../../types/domain';

type Editor = { tipo: 'crear' } | { tipo: 'editar'; cliente: Cliente };
const campo = 'rounded-md border border-atelier-stone bg-white px-3 py-2.5';

export function ClientsPage() {
  const [q, setQ] = useState('');
  const [pagina, setPagina] = useState(0);
  const [editor, setEditor] = useState<Editor | null>(null);
  const [aviso, setAviso] = useState('');
  const qc = useQueryClient();
  const datos = useQuery({ queryKey: ['clientes', q, pagina], queryFn: () => listarClientes(q, pagina, 20) });
  const cerrar = async (mensaje: string) => {
    setEditor(null); setAviso(mensaje);
    await qc.invalidateQueries({ queryKey: ['clientes'] });
    await qc.invalidateQueries({ queryKey: ['usuarios'] });
  };
  const crear = useMutation({ mutationFn: crearCliente, onSuccess: () => cerrar('Cliente creado.') });
  const editar = useMutation({
    mutationFn: ({ id, input }: { id: string; input: DatosCliente }) => actualizarCliente(id, input),
    onSuccess: () => cerrar('Cliente actualizado.'),
  });
  function abrir(nuevo: Editor | null) {
    crear.reset(); editar.reset(); setAviso(''); setEditor(nuevo);
  }
  function guardar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const input: DatosCliente = {
      tipoPersona: String(form.get('tipoPersona')),
      tipoDocumento: String(form.get('tipoDocumento')),
      numeroDocumento: String(form.get('numeroDocumento') ?? '').trim().toUpperCase(),
      razonSocial: String(form.get('razonSocial') ?? '').trim() || null,
      direccion: String(form.get('direccion') ?? '').trim() || null,
      distrito: String(form.get('distrito') ?? '').trim() || null,
    };
    if (editor?.tipo === 'editar') editar.mutate({ id: editor.cliente.id, input });
    else {
      const crearInput: CrearCliente = {
        ...input,
        correo: String(form.get('correo') ?? '').trim(),
        password: String(form.get('password') ?? ''),
        nombres: String(form.get('nombres') ?? '').trim(),
        apellidos: String(form.get('apellidos') ?? '').trim(),
        telefono: String(form.get('telefono') ?? '').trim(),
      };
      crear.mutate(crearInput);
    }
  }
  const pendiente = crear.isPending || editar.isPending;
  const error = crear.error || editar.error;
  return <>
    <PageHeader eyebrow="Directorio" title="Clientes">
      <button className="rounded-lg bg-atelier-accent px-4 py-2.5 font-semibold text-white" onClick={() => abrir({ tipo: 'crear' })}>Nuevo cliente</button>
    </PageHeader>
    <section className="mx-auto max-w-7xl p-5 md:p-9">
      {aviso && <p role="status" className="mb-4 text-sm text-green-700">{aviso}</p>}
      {editor && <form key={editor.tipo === 'crear' ? 'crear' : editor.cliente.id} onSubmit={guardar} className="mb-6 grid gap-4 rounded-xl border border-atelier-stone bg-white p-5 md:grid-cols-2">
        <div className="flex items-center justify-between md:col-span-2">
          <h2 className="text-xl font-semibold">{editor.tipo === 'crear' ? 'Crear cliente y cuenta de acceso' : 'Editar cliente'}</h2>
          <button type="button" className="text-sm underline" onClick={() => abrir(null)}>Cerrar</button>
        </div>
        {editor.tipo === 'crear' ? <>
          <FormField label="Nombres" name="nombres" required maxLength={100} />
          <FormField label="Apellidos" name="apellidos" required maxLength={120} />
          <FormField label="Correo" name="correo" type="email" required maxLength={150} autoComplete="off" />
          <FormField label="Teléfono" name="telefono" type="tel" maxLength={20} />
          <FormField label="Contraseña inicial" name="password" type="password" required minLength={12} maxLength={72} autoComplete="new-password" title="Usa mayúscula, minúscula, número y símbolo, sin espacios" />
          <p className="self-center text-xs text-neutral-600">Mínimo 12 caracteres, con mayúscula, minúscula, número y símbolo.</p>
        </> : <p className="text-sm text-neutral-600 md:col-span-2">{editor.cliente.nombreCompleto} · {editor.cliente.correo ?? 'Sin correo'}. El nombre y el correo de la cuenta no se editan aquí.</p>}
        <label className="grid gap-1 text-sm font-medium">Tipo de persona
          <select name="tipoPersona" required className={campo} defaultValue={editor.tipo === 'editar' ? editor.cliente.tipoPersona : 'NATURAL'}>
            <option value="NATURAL">Natural</option><option value="JURIDICA">Jurídica</option>
          </select>
        </label>
        <label className="grid gap-1 text-sm font-medium">Tipo de documento
          <select name="tipoDocumento" required className={campo} defaultValue={editor.tipo === 'editar' ? editor.cliente.tipoDocumento : 'DNI'}>
            <option value="DNI">DNI</option><option value="CE">CE</option><option value="RUC">RUC</option><option value="PASAPORTE">Pasaporte</option>
          </select>
        </label>
        <FormField label="Número de documento" name="numeroDocumento" required maxLength={20} defaultValue={editor.tipo === 'editar' ? editor.cliente.numeroDocumento : ''} />
        <FormField label="Razón social" name="razonSocial" maxLength={180} defaultValue={editor.tipo === 'editar' ? editor.cliente.razonSocial ?? '' : ''} />
        <FormField label="Dirección" name="direccion" maxLength={250} defaultValue={editor.tipo === 'editar' ? editor.cliente.direccion ?? '' : ''} />
        <FormField label="Distrito" name="distrito" maxLength={100} defaultValue={editor.tipo === 'editar' ? editor.cliente.distrito ?? '' : ''} />
        {error && <p role="alert" className="text-sm text-red-700 md:col-span-2">{errorMessage(error)}</p>}
        <div className="flex gap-3 md:col-span-2">
          <button disabled={pendiente} className="rounded-lg bg-atelier-ink px-4 py-2.5 font-semibold text-white disabled:opacity-50">{pendiente ? 'Guardando…' : 'Guardar'}</button>
          <button type="button" className="rounded-lg border border-atelier-stone px-4 py-2.5" onClick={() => abrir(null)}>Cancelar</button>
        </div>
      </form>}
      <input aria-label="Buscar clientes" value={q} onChange={(event) => { setQ(event.target.value); setPagina(0); }} placeholder="Buscar por documento o correo" className="mb-4 w-full rounded-lg border border-atelier-stone bg-white px-4 py-3" />
      <div className="overflow-x-auto rounded-xl border border-atelier-stone bg-white">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-atelier-paper"><tr><th className="p-4">Nombre</th><th className="p-4">Documento</th><th className="p-4">Correo</th><th className="p-4">Distrito</th><th className="p-4">Acción</th></tr></thead>
          <tbody className="divide-y divide-atelier-stone">{datos.data?.contenido.map((c) => <tr key={c.id}>
            <td className="p-4 font-medium">{c.nombreCompleto}</td>
            <td className="p-4">{c.tipoDocumento} {c.numeroDocumento}</td>
            <td className="p-4">{c.correo ?? 'Sin acceso'}</td>
            <td className="p-4">{c.distrito ?? '—'}</td>
            <td className="p-4"><button className="rounded-md border border-atelier-stone px-3 py-2 font-medium" onClick={() => abrir({ tipo: 'editar', cliente: c })}>Editar</button></td>
          </tr>)}</tbody>
        </table>
        <ListFeedback pending={datos.isPending} error={datos.isError} empty={datos.data?.contenido.length === 0} loading="Cargando clientes…" emptyMessage={q ? 'No hay clientes para esta búsqueda.' : 'Todavía no hay clientes.'} onRetry={() => void datos.refetch()} />
      </div>
      {datos.data && <Pagination page={datos.data} onChange={setPagina} />}
    </section>
  </>;
}
