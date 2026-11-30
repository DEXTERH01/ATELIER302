import {
  BriefcaseBusiness,
  Bell,
  BookOpenCheck,
  Building2,
  FolderKanban,
  LayoutDashboard,
  Layers3,
  LogOut,
  Menu,
  ReceiptText,
  FileBarChart,
  ClipboardList,
  Users,
  UserRound,
  X,
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../../features/auth/AuthContext';
import { listarNotificaciones } from '../../features/notificaciones/api/notificacionesApi';
import type { Rol } from '../../types/auth';
import { AtelierLogo } from '../brand/AtelierLogo';

const links: { to: string; label: string; icon: typeof LayoutDashboard; roles?: Rol[] }[] = [
  { to: '/dashboard', label: 'Resumen', icon: LayoutDashboard },
  { to: '/proyectos', label: 'Proyectos', icon: FolderKanban },
  { to: '/notificaciones', label: 'Notificaciones', icon: Bell },
  { to: '/perfil', label: 'Mi perfil', icon: UserRound },
  { to: '/pagos', label: 'Pagos', icon: ReceiptText, roles: ['ADMINISTRADOR'] },
  { to: '/clientes', label: 'Clientes', icon: Building2, roles: ['ADMINISTRADOR', 'ENCARGADO'] },
  { to: '/empleados', label: 'Empleados', icon: BriefcaseBusiness, roles: ['ADMINISTRADOR'] },
  { to: '/especialidades', label: 'Especialidades', icon: Layers3, roles: ['ADMINISTRADOR'] },
  { to: '/usuarios', label: 'Usuarios', icon: Users, roles: ['ADMINISTRADOR'] },
  { to: '/reportes', label: 'Reportes', icon: FileBarChart, roles: ['ADMINISTRADOR', 'ENCARGADO'] },
  { to: '/auditoria', label: 'Auditoría', icon: ClipboardList, roles: ['ADMINISTRADOR'] },
];
export function AppShell() {
  const { usuario, logout } = useAuth();
  const [abierto, setAbierto] = useState(false);
  const noLeidas = useQuery({
    queryKey: ['notificaciones', 'no-leidas'],
    queryFn: () => listarNotificaciones({ soloNoLeidas: true, tamano: 1 }),
    refetchInterval: 60_000,
  });
  const disponibles = links.filter((l) => !l.roles || l.roles.includes(usuario!.rol));
  return (
    <div className="min-h-screen min-w-0 overflow-x-clip bg-atelier-paper lg:grid lg:grid-cols-[250px_minmax(0,1fr)]">
      <header className="app-mobile-header sticky top-0 z-30 flex min-w-0 items-center justify-between gap-4 border-b border-atelier-stone bg-white px-4 py-3 sm:px-6 lg:hidden">
        <AtelierLogo className="h-auto w-36" />
        <button aria-label="Abrir navegación" className="rounded-md p-2" onClick={() => setAbierto(true)}>
          <Menu />
        </button>
      </header>
      {abierto && (
        <button
          aria-label="Cerrar navegación"
          className="fixed inset-0 z-30 bg-black/30 lg:hidden"
          onClick={() => setAbierto(false)}
        />
      )}
      <aside
        aria-label="Navegación de la aplicación"
        className={`app-sidebar fixed inset-y-0 left-0 z-40 flex w-[min(280px,calc(100vw-1rem))] flex-col overflow-y-auto border-r border-atelier-stone bg-white p-5 transition-transform lg:sticky lg:top-0 lg:h-screen lg:w-auto lg:translate-x-0 ${abierto ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex items-center justify-between">
          <AtelierLogo className="h-auto w-48" />
          <button aria-label="Cerrar navegación" className="p-2 lg:hidden" onClick={() => setAbierto(false)}>
            <X />
          </button>
        </div>
        <div className="mt-8 border-y border-atelier-stone py-4">
          <p className="font-semibold">{usuario?.nombreCompleto}</p>
          <p className="mt-1 text-xs uppercase tracking-wider text-neutral-500">{usuario?.rol}</p>
        </div>
        <nav className="mt-6 grid gap-1">
          {disponibles.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setAbierto(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${isActive ? 'bg-atelier-accent text-white' : 'text-neutral-700 hover:bg-atelier-paper'}`
              }
            >
              <Icon size={18} />
              {label}
              {to === '/notificaciones' && (noLeidas.data?.totalElementos ?? 0) > 0 && (
                <span className="ml-auto min-w-5 rounded-full bg-red-600 px-1.5 py-0.5 text-center text-[11px] font-bold text-white">
                  {noLeidas.data!.totalElementos > 99 ? '99+' : noLeidas.data!.totalElementos}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
        <button
          className="mt-auto flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-neutral-700 hover:bg-atelier-paper"
          onClick={() => void logout()}
        >
          <LogOut size={18} />
          Cerrar sesión
        </button>
      </aside>
      <main className="app-main min-w-0">
        <div className="flex justify-end border-b border-atelier-stone bg-white px-4 py-2 sm:px-6 lg:px-9">
          <NavLink
            to="/manual"
            className={({ isActive }) =>
              `inline-flex min-h-10 items-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold transition-colors ${isActive ? 'border-atelier-accent bg-atelier-paper text-atelier-accent' : 'border-atelier-stone text-atelier-ink hover:border-atelier-accent hover:text-atelier-accent'}`
            }
          >
            <BookOpenCheck size={17} aria-hidden="true" />
            Manual de usuario
          </NavLink>
        </div>
        <Outlet />
      </main>
    </div>
  );
}

