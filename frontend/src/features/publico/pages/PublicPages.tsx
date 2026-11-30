import { Compass, FileCheck2, Layers3, Menu, X } from 'lucide-react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useEffect, useState, type ReactNode } from 'react';
import { AtelierLogo } from '../../../components/brand/AtelierLogo';
import { BrandIntro } from '../../../components/brand/BrandIntro';
import { useAuth } from '../../auth/AuthContext';

const navigation = [
  { to: '/', label: 'Inicio', end: true },
  { to: '/servicios', label: 'Servicios' },
  { to: '/nosotros', label: 'Nosotros' },
  { to: '/contacto', label: 'Contacto' },
];
const primary = 'inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-atelier-ink px-5 py-3 text-center font-semibold text-white transition-colors hover:bg-atelier-accent sm:w-auto';
const secondary = 'inline-flex min-h-12 w-full items-center justify-center rounded-lg border border-atelier-ink px-5 py-3 text-center font-semibold transition-colors hover:bg-white sm:w-auto';
const portfolioProjects = [
  { id: 'vivienda-base-ladrillo', title: 'Vivienda Base', tier: 'Esencial', type: 'Anteproyecto · Crecimiento futuro', description: 'Distribución, fachada y modelo 3D de una primera etapa preparada para ampliarse.', alt: 'Referencia 3D de una casa compacta de un piso con ladrillo expuesto, estructura de concreto y carpintería metálica negra' },
  { id: 'casa-ladera-progresiva', title: 'Casa en Ladera', tier: 'Esencial', type: 'Estudio de terreno · Vivienda progresiva', description: 'Propuesta arquitectónica que aprovecha el desnivel, ordena accesos y plantea el crecimiento por etapas.', alt: 'Referencia 3D de una vivienda peruana de ladrillo y concreto diseñada para un terreno urbano en pendiente' },
  { id: 'planos-arquitectonicos', title: 'Planos Arquitectónicos', tier: 'Esencial', type: 'Plantas · Cortes · Elevaciones', description: 'Una propuesta clara para revisar distribución, circulaciones, fachada y crecimiento antes de construir.', alt: 'Lámina arquitectónica de referencia con plantas, corte, elevaciones, cotas y mobiliario de una vivienda compacta' },
  { id: 'vivienda-comercio-barrial', title: 'Vivienda + Comercio', tier: 'Funcional', type: 'Anteproyecto 3D · Uso mixto', description: 'Diseño de un local flexible en el primer nivel y vivienda independiente en la planta superior.', alt: 'Referencia 3D de un edificio urbano de dos pisos con ladrillo, fachada ocre, balcón y un pequeño local comercial' },
  { id: 'vivienda-rural-solar', title: 'Casa Rural Sostenible', tier: 'Funcional', type: 'Diseño bioclimático · Entorno rural', description: 'Planos y volumetría que estudian orientación, energía y materiales adecuados al lugar.', alt: 'Referencia de una vivienda rural compacta en una ladera verde equipada con paneles solares' },
  { id: 'modelo-estructural-3d', title: 'Modelo Estructural 3D', tier: 'Funcional', type: 'Estructuras · Revisión espacial', description: 'Modelo coordinado para comprender cimentación, columnas, vigas, losas y albañilería antes de ejecutar.', alt: 'Modelo estructural 3D de referencia de una vivienda de dos pisos con cimentación, pórticos de concreto y muros de ladrillo' },
  { id: 'casa-bosque', title: 'Casa Bosque', tier: 'Integral', type: 'Proyecto arquitectónico completo', description: 'Planos, especialidades y visualización coordinados como un solo proyecto de diseño.', alt: 'Referencia de una casa contemporánea oscura integrada entre árboles y abierta hacia el patio' },
  { id: 'residencia-madera', title: 'Residencia Madera', tier: 'Integral', type: 'Interiorismo · Detalles y mobiliario', description: 'Vistas 3D, especificaciones y detalles para desarrollar espacios con un lenguaje común.', alt: 'Referencia de una sala contemporánea con revestimiento de madera, cocina abierta y mamparas negras' },
  { id: 'coordinacion-bim-3d', title: 'Coordinación BIM', tier: 'Integral', type: 'Arquitectura · Estructuras · Instalaciones', description: 'Modelo integral para ordenar especialidades, anticipar interferencias y consolidar el expediente técnico.', alt: 'Modelo BIM 3D seccionado de referencia con arquitectura, estructura e instalaciones coordinadas en un edificio compacto' },
];

function projectImage(id: string, width: number) {
  return `https://res.cloudinary.com/iqq84gen/image/upload/f_auto,q_auto:good,c_fill,g_auto,ar_4:3,w_${width}/atelier/demo/frontend/proyectos-terminados/${id}`;
}

function ProjectGallery() {
  return <section aria-labelledby="proyectos-referenciales" className="border-t border-atelier-stone bg-white">
    <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 sm:py-18 md:px-9 md:py-20">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,.72fr)] lg:items-end">
        <div><p className="text-xs font-semibold uppercase tracking-[.28em] text-atelier-accent">Diseño para cada alcance</p><h2 id="proyectos-referenciales" className="mt-3 max-w-3xl text-[clamp(2rem,6vw,3.5rem)] font-semibold leading-[1.05] tracking-tight">Del plano al modelo coordinado.</h2></div>
        <p className="max-w-xl text-sm leading-relaxed text-neutral-600 lg:justify-self-end lg:text-right">Las viviendas muestran resultados posibles y los modelos enseñan cómo desarrollamos el proyecto: anteproyecto, planos, vistas 3D, estructura y expediente técnico. ATELIER es un estudio de arquitectura, no una empresa constructora.</p>
      </div>
      <div className="mt-8 grid gap-3 md:grid-cols-3">
        {[['Esencial', 'Prioriza seguridad, distribución y crecimiento por etapas.'], ['Funcional', 'Incorpora más ambientes, usos mixtos o mejoras de eficiencia.'], ['Integral', 'Coordina arquitectura, especialidades, interiores y expediente.']].map(([name, detail]) => <div key={name} className="rounded-xl border border-atelier-stone bg-atelier-paper p-4"><p className="text-xs font-semibold uppercase tracking-widest text-atelier-accent">Alcance {name}</p><p className="mt-2 text-sm leading-relaxed text-neutral-600">{detail}</p></div>)}
      </div>
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {portfolioProjects.map((project) => <article key={project.id} className="group overflow-hidden rounded-2xl border border-atelier-stone bg-white shadow-[0_12px_35px_rgba(41,39,36,.08)]">
          <div className="relative aspect-[4/3] overflow-hidden bg-[#e5e0d6]">
            <img src={projectImage(project.id, 900)} srcSet={`${projectImage(project.id, 560)} 560w, ${projectImage(project.id, 900)} 900w, ${projectImage(project.id, 1280)} 1280w`} sizes="(min-width: 1024px) 31vw, (min-width: 640px) 47vw, 92vw" alt={project.alt} loading="lazy" decoding="async" className="h-full w-full object-cover transition duration-500 ease-out group-hover:scale-[1.035]" />
            <span className="absolute left-3 top-3 rounded-full border border-white/60 bg-white/92 px-3 py-1.5 text-[.68rem] font-semibold uppercase tracking-wider text-atelier-accent shadow-sm backdrop-blur">Alcance {project.tier}</span>
          </div>
          <div className="p-5"><p className="text-xs font-semibold uppercase tracking-wider text-atelier-accent">{project.type}</p><h3 className="mt-2 text-xl font-semibold">{project.title}</h3><p className="mt-3 text-sm leading-relaxed text-neutral-600">{project.description}</p></div>
        </article>)}
      </div>
      <p className="mt-6 text-xs leading-relaxed text-neutral-500">Las imágenes son referencias académicas y no obras construidas por ATELIER. Los niveles de alcance son orientativos y no equivalen a una cotización ni incluyen ejecución de obra.</p>
    </div>
  </section>;
}

function StartLink({ className = primary, children }: { className?: string; children: ReactNode }) {
  const { usuario } = useAuth();
  return <Link className={className} to={usuario ? '/proyectos' : '/registro'}>{children}</Link>;
}

export function PublicLayout() {
  const { usuario } = useAuth();
  const location = useLocation();
  const [menuAbierto, setMenuAbierto] = useState(false);
  useEffect(() => { setMenuAbierto(false); }, [location.pathname]);
  useEffect(() => {
    if (!menuAbierto) return;
    const cerrar = (event: KeyboardEvent) => { if (event.key === 'Escape') setMenuAbierto(false); };
    window.addEventListener('keydown', cerrar);
    return () => window.removeEventListener('keydown', cerrar);
  }, [menuAbierto]);
  return <div className="flex min-h-screen min-w-0 flex-col overflow-x-clip bg-atelier-paper text-atelier-ink">
    <a href="#contenido" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-white focus:p-3">Saltar al contenido</a>
    <header className="sticky top-0 z-40 border-b border-atelier-stone bg-white/95 backdrop-blur">
      <nav className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 px-4 py-3 sm:px-6 md:flex md:justify-between md:px-9 md:py-4" aria-label="Navegación principal">
        <Link to="/" aria-label="ATELIER 302, ir al inicio" className="w-fit max-w-full"><AtelierLogo className="h-auto w-36 sm:w-40 md:w-48" /></Link>
        <div className="hidden items-center gap-6 text-sm font-medium md:flex lg:gap-8">
          {navigation.map(({ to, label, end }) => <NavLink key={to} to={to} end={end} className={({ isActive }) => `border-b-2 py-1 transition-colors ${isActive ? 'border-atelier-accent text-atelier-accent' : 'border-transparent hover:text-atelier-accent'}`}>{label}</NavLink>)}
        </div>
        <Link to={usuario ? '/dashboard' : '/login'} className="hidden min-h-11 items-center rounded-lg border border-atelier-stone px-4 py-2 text-sm font-semibold hover:border-atelier-accent md:inline-flex">{usuario ? 'Ir al panel' : 'Ingresar'}</Link>
        <button type="button" aria-expanded={menuAbierto} aria-controls="menu-publico" aria-label={menuAbierto ? 'Cerrar navegación' : 'Abrir navegación'} onClick={() => setMenuAbierto((actual) => !actual)} className="inline-flex size-11 items-center justify-center rounded-lg border border-atelier-stone text-atelier-ink md:hidden">
          {menuAbierto ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
        <div id="menu-publico" className={`${menuAbierto ? 'grid' : 'hidden'} col-span-2 mt-3 gap-1 border-t border-atelier-stone pt-3 md:hidden`}>
          {navigation.map(({ to, label, end }) => <NavLink key={to} to={to} end={end} className={({ isActive }) => `rounded-lg px-3 py-3 text-base font-medium ${isActive ? 'bg-atelier-paper text-atelier-accent' : 'hover:bg-atelier-paper'}`}>{label}</NavLink>)}
          <Link to={usuario ? '/dashboard' : '/login'} className="mt-2 inline-flex min-h-12 items-center justify-center rounded-lg bg-atelier-ink px-4 py-3 font-semibold text-white">{usuario ? 'Ir al panel' : 'Ingresar'}</Link>
        </div>
      </nav>
    </header>
    <main id="contenido" className="min-w-0 flex-1"><Outlet /></main>
    <footer className="border-t border-atelier-stone bg-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-9 sm:px-6 md:grid-cols-[1fr_auto] md:px-9">
        <div><AtelierLogo className="h-auto w-44" /><p className="mt-4 max-w-sm text-sm text-neutral-600">Arquitectura y gestión de proyectos con un proceso claro para cada participante.</p></div>
        <nav aria-label="Navegación del pie de página" className="grid grid-cols-2 items-start gap-x-8 gap-y-3 text-sm font-medium sm:flex sm:flex-wrap sm:gap-x-6">{navigation.map(({ to, label }) => <Link key={to} to={to} className="hover:text-atelier-accent">{label}</Link>)}</nav>
      </div>
    </footer>
  </div>;
}

function PlanIllustration() {
  return <svg viewBox="0 0 620 520" aria-hidden="true" className="absolute inset-0 h-full w-full">
    <defs><pattern id="plan-grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M 32 0 L 0 0 0 32" fill="none" stroke="#b9b2a6" strokeWidth="0.8" /></pattern></defs>
    <rect width="620" height="520" fill="#e5e0d6" /><rect width="620" height="520" fill="url(#plan-grid)" />
    <g className="plan-illustration__structure" fill="none" stroke="#554f46" strokeWidth="4" strokeLinecap="square">
      <path d="M 110 100 H 505 V 410 H 110 Z" />
      <path d="M 110 260 H 295 V 100 M 295 260 H 505 M 360 260 V 410" />
      <path d="M 190 260 V 335 H 360 M 360 335 H 505" />
    </g>
    <g className="plan-illustration__accent" fill="none" stroke="#8c4f36" strokeWidth="3"><path d="M 360 335 A 75 75 0 0 1 435 410" /><circle cx="190" cy="165" r="38" /></g>
    <g className="plan-illustration__nodes" fill="#8c4f36"><circle cx="110" cy="100" r="7" /><circle cx="505" cy="410" r="7" /><circle cx="295" cy="260" r="7" /></g>
    <g className="plan-illustration__labels" fill="#554f46" fontFamily="monospace" fontSize="12"><text x="112" y="85">PLANTA / PROYECTO</text><text x="412" y="432">ATELIER 302</text></g>
  </svg>;
}

export function HomePage() {
  return <>
    <BrandIntro />
    <section className="relative isolate overflow-hidden">
      <div className="hero-drafting-lines absolute inset-0 -z-10 opacity-55" aria-hidden="true" />
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-9 sm:px-6 sm:py-14 md:px-9 md:py-16 lg:grid-cols-[minmax(0,1.04fr)_minmax(0,0.96fr)] lg:items-center lg:gap-14 lg:py-20">
        <div className="home-reveal min-w-0 py-3 sm:py-5 lg:py-7">
          <p className="inline-flex min-h-9 items-center rounded-full border border-atelier-stone bg-white/75 px-4 text-xs font-semibold uppercase leading-relaxed tracking-[.18em] text-atelier-accent backdrop-blur sm:tracking-[.24em]">Gestión digital para arquitectura</p>
          <h1 className="mt-5 max-w-2xl text-[clamp(2.5rem,10vw,4.75rem)] font-semibold leading-[.99] tracking-[-0.045em]">Arquitectura que avanza con claridad.</h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-neutral-700 sm:text-lg">Desde la primera solicitud hasta el expediente final, cada decisión, documento y responsable permanece conectado al proyecto.</p>
          <div className="mt-7 grid gap-3 sm:mt-9 sm:flex sm:flex-wrap"><StartLink>Iniciar un proyecto</StartLink><Link className={secondary} to="/servicios">Explorar el proceso</Link></div>
          <div className="mt-8 grid max-w-xl gap-4 border-t border-atelier-stone pt-6 text-sm text-neutral-600 sm:grid-cols-2">
            <p><strong className="block font-semibold text-atelier-ink">Para clientes</strong>Avance, propuestas y documentos en un solo lugar.</p>
            <p><strong className="block font-semibold text-atelier-ink">Para el equipo</strong>Tareas, revisiones y responsabilidades visibles.</p>
          </div>
        </div>
        <div className="home-reveal home-reveal--delay relative">
          <div className="plan-card relative aspect-[6/5] min-h-0 w-full overflow-hidden rounded-[1.75rem] border border-atelier-stone bg-[#e5e0d6] shadow-[0_24px_70px_rgba(41,39,36,.16)] sm:aspect-[5/4] lg:aspect-auto lg:min-h-[520px]">
            <PlanIllustration />
            <div className="absolute right-4 top-4 rounded-xl border border-white/70 bg-white/90 px-4 py-3 shadow-lg backdrop-blur sm:right-5 sm:top-5">
              <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-atelier-accent"><span className="size-2 rounded-full bg-atelier-accent" aria-hidden="true" />Proyecto activo</span>
              <p className="mt-1 text-sm font-semibold">Anteproyecto · Revisión</p>
            </div>
            <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-4 rounded-xl bg-atelier-ink/94 px-4 py-3 text-white shadow-lg sm:bottom-5 sm:left-5 sm:right-auto sm:min-w-64 sm:px-5 sm:py-4">
              <div><p className="text-xs uppercase tracking-[.2em] text-[#d9a58f]">Del plano al proyecto</p><p className="mt-1 text-sm font-medium">Una historia trazable</p></div>
              <span className="font-mono text-xs text-white/55">AT·302</span>
            </div>
          </div>
          <div className="absolute -bottom-5 -right-3 -z-10 size-40 rounded-full bg-[#d9a58f]/35 blur-3xl" aria-hidden="true" />
        </div>
      </div>
    </section>

    <section className="border-y border-atelier-stone bg-white">
      <div className="mx-auto grid max-w-7xl gap-4 px-4 py-10 sm:px-6 md:grid-cols-3 md:px-9 md:py-12">
        <article className="group rounded-2xl border border-transparent p-5 transition-colors hover:border-atelier-stone hover:bg-atelier-paper/60"><Compass className="text-atelier-accent" size={26} strokeWidth={1.5} aria-hidden="true" /><p className="mt-5 text-xs font-semibold uppercase tracking-widest text-atelier-accent">Definir</p><h2 className="mt-2 text-xl font-semibold">Tu solicitud, bien planteada</h2><p className="mt-3 leading-relaxed text-neutral-600">Registra necesidades, ubicación y requerimientos para iniciar con una base compartida.</p></article>
        <article className="group rounded-2xl border border-transparent p-5 transition-colors hover:border-atelier-stone hover:bg-atelier-paper/60"><Layers3 className="text-atelier-accent" size={26} strokeWidth={1.5} aria-hidden="true" /><p className="mt-5 text-xs font-semibold uppercase tracking-widest text-atelier-accent">Desarrollar</p><h2 className="mt-2 text-xl font-semibold">Trabajo coordinado</h2><p className="mt-3 leading-relaxed text-neutral-600">El equipo organiza tareas, estudios, cotizaciones y versiones de propuesta en cada etapa.</p></article>
        <article className="group rounded-2xl border border-transparent p-5 transition-colors hover:border-atelier-stone hover:bg-atelier-paper/60"><FileCheck2 className="text-atelier-accent" size={26} strokeWidth={1.5} aria-hidden="true" /><p className="mt-5 text-xs font-semibold uppercase tracking-widest text-atelier-accent">Consolidar</p><h2 className="mt-2 text-xl font-semibold">Un expediente visible</h2><p className="mt-3 leading-relaxed text-neutral-600">Documentos, observaciones y decisiones conservan su contexto hasta el cierre.</p></article>
      </div>
    </section>

    <section className="overflow-hidden bg-atelier-ink text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 sm:py-18 md:px-9 lg:grid-cols-[minmax(0,.82fr)_minmax(0,1.18fr)] lg:items-center lg:gap-16 lg:py-20">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[.28em] text-[#d9a58f]">Una plataforma, todo el recorrido</p>
          <h2 className="mt-4 text-[clamp(2rem,6vw,3.5rem)] font-semibold leading-[1.05] tracking-tight">El proyecto no se pierde entre mensajes y archivos.</h2>
          <p className="mt-6 max-w-xl leading-relaxed text-neutral-300">ATELIER conecta la solicitud del cliente con el trabajo técnico, las revisiones y el expediente. Cada participante ve lo que necesita y el proyecto conserva su historia.</p>
          <ul className="mt-8 grid gap-4 text-sm text-neutral-200 sm:grid-cols-2 lg:grid-cols-1">
            <li className="border-l border-[#d9a58f] pl-4"><strong className="block text-base text-white">Seguimiento compartido</strong>Estados, tareas y responsables con contexto.</li>
            <li className="border-l border-[#d9a58f] pl-4"><strong className="block text-base text-white">Decisiones trazables</strong>Propuestas, observaciones y versiones vinculadas.</li>
            <li className="border-l border-[#d9a58f] pl-4"><strong className="block text-base text-white">Expediente organizado</strong>Documentos y trámites reunidos por proyecto.</li>
          </ul>
        </div>
        <div className="relative rounded-[1.75rem] border border-white/15 bg-white/8 p-3 shadow-2xl shadow-black/30 sm:p-5">
          <div className="rounded-2xl bg-atelier-paper p-5 text-atelier-ink sm:p-7">
            <div className="flex flex-col gap-4 border-b border-atelier-stone pb-5 sm:flex-row sm:items-center sm:justify-between">
              <div><p className="text-xs font-semibold uppercase tracking-widest text-atelier-accent">Vista del proyecto</p><h3 className="mt-1 text-xl font-semibold sm:text-2xl">Residencia · Anteproyecto</h3></div>
              <span className="w-fit rounded-full bg-[#e7ded1] px-3 py-2 text-xs font-semibold uppercase tracking-wider text-atelier-accent">En revisión</span>
            </div>
            <div className="mt-5 grid gap-3">
              {[['Requerimientos', 'Base aprobada', 'Cliente y encargado'], ['Propuesta arquitectónica', 'Versión vigente', 'Equipo de diseño'], ['Coordinación técnica', 'Tareas en curso', 'Especialistas'], ['Expediente', 'Preparación', 'Documentos y trámites']].map(([title, status, detail]) => <div key={title} className="grid gap-2 rounded-xl border border-atelier-stone bg-white px-4 py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:px-5"><div><p className="font-semibold">{title}</p><p className="mt-1 text-sm text-neutral-500">{detail}</p></div><span className="w-fit rounded-md bg-atelier-paper px-3 py-2 text-xs font-semibold text-atelier-accent">{status}</span></div>)}
            </div>
          </div>
          <div className="absolute -left-16 top-1/3 size-44 rounded-full bg-atelier-accent/20 blur-3xl" aria-hidden="true" />
        </div>
      </div>
    </section>

    <section className="mx-auto flex max-w-7xl flex-col gap-7 px-4 py-12 sm:px-6 sm:py-16 md:flex-row md:items-end md:justify-between md:px-9"><div><p className="text-xs font-semibold uppercase tracking-widest text-atelier-accent">Conoce ATELIER</p><h2 className="mt-3 max-w-2xl text-2xl font-semibold leading-tight sm:text-4xl">Arquitectura y gestión en un mismo proceso.</h2><p className="mt-4 max-w-xl leading-relaxed text-neutral-600">Descubre cómo trabajamos y qué puede esperar cada participante desde el inicio.</p></div><Link to="/nosotros" className="inline-flex min-h-12 w-full shrink-0 items-center justify-center rounded-lg border border-atelier-ink px-5 py-3 font-semibold transition-colors hover:bg-white sm:w-auto">Conocer al equipo</Link></section>
  </>;
}

const servicios = [
  { numero: '01', titulo: 'Diseño arquitectónico', descripcion: 'Del requerimiento inicial a las propuestas de diseño: versiones, revisión del cliente y expediente final en un flujo trazable.', icono: Compass },
  { numero: '02', titulo: 'Coordinación técnica', descripcion: 'Asignaciones, tareas y estudios técnicos ordenados alrededor del proyecto, con documentos y responsables identificados.', icono: Layers3 },
  { numero: '03', titulo: 'Expediente y trámites', descripcion: 'Documentos del expediente y seguimiento de trámites públicos, observaciones y respuestas cuando el proyecto lo requiere.', icono: FileCheck2 },
];

export function ServicesPage() {
  return <>
    <PageIntro eyebrow="Servicios" title="Diseñamos antes de construir." description="ATELIER transforma tus necesidades en espacios claros mediante anteproyectos, planos, vistas 3D, coordinación de especialidades y expediente técnico." />
    <section className="mx-auto grid max-w-7xl gap-5 px-4 pb-12 sm:grid-cols-2 sm:px-6 md:pb-16 md:px-9 lg:grid-cols-3">{servicios.map(({ numero, titulo, descripcion, icono: Icono }) => <article key={numero} className="min-w-0 rounded-xl border border-atelier-stone bg-white p-5 sm:p-6 lg:p-8"><span className="flex items-center justify-between text-atelier-accent"><Icono size={30} strokeWidth={1.5} aria-hidden="true" /><span className="text-xs font-semibold tracking-widest">{numero}</span></span><h2 className="mt-7 text-xl font-semibold sm:mt-8 sm:text-2xl">{titulo}</h2><p className="mt-4 leading-relaxed text-neutral-600">{descripcion}</p></article>)}</section>
    <section aria-labelledby="entregables" className="mx-auto w-full max-w-7xl px-4 pb-14 sm:px-6 md:px-9 md:pb-16"><div className="rounded-2xl bg-atelier-ink p-6 text-white sm:p-8"><p className="text-xs font-semibold uppercase tracking-[.25em] text-[#d9a58f]">Qué recibe el cliente</p><h2 id="entregables" className="mt-3 text-2xl font-semibold sm:text-3xl">Del concepto a un proyecto documentado.</h2><div className="mt-7 grid gap-5 md:grid-cols-3"><div className="border-l border-[#d9a58f] pl-4"><h3 className="font-semibold">Planos arquitectónicos</h3><p className="mt-2 text-sm leading-relaxed text-neutral-300">Plantas, cortes, elevaciones, distribución y detalles según el alcance.</p></div><div className="border-l border-[#d9a58f] pl-4"><h3 className="font-semibold">Visualización 3D</h3><p className="mt-2 text-sm leading-relaxed text-neutral-300">Volumetría, fachadas, materiales e interiores para decidir antes de construir.</p></div><div className="border-l border-[#d9a58f] pl-4"><h3 className="font-semibold">Expediente coordinado</h3><p className="mt-2 text-sm leading-relaxed text-neutral-300">Arquitectura y especialidades organizadas para trámites o futura ejecución.</p></div></div></div></section>
    <ProjectGallery />
    <PublicCallout />
  </>;
}

function PageIntro({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return <section className="mx-auto w-full max-w-7xl px-4 pb-9 pt-10 sm:px-6 sm:pb-10 sm:pt-14 md:px-9 md:pb-14 md:pt-20"><p className="text-xs font-semibold uppercase tracking-[.24em] text-atelier-accent sm:tracking-[.28em]">{eyebrow}</p><h1 className="mt-4 max-w-3xl text-[clamp(2.25rem,9vw,3.75rem)] font-semibold leading-[1.08] tracking-tight">{title}</h1><p className="mt-5 max-w-2xl text-base leading-relaxed text-neutral-700 sm:mt-6 sm:text-lg">{description}</p></section>;
}

function PublicCallout() {
  return <section className="bg-atelier-ink text-white"><div className="mx-auto flex max-w-7xl flex-col gap-7 px-4 py-10 sm:px-6 sm:py-12 md:flex-row md:items-center md:justify-between md:px-9"><div className="min-w-0"><p className="text-xs font-semibold uppercase tracking-widest text-[#d9a58f]">Siguiente paso</p><h2 className="mt-2 text-2xl font-semibold leading-tight sm:text-3xl">Cuéntanos qué necesitas.</h2><p className="mt-3 text-sm leading-relaxed text-neutral-300">Crea tu cuenta y registra la solicitud para iniciar el seguimiento.</p></div><StartLink className="inline-flex min-h-12 w-full shrink-0 items-center justify-center rounded-lg bg-white px-5 py-3 text-center font-semibold text-atelier-ink hover:bg-atelier-paper sm:w-auto">Iniciar una solicitud</StartLink></div></section>;
}

export function AboutPage() {
  return <>
    <PageIntro eyebrow="Nosotros" title="Arquitectura y gestión en un mismo proceso." description="ATELIER 302 Arquitectos y Asociados organiza el desarrollo del proyecto alrededor de las necesidades del cliente y el trabajo coordinado del equipo." />
    <section className="mx-auto grid max-w-7xl gap-5 px-4 pb-12 sm:px-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-8 md:px-9 md:pb-16"><div className="min-w-0 rounded-xl bg-atelier-ink p-6 text-white sm:p-8 md:p-10"><p className="text-xs font-semibold uppercase tracking-widest text-[#d9a58f]">Nuestra forma de trabajar</p><h2 className="mt-5 text-2xl font-semibold leading-tight sm:text-3xl">Una historia clara para cada proyecto.</h2><p className="mt-5 leading-relaxed text-neutral-300 sm:mt-6">Los requerimientos, decisiones, documentos y cambios de estado se registran para que cada participante pueda seguir el avance que le corresponde.</p></div><div className="grid min-w-0 gap-4"><article className="rounded-xl border border-atelier-stone bg-white p-5 sm:p-6"><h2 className="text-xl font-semibold">Colaboración</h2><p className="mt-3 leading-relaxed text-neutral-600">Clientes, encargados y especialistas participan en etapas definidas, con tareas y responsabilidades visibles.</p></article><article className="rounded-xl border border-atelier-stone bg-white p-5 sm:p-6"><h2 className="text-xl font-semibold">Trazabilidad</h2><p className="mt-3 leading-relaxed text-neutral-600">Cada propuesta, observación y documento conserva su contexto dentro del expediente del proyecto.</p></article></div></section>
    <PublicCallout />
  </>;
}

export function ContactPage() {
  return <>
    <PageIntro eyebrow="Contacto" title="Empecemos por tu proyecto." description="El canal de atención disponible es la plataforma ATELIER. Desde tu cuenta puedes registrar una solicitud y seguir las respuestas del equipo." />
    <section className="mx-auto grid max-w-7xl gap-5 px-4 pb-12 sm:px-6 md:px-9 md:pb-16 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]"><div className="min-w-0 rounded-xl border border-atelier-stone bg-white p-5 sm:p-6 md:p-9"><h2 className="text-2xl font-semibold">Cómo iniciar</h2><ol className="mt-7 grid gap-6"><li className="flex min-w-0 gap-4 sm:gap-5"><span className="shrink-0 text-xl font-semibold text-atelier-accent">01</span><div className="min-w-0"><h3 className="font-semibold">Crea tu cuenta de cliente</h3><p className="mt-1 text-sm leading-relaxed text-neutral-600">Registra tus datos para acceder a la plataforma.</p></div></li><li className="flex min-w-0 gap-4 sm:gap-5"><span className="shrink-0 text-xl font-semibold text-atelier-accent">02</span><div className="min-w-0"><h3 className="font-semibold">Presenta tu solicitud</h3><p className="mt-1 text-sm leading-relaxed text-neutral-600">Describe el proyecto y sus requerimientos desde Proyectos.</p></div></li><li className="flex min-w-0 gap-4 sm:gap-5"><span className="shrink-0 text-xl font-semibold text-atelier-accent">03</span><div className="min-w-0"><h3 className="font-semibold">Sigue el avance</h3><p className="mt-1 text-sm leading-relaxed text-neutral-600">Consulta estados, propuestas, documentos y notificaciones en tu cuenta.</p></div></li></ol><div className="mt-8"><StartLink>Iniciar una solicitud</StartLink></div></div><aside className="flex min-w-0 flex-col justify-center rounded-xl bg-[#e7ded1] p-5 sm:p-6 md:p-9"><p className="text-xs font-semibold uppercase tracking-widest text-atelier-accent">¿Ya tienes cuenta?</p><h2 className="mt-3 text-2xl font-semibold">Continúa desde tu espacio.</h2><p className="mt-4 leading-relaxed text-neutral-700">Inicia sesión para revisar tus proyectos y responder a las novedades.</p><Link className="mt-6 inline-flex min-h-11 items-center font-semibold text-atelier-accent hover:underline sm:mt-7" to="/login">Ingresar a la plataforma</Link></aside></section>
  </>;
}
