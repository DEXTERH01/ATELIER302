import { EyeOff, MessageCircle, RotateCcw, Send, Sparkles, X } from 'lucide-react';
import { type FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { consultarAsistente, type MensajeAsistente } from '../../features/asistente/api/asistenteApi';
import { useAuth } from '../../features/auth/AuthContext';
import { errorMessage } from '../../lib/api/errorMessage';
import type { Rol } from '../../types/auth';
import { AtelierAssistantAvatar } from './AtelierAssistantAvatar';

type ChatMessage = {
  id: number;
  role: 'assistant' | 'user';
  content: string;
  action?: { label: string; to: string };
};

type QuickAnswer = {
  id: string;
  label: string;
  answer: string;
  action?: { label: string; to: string };
  roles?: Rol[];
  public?: boolean;
};

const INITIAL_MESSAGE: ChatMessage = {
  id: 1,
  role: 'assistant',
  content: 'Hola, soy Lía. Puedo ayudarte a ubicar cada paso dentro de ATELIER. ¿Qué necesitas hacer?',
};

const QUICK_ANSWERS: QuickAnswer[] = [
  {
    id: 'inicio',
    label: '¿Cómo inicio un proyecto?',
    answer: 'Crea tu cuenta de cliente, ingresa a Proyectos y registra una nueva solicitud. Empieza con la ubicación y una descripción clara; luego podrás completar los requerimientos.',
    action: { label: 'Crear una cuenta', to: '/registro' },
    public: true,
    roles: ['CLIENTE'],
  },
  {
    id: 'requerimientos',
    label: 'Completar requerimientos',
    answer: 'Abre tu proyecto y entra en la sección de requerimientos. Mientras esté en Solicitud registrada o Datos incompletos podrás actualizar necesidades, ubicación y datos de partida.',
    action: { label: 'Abrir mis proyectos', to: '/proyectos' },
    roles: ['CLIENTE'],
  },
  {
    id: 'propuesta',
    label: 'Revisar una propuesta',
    answer: 'Cuando recibas una propuesta, abre el proyecto y busca la sección Propuestas. Allí puedes revisar la versión vigente, dar conformidad o registrar observaciones.',
    action: { label: 'Ir a proyectos', to: '/proyectos' },
    roles: ['CLIENTE'],
  },
  {
    id: 'comprobante',
    label: 'Subir un comprobante',
    answer: 'Dentro del proyecto abre Comercial, selecciona la cotización aceptada y registra el pago con un comprobante PDF, JPG o PNG. El administrador validará el documento.',
    action: { label: 'Ir a proyectos', to: '/proyectos' },
    roles: ['CLIENTE'],
  },
  {
    id: 'notificaciones',
    label: 'Entender mis avisos',
    answer: 'La bandeja de Notificaciones reúne cambios importantes, tareas, pagos, propuestas y observaciones. Los avisos vinculados permiten abrir directamente el proyecto relacionado.',
    action: { label: 'Ver notificaciones', to: '/notificaciones' },
    roles: ['CLIENTE', 'ESPECIALISTA', 'ENCARGADO', 'ADMINISTRADOR'],
  },
  {
    id: 'equipo',
    label: 'Coordinar el proyecto',
    answer: 'Desde el detalle de un proyecto puedes revisar requerimientos, cotizaciones, equipo y tareas, estudios, propuestas, expediente y trámites según tu rol.',
    action: { label: 'Abrir proyectos', to: '/proyectos' },
    roles: ['ENCARGADO', 'ADMINISTRADOR'],
  },
  {
    id: 'tareas',
    label: 'Ver mis tareas',
    answer: 'Abre Proyectos y entra en uno donde tengas una asignación activa. En Equipo y tareas podrás iniciar o completar únicamente las tareas que te corresponden.',
    action: { label: 'Abrir proyectos', to: '/proyectos' },
    roles: ['ESPECIALISTA'],
  },
  {
    id: 'plataforma',
    label: '¿Qué puedo hacer aquí?',
    answer: 'ATELIER conecta solicitudes, requerimientos, cotizaciones, pagos, trabajo técnico, propuestas, documentos y trámites. Crea una cuenta para iniciar y seguir tu proyecto.',
    action: { label: 'Conocer el proceso', to: '/servicios' },
    public: true,
  },
];

const ROUTE_HELP: Record<string, string> = {
  '/dashboard': 'El Resumen concentra accesos y señales principales de tu cuenta.',
  '/proyectos': 'En Proyectos encuentras las solicitudes y expedientes permitidos para tu rol. Abre uno para consultar sus etapas y acciones.',
  '/notificaciones': 'En Notificaciones puedes filtrar avisos pendientes, marcarlos como leídos y abrir el proyecto relacionado.',
  '/perfil': 'En Mi perfil puedes actualizar nombres, apellidos y teléfono. El correo y el rol son datos de solo lectura.',
  '/pagos': 'En Pagos el administrador revisa comprobantes pendientes y decide si corresponde validarlos o rechazarlos.',
  '/reportes': 'En Reportes los gestores descargan libros Excel de proyectos, pagos, carga técnica y tareas.',
};

let messageSequence = 1;
const GREETING_COUNT_KEY = 'atelier-assistant-greetings';

function greetingCount() {
  try {
    return Number(window.sessionStorage.getItem(GREETING_COUNT_KEY) ?? '0');
  } catch {
    return 0;
  }
}

function saveGreetingCount(count: number) {
  try {
    window.sessionStorage.setItem(GREETING_COUNT_KEY, String(count));
  } catch {
    // El saludo sigue siendo opcional aunque el navegador bloquee sessionStorage.
  }
}

export function HelpChatbot() {
  const { usuario } = useAuth();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [docked, setDocked] = useState(false);
  const [greetingVisible, setGreetingVisible] = useState(false);
  const [greetingCycle, setGreetingCycle] = useState(0);
  const listEndRef = useRef<HTMLDivElement>(null);

  const quickAnswers = useMemo(() => QUICK_ANSWERS.filter((item) => {
    if (!usuario) return item.public;
    return item.roles?.includes(usuario.rol);
  }).slice(0, 4), [usuario]);

  useEffect(() => {
    if (!open) return;
    const closeWithEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', closeWithEscape);
    return () => window.removeEventListener('keydown', closeWithEscape);
  }, [open]);

  useEffect(() => {
    listEndRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' });
  }, [messages, loading]);

  useEffect(() => {
    if (open || docked) return;
    const count = greetingCount();
    if (count >= 2) return;

    let hideTimer: number | undefined;
    const showTimer = window.setTimeout(() => {
      setGreetingVisible(true);
      saveGreetingCount(count + 1);
      hideTimer = window.setTimeout(() => {
        setGreetingVisible(false);
        setGreetingCycle((current) => current + 1);
      }, 6_500);
    }, count === 0 ? 7_000 : 120_000);

    return () => {
      window.clearTimeout(showTimer);
      if (hideTimer) window.clearTimeout(hideTimer);
    };
  }, [docked, greetingCycle, open]);

  function appendMessage(message: Omit<ChatMessage, 'id'>) {
    setMessages((current) => [...current, { ...message, id: ++messageSequence }]);
  }

  function answerQuickly(item: QuickAnswer) {
    appendMessage({ role: 'user', content: item.label });
    window.setTimeout(() => appendMessage({ role: 'assistant', content: item.answer, action: item.action }), 180);
  }

  function explainCurrentSection() {
    const specific = location.pathname.startsWith('/proyectos/')
      ? 'Estás en el detalle de un proyecto. Recorre sus secciones para consultar información comercial, equipo, estudios, propuestas, expediente y trámites según tu rol.'
      : ROUTE_HELP[location.pathname] ?? 'Puedo orientarte sobre esta sección. Describe qué deseas completar y te indicaré el siguiente paso disponible.';
    appendMessage({ role: 'user', content: '¿Qué puedo hacer en esta sección?' });
    appendMessage({ role: 'assistant', content: specific });
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const content = question.trim();
    if (!content || loading) return;
    setQuestion('');
    const userMessage: ChatMessage = { id: ++messageSequence, role: 'user', content };
    setMessages((current) => [...current, userMessage]);

    if (!usuario) {
      appendMessage({
        role: 'assistant',
        content: 'Para responder preguntas personalizadas necesito que inicies sesión. Puedes usar las respuestas rápidas o entrar a tu cuenta.',
        action: { label: 'Iniciar sesión', to: '/login' },
      });
      return;
    }

    setLoading(true);
    try {
      const history: MensajeAsistente[] = [...messages, userMessage]
        .filter((message) => message.role === 'user' || message.role === 'assistant')
        .slice(-8)
        .map((message) => ({ rol: message.role, contenido: message.content }));
      const response = await consultarAsistente(history, location.pathname);
      appendMessage({ role: 'assistant', content: response });
    } catch (error) {
      appendMessage({ role: 'assistant', content: `${errorMessage(error)} Mientras tanto, prueba una de las respuestas rápidas.` });
    } finally {
      setLoading(false);
    }
  }

  function restart() {
    setMessages([INITIAL_MESSAGE]);
    setQuestion('');
  }

  function openAssistant() {
    setGreetingVisible(false);
    setDocked(false);
    setOpen(true);
  }

  function dismissGreeting() {
    setGreetingVisible(false);
    setGreetingCycle((current) => current + 1);
  }

  function hideAssistant() {
    setGreetingVisible(false);
    setOpen(false);
    setDocked(true);
  }

  return (
    <>
      {docked && !open && (
        <button type="button" onClick={openAssistant} className="assistant-dock fixed bottom-24 right-0 z-50 grid h-12 w-9 place-items-center rounded-l-full border border-r-0 border-atelier-stone bg-white text-atelier-accent shadow-lg transition-[width] hover:w-12 sm:bottom-28" aria-label="Mostrar asistente de ayuda">
          <MessageCircle size={19} aria-hidden="true" />
        </button>
      )}

      {!open && !docked && (
        <div className="fixed bottom-3 right-3 z-50 flex max-w-[calc(100vw-1.5rem)] flex-col items-end gap-2 sm:bottom-6 sm:right-6">
          {greetingVisible && (
            <div className="assistant-greeting relative max-w-[min(280px,calc(100vw-2rem))] rounded-[1.5rem] rounded-br-md border border-atelier-stone bg-white p-4 pr-11 text-atelier-ink shadow-[0_16px_45px_rgba(41,39,36,.18)]" role="status">
              <button type="button" onClick={dismissGreeting} className="absolute right-2 top-2 grid size-9 place-items-center rounded-full text-neutral-500 hover:bg-atelier-paper" aria-label="Ocultar saludo"><X size={17} /></button>
              <p className="font-semibold">Hola, soy Lía</p>
              <p className="mt-1 text-sm leading-relaxed text-neutral-600">Estoy por aquí si necesitas ubicar el siguiente paso de tu proyecto.</p>
            </div>
          )}
          <button type="button" onClick={openAssistant} className="assistant-launcher relative grid size-13 place-items-center rounded-full border-2 border-white bg-atelier-ink shadow-[0_12px_28px_rgba(41,39,36,.26)] transition-transform hover:scale-105 sm:size-16" aria-label="Abrir asistente de ayuda">
            <AtelierAssistantAvatar className="size-11 sm:size-14" />
            <span className="absolute -right-1 -top-1 grid size-6 place-items-center rounded-full bg-atelier-accent text-white"><MessageCircle size={14} aria-hidden="true" /></span>
          </button>
        </div>
      )}

      {open && (
        <section className="assistant-panel fixed inset-x-2 bottom-2 z-50 flex h-[min(72svh,620px)] min-h-[360px] flex-col overflow-hidden rounded-[2rem] border border-atelier-stone bg-white shadow-[0_28px_80px_rgba(41,39,36,.28)] sm:inset-x-auto sm:bottom-6 sm:right-6 sm:h-[min(680px,calc(100svh-3rem))] sm:min-h-0 sm:w-[400px]" role="dialog" aria-modal="false" aria-label="Asistente de ayuda Lía">
          <header className="relative overflow-hidden rounded-b-[2rem] bg-atelier-ink px-5 pb-6 pt-4 text-white">
            <div className="assistant-header-grid absolute inset-0 opacity-30" aria-hidden="true" />
            <div className="absolute -right-8 -top-12 size-32 rounded-full bg-atelier-accent/35 blur-2xl" aria-hidden="true" />
            <div className="relative flex items-center gap-3">
              <AtelierAssistantAvatar className="size-14 shrink-0 assistant-avatar" />
              <div className="min-w-0 flex-1"><p className="flex items-center gap-2 text-lg font-semibold">Lía <Sparkles size={16} className="text-[#d9a58f]" aria-hidden="true" /></p><p className="text-sm text-white/70">Asistente de ATELIER 302</p></div>
              <button type="button" onClick={restart} className="grid size-11 place-items-center rounded-full text-white/75 hover:bg-white/10 hover:text-white" aria-label="Reiniciar conversación"><RotateCcw size={18} /></button>
              <button type="button" onClick={() => setOpen(false)} className="grid size-11 place-items-center rounded-full text-white/75 hover:bg-white/10 hover:text-white" aria-label="Cerrar asistente"><X size={21} /></button>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto bg-[radial-gradient(circle_at_top_left,#fff_0,#faf8f3_52%)] px-4 py-5" aria-live="polite">
            <div className="grid gap-4">
              {messages.map((message) => (
                <div key={message.id} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[88%] rounded-[1.35rem] px-4 py-3 text-[15px] leading-relaxed ${message.role === 'user' ? 'rounded-br-md bg-atelier-ink text-white' : 'rounded-bl-md border border-atelier-stone bg-white text-atelier-ink shadow-sm'}`}>
                    <p className="whitespace-pre-line">{message.content}</p>
                    {message.action && <Link to={message.action.to} onClick={() => setOpen(false)} className="mt-3 inline-flex min-h-10 items-center rounded-lg bg-atelier-paper px-3 py-2 text-sm font-semibold text-atelier-accent hover:bg-[#e7ded1]">{message.action.label}</Link>}
                  </div>
                </div>
              ))}
              {loading && <div className="flex justify-start"><div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-atelier-stone bg-white px-4 py-4" aria-label="Lía está escribiendo"><span className="assistant-typing-dot size-2 rounded-full bg-atelier-accent" /><span className="assistant-typing-dot size-2 rounded-full bg-atelier-accent" /><span className="assistant-typing-dot size-2 rounded-full bg-atelier-accent" /></div></div>}
              <div ref={listEndRef} />
            </div>
          </div>

          <div className="rounded-t-[1.75rem] border-t border-atelier-stone bg-white px-4 pb-3 pt-3 shadow-[0_-8px_30px_rgba(41,39,36,.04)]">
            <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
              {usuario && <button type="button" onClick={explainCurrentSection} className="min-h-10 shrink-0 rounded-full border border-atelier-stone px-3 text-sm font-medium hover:border-atelier-accent">Ayuda en esta sección</button>}
              {quickAnswers.map((item) => <button key={item.id} type="button" onClick={() => answerQuickly(item)} className="min-h-10 shrink-0 rounded-full border border-atelier-stone px-3 text-sm font-medium hover:border-atelier-accent">{item.label}</button>)}
            </div>
            <form onSubmit={(event) => void submit(event)} className="flex items-end gap-2">
              <label className="sr-only" htmlFor="assistant-question">Escribe tu pregunta</label>
              <textarea id="assistant-question" value={question} onChange={(event) => setQuestion(event.target.value.slice(0, 600))} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); event.currentTarget.form?.requestSubmit(); } }} rows={1} maxLength={600} placeholder="Escribe tu pregunta…" className="max-h-28 min-h-12 flex-1 resize-none rounded-[1.25rem] border border-atelier-stone bg-[#faf8f3] px-4 py-3 outline-none focus:border-atelier-accent" />
              <button type="submit" disabled={!question.trim() || loading} className="grid size-12 shrink-0 place-items-center rounded-full bg-atelier-accent text-white disabled:cursor-not-allowed disabled:opacity-45" aria-label="Enviar pregunta"><Send size={19} /></button>
            </form>
            <p className="mt-2 text-center text-xs text-neutral-500">No compartas contraseñas ni datos sensibles. La IA puede equivocarse.</p>
            <button type="button" onClick={hideAssistant} className="mx-auto mt-1 flex min-h-9 items-center gap-2 rounded-full px-3 text-xs font-medium text-neutral-500 hover:bg-atelier-paper hover:text-atelier-ink"><EyeOff size={14} aria-hidden="true" />Ocultar por ahora</button>
          </div>
        </section>
      )}
    </>
  );
}
