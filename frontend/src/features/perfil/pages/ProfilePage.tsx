import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { PageHeader } from '../../../components/layout/PageHeader';
import { FormField } from '../../../components/ui/FormField';
import { useAuth } from '../../auth/AuthContext';
import { actualizarPerfil, obtenerPerfil } from '../api/perfilApi';

const schema = z.object({
  nombres: z.string().trim().min(1, 'Ingresa tus nombres').max(100, 'Máximo 100 caracteres'),
  apellidos: z.string().trim().min(1, 'Ingresa tus apellidos').max(120, 'Máximo 120 caracteres'),
  telefono: z.string().trim().max(20, 'Máximo 20 caracteres'),
});
type PerfilForm = z.infer<typeof schema>;

export function ProfilePage() {
  const { usuario, sincronizarNombre } = useAuth();
  const qc = useQueryClient();
  const perfilKey = ['perfil', usuario?.id];
  const perfil = useQuery({ queryKey: perfilKey, queryFn: obtenerPerfil });
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<PerfilForm>({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (perfil.data) reset({
      nombres: perfil.data.nombres,
      apellidos: perfil.data.apellidos,
      telefono: perfil.data.telefono ?? '',
    });
  }, [perfil.data, reset]);

  const guardar = useMutation({
    mutationFn: (input: PerfilForm) => actualizarPerfil({ ...input, telefono: input.telefono || null }),
    onSuccess: (actualizado) => {
      qc.setQueryData(perfilKey, actualizado);
      reset({ nombres: actualizado.nombres, apellidos: actualizado.apellidos, telefono: actualizado.telefono ?? '' });
      sincronizarNombre(`${actualizado.nombres} ${actualizado.apellidos}`);
    },
  });

  return <>
    <PageHeader eyebrow="Cuenta" title="Mi perfil" />
    <section className="mx-auto max-w-3xl p-5 md:p-9">
      {perfil.isPending && <p role="status">Cargando perfil…</p>}
      {perfil.isError && <div role="alert" className="rounded-xl bg-white p-5 text-red-700">
        No se pudo cargar el perfil. <button className="underline" onClick={() => void perfil.refetch()}>Reintentar</button>
      </div>}
      {perfil.data && <form onSubmit={handleSubmit((input) => guardar.mutate(input))} className="grid gap-5 rounded-xl border border-atelier-stone bg-white p-5 md:p-7">
        <p className="text-sm text-neutral-600">Puedes actualizar tus datos de contacto. El correo y el rol se administran por separado.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Nombres" maxLength={100} error={errors.nombres?.message} {...register('nombres')} />
          <FormField label="Apellidos" maxLength={120} error={errors.apellidos?.message} {...register('apellidos')} />
        </div>
        <FormField label="Teléfono" type="tel" maxLength={20} error={errors.telefono?.message} {...register('telefono')} />
        <div className="grid gap-4 sm:grid-cols-2">
          <div><p className="text-sm font-medium">Correo</p><p className="mt-1 text-neutral-600">{perfil.data.correo}</p></div>
          <div><p className="text-sm font-medium">Rol</p><p className="mt-1 text-neutral-600">{perfil.data.rol}</p></div>
        </div>
        {guardar.isError && <p role="alert" className="text-sm text-red-700">No se pudieron guardar los cambios. Inténtalo de nuevo.</p>}
        {guardar.isSuccess && !isDirty && <p role="status" className="text-sm text-green-700">Perfil actualizado.</p>}
        <button type="submit" disabled={!isDirty || guardar.isPending} className="justify-self-start rounded-lg bg-atelier-ink px-5 py-2.5 font-semibold text-white disabled:opacity-50">
          {guardar.isPending ? 'Guardando…' : 'Guardar cambios'}
        </button>
      </form>}
    </section>
  </>;
}
