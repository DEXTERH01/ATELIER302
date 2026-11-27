import { ArrowRight, ArrowUpRight, Compass, FileCheck2, Layers3 } from 'lucide-react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import type { ReactNode } from 'react';
import { AtelierLogo } from '../../../components/brand/AtelierLogo';
import { useAuth } from '../../auth/AuthContext';

const navigation = [
  { to: '/', label: 'Inicio', end: true },
  { to: '/servicios', label: 'Servicios' },
  { to: '/nosotros', label: 'Nosotros' },
  { to: '/contacto', label: 'Contacto' },
];
const primary = 'inline-flex items-center justify-center gap-2 rounded-lg bg-atelier-ink px-5 py-3 font-semibold text-white transition-colors hover:bg-atelier-accent';
const secondary = 'inline-flex items-center justify-center gap-2 rounded-lg border border-atelier-ink px-5 py-3 font-semibold transition-colors hover:bg-white';

function StartLink({ className = primary, children }: { className?: string; children: ReactNode }) {
  const { usuario } = useAuth();
  return <Link className={className} to={usuario ? '/proyectos' : '/registro'}>{children}<ArrowUpRight size={18} aria-hidden="true" /></Link>;
}

export function PublicLayout() {
  const { usuario } = useAuth();
  return <div className="flex min-h-screen flex-col bg-atelier-paper text-atelier-ink">
    <a href="#contenido" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-white focus:p-3">Saltar al contenido</a>
    <header className="border-b border-atelier-stone bg-white">
      <nav className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4 md:px-9" aria-label="Navegación principal">
        <Link to="/" aria-label="ATELIER 302, ir al inicio"><AtelierLogo className="h-auto w-40 md:w-48" /></Link>
        <div className="order-3 flex w-full flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium sm:order-2 sm:w-auto md:gap-7">
          {navigation.map(({ to, label, end }) => <NavLink key={to} to={to} end={end} className={({ isActive }) => `border-b-2 py-1 transition-colors ${isActive ? 'border-atelier-accent text-atelier-accent' : 'border-transparent hover:text-atelier-accent'}`}>{label}</NavLink>)}
        </div>
        <Link to={usuario ? '/dashboard' : '/login'} className="order-2 rounded-lg border border-atelier-stone px-4 py-2 text-sm font-semibold hover:border-atelier-accent sm:order-3">{usuario ? 'Ir al panel' : 'Ingresar'}</Link>
      </nav>
    </header>
    <main id="contenido" className="flex-1"><Outlet /></main>
    <footer className="border-t border-atelier-stone bg-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-9 md:grid-cols-[1fr_auto] md:px-9">
        <div><AtelierLogo className="h-auto w-44" /><p className="mt-4 max-w-sm text-sm text-neutral-600">Arquitectura y gestión de proyectos con un proceso claro para cada participante.</p></div>
        <nav aria-label="Navegación del pie de página" className="flex flex-wrap items-start gap-x-6 gap-y-2 text-sm font-medium">{navigation.map(({ to, label }) => <Link key={to} to={to} className="hover:text-atelier-accent">{label}</Link>)}</nav>
      </div>
    </footer>
  </div>;
}

function PlanIllustration() {
  return <svg viewBox="0 0 620 520" aria-hidden="true" className="absolute inset-0 h-full w-full">
    <defs><pattern id="plan-grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M 32 0 L 0 0 0 32" fill="none" stroke="#b9b2a6" strokeWidth="0.8" /></pattern></defs>
    <rect width="620" height="520" fill="#e5e0d6" /><rect width="620" height="520" fill="url(#plan-grid)" />
    <g fill="none" stroke="#554f46" strokeWidth="4" strokeLinecap="square">
      <path d="M 110 100 H 505 V 410 H 110 Z" />
      <path d="M 110 260 H 295 V 100 M 295 260 H 505 M 360 260 V 410" />
      <path d="M 190 260 V 335 H 360 M 360 335 H 505" />
    </g>
    <g fill="none" stroke="#8c4f36" strokeWidth="3"><path d="M 360 335 A 75 75 0 0 1 435 410" /><circle cx="190" cy="165" r="38" /></g>
    <g fill="#8c4f36"><circle cx="110" cy="100" r="7" /><circle cx="505" cy="410" r="7" /><circle cx="295" cy="260" r="7" /></g>
    <g fill="#554f46" fontFamily="monospace" fontSize="12"><text x="112" y="85">01 / PLANTA</text><text x="412" y="432">ATELIER 302</text></g>
  </svg>;
}

export function HomePage() {
  return <>
    <section className="mx-auto grid max-w-7xl gap-8 px-5 py-10 md:px-9 md:py-16 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12">
      <div className="flex flex-col justify-center py-7">
        <p className="text-xs font-semibold uppercase tracking-[.28em] text-atelier-accent">ATELIER 302 · Arquitectos y Asociados</p>
        <h1 className="mt-5 max-w-2xl text-5xl font-semibold leading-[1.04] tracking-tight md:text-7xl">Arquitectura que avanza con claridad.</h1>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-neutral-700">Desde la primera solicitud hasta el expediente final, cada etapa del proyecto tiene un lugar y un seguimiento visible.</p>
        <div className="mt-9 flex flex-wrap gap-3"><StartLink>Iniciar un proyecto</StartLink><Link className={secondary} to="/servicios">Conocer el proceso<ArrowRight size={18} aria-hidden="true" /></Link></div>
        <p className="mt-9 max-w-lg border-l-2 border-atelier-accent pl-4 text-sm text-neutral-600">Clientes, especialistas y equipo de gestión coordinan requerimientos, propuestas y documentos en una misma plataforma.</p>
      </div>
      <div className="relative min-h-[350px] overflow-hidden rounded-2xl border border-atelier-stone shadow-sm md:min-h-[500px]"><PlanIllustration /><span className="absolute bottom-5 left-5 rounded-md bg-white/90 px-4 py-2 text-xs font-semibold uppercase tracking-widest">Del plano al proyecto</span></div>
    </section>
    <section className="border-y border-atelier-stone bg-white"><div className="mx-auto grid max-w-7xl gap-8 px-5 py-10 md:grid-cols-3 md:px-9">
      <div><span className="text-xs font-semibold uppercase tracking-widest text-atelier-accent">01 · Definir</span><h2 className="mt-2 text-xl font-semibold">Tu solicitud, bien planteada</h2><p className="mt-2 text-sm leading-relaxed text-neutral-600">Registra necesidades, ubicación y requerimientos para iniciar el proyecto con una base clara.</p></div>
      <div><span className="text-xs font-semibold uppercase tracking-widest text-atelier-accent">02 · Desarrollar</span><h2 className="mt-2 text-xl font-semibold">Trabajo coordinado</h2><p className="mt-2 text-sm leading-relaxed text-neutral-600">El equipo organiza tareas, estudios, cotizaciones y versiones de propuesta en cada etapa.</p></div>
      <div><span className="text-xs font-semibold uppercase tracking-widest text-atelier-accent">03 · Seguir</span><h2 className="mt-2 text-xl font-semibold">Avance visible</h2><p className="mt-2 text-sm leading-relaxed text-neutral-600">Consulta el estado, revisa documentos y responde observaciones desde tu cuenta.</p></div>
    </div></section>
    <section className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-14 md:flex-row md:items-end md:justify-between md:px-9"><div><p className="text-xs font-semibold uppercase tracking-widest text-atelier-accent">Conoce ATELIER</p><h2 className="mt-2 text-3xl font-semibold">Un proceso completo para tu proyecto.</h2></div><Link to="/nosotros" className="inline-flex items-center gap-2 font-semibold text-atelier-accent hover:underline">Quiénes somos<ArrowRight size={18} aria-hidden="true" /></Link></section>
  </>;
}

const servicios = [
  { numero: '01', titulo: 'Diseño arquitectónico', descripcion: 'Del requerimiento inicial a las propuestas de diseño: versiones, revisión del cliente y expediente final en un flujo trazable.', icono: Compass },
  { numero: '02', titulo: 'Coordinación técnica', descripcion: 'Asignaciones, tareas y estudios técnicos ordenados alrededor del proyecto, con documentos y responsables identificados.', icono: Layers3 },
  { numero: '03', titulo: 'Expediente y trámites', descripcion: 'Documentos del expediente y seguimiento de trámites públicos, observaciones y respuestas cuando el proyecto lo requiere.', icono: FileCheck2 },
];

export function ServicesPage() {
  return <>
    <PageIntro eyebrow="Servicios" title="Cada etapa conectada." description="ATELIER reúne el trabajo de diseño, coordinación y seguimiento para que el proyecto avance con información compartida." />
    <section className="mx-auto grid max-w-7xl gap-5 px-5 pb-16 md:grid-cols-3 md:px-9">{servicios.map(({ numero, titulo, descripcion, icono: Icono }) => <article key={numero} className="rounded-xl border border-atelier-stone bg-white p-6 md:p-8"><span className="flex items-center justify-between text-atelier-accent"><Icono size={30} strokeWidth={1.5} aria-hidden="true" /><span className="text-xs font-semibold tracking-widest">{numero}</span></span><h2 className="mt-8 text-2xl font-semibold">{titulo}</h2><p className="mt-4 leading-relaxed text-neutral-600">{descripcion}</p></article>)}</section>
    <PublicCallout />
  </>;
}

function PageIntro({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return <section className="mx-auto max-w-7xl px-5 pb-10 pt-14 md:px-9 md:pb-14 md:pt-20"><p className="text-xs font-semibold uppercase tracking-[.28em] text-atelier-accent">{eyebrow}</p><h1 className="mt-4 max-w-3xl text-5xl font-semibold leading-tight tracking-tight md:text-6xl">{title}</h1><p className="mt-6 max-w-2xl text-lg leading-relaxed text-neutral-700">{description}</p></section>;
}

function PublicCallout() {
  return <section className="bg-atelier-ink text-white"><div className="mx-auto flex max-w-7xl flex-col gap-7 px-5 py-12 md:flex-row md:items-center md:justify-between md:px-9"><div><p className="text-xs font-semibold uppercase tracking-widest text-[#d9a58f]">Siguiente paso</p><h2 className="mt-2 text-3xl font-semibold">Cuéntanos qué necesitas.</h2><p className="mt-3 text-sm text-neutral-300">Crea tu cuenta y registra la solicitud para iniciar el seguimiento.</p></div><StartLink className="inline-flex items-center justify-center gap-2 rounded-lg bg-white px-5 py-3 font-semibold text-atelier-ink hover:bg-atelier-paper">Iniciar una solicitud</StartLink></div></section>;
}

export function AboutPage() {
  return <>
    <PageIntro eyebrow="Nosotros" title="Arquitectura y gestión en un mismo proceso." description="ATELIER 302 Arquitectos y Asociados organiza el desarrollo del proyecto alrededor de las necesidades del cliente y el trabajo coordinado del equipo." />
    <section className="mx-auto grid max-w-7xl gap-8 px-5 pb-16 md:grid-cols-[1fr_1fr] md:px-9"><div className="rounded-xl bg-atelier-ink p-8 text-white md:p-10"><p className="text-xs font-semibold uppercase tracking-widest text-[#d9a58f]">Nuestra forma de trabajar</p><h2 className="mt-5 text-3xl font-semibold leading-tight">Una historia clara para cada proyecto.</h2><p className="mt-6 leading-relaxed text-neutral-300">Los requerimientos, decisiones, documentos y cambios de estado se registran para que cada participante pueda seguir el avance que le corresponde.</p></div><div className="grid gap-4"><article className="rounded-xl border border-atelier-stone bg-white p-6"><h2 className="text-xl font-semibold">Colaboración</h2><p className="mt-3 leading-relaxed text-neutral-600">Clientes, encargados y especialistas participan en etapas definidas, con tareas y responsabilidades visibles.</p></article><article className="rounded-xl border border-atelier-stone bg-white p-6"><h2 className="text-xl font-semibold">Trazabilidad</h2><p className="mt-3 leading-relaxed text-neutral-600">Cada propuesta, observación y documento conserva su contexto dentro del expediente del proyecto.</p></article></div></section>
    <PublicCallout />
  </>;
}

export function ContactPage() {
  return <>
    <PageIntro eyebrow="Contacto" title="Empecemos por tu proyecto." description="El canal de atención disponible es la plataforma ATELIER. Desde tu cuenta puedes registrar una solicitud y seguir las respuestas del equipo." />
    <section className="mx-auto grid max-w-7xl gap-5 px-5 pb-16 md:grid-cols-[1.2fr_0.8fr] md:px-9"><div className="rounded-xl border border-atelier-stone bg-white p-6 md:p-9"><h2 className="text-2xl font-semibold">Cómo iniciar</h2><ol className="mt-7 grid gap-6"><li className="flex gap-5"><span className="text-xl font-semibold text-atelier-accent">01</span><div><h3 className="font-semibold">Crea tu cuenta de cliente</h3><p className="mt-1 text-sm leading-relaxed text-neutral-600">Registra tus datos para acceder a la plataforma.</p></div></li><li className="flex gap-5"><span className="text-xl font-semibold text-atelier-accent">02</span><div><h3 className="font-semibold">Presenta tu solicitud</h3><p className="mt-1 text-sm leading-relaxed text-neutral-600">Describe el proyecto y sus requerimientos desde Proyectos.</p></div></li><li className="flex gap-5"><span className="text-xl font-semibold text-atelier-accent">03</span><div><h3 className="font-semibold">Sigue el avance</h3><p className="mt-1 text-sm leading-relaxed text-neutral-600">Consulta estados, propuestas, documentos y notificaciones en tu cuenta.</p></div></li></ol><div className="mt-8"><StartLink>Iniciar una solicitud</StartLink></div></div><aside className="flex flex-col justify-center rounded-xl bg-[#e7ded1] p-6 md:p-9"><p className="text-xs font-semibold uppercase tracking-widest text-atelier-accent">¿Ya tienes cuenta?</p><h2 className="mt-3 text-2xl font-semibold">Continúa desde tu espacio.</h2><p className="mt-4 leading-relaxed text-neutral-700">Inicia sesión para revisar tus proyectos y responder a las novedades.</p><Link className="mt-7 inline-flex items-center gap-2 font-semibold text-atelier-accent hover:underline" to="/login">Ingresar a la plataforma<ArrowRight size={18} aria-hidden="true" /></Link></aside></section>
  </>;
}
