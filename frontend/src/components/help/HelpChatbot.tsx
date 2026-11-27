import { MessageCircle, RotateCcw, Send, Sparkles, X } from 'lucide-react';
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

export function HelpChatbot() {
  const { usuario } = useAuth();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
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

  return (
    <>
      {!open && (
        <div className="fixed bottom-4 right-4 z-50 flex items-end gap-2 sm:bottom-6 sm:right-6">
          <span className="assistant-nudge mb-2 hidden rounded-full border border-atelier-stone bg-white px-4 py-2 text-sm font-semibold text-atelier-ink shadow-lg sm:block">¿Te ayudo?</span>
          <button type="button" onClick={() => setOpen(true)} className="assistant-launcher relative grid size-16 place-items-center rounded-full border-2 border-white bg-atelier-ink shadow-[0_16px_35px_rgba(41,39,36,.3)] transition-transform hover:scale-105" aria-label="Abrir asistente de ayuda">
            <AtelierAssistantAvatar className="size-14" />
            <span className="absolute -right-1 -top-1 grid size-6 place-items-center rounded-full bg-atelier-accent text-white"><MessageCircle size={14} aria-hidden="true" /></span>
          </button>
        </div>
      )}

      {open && (
        <section className="assistant-panel fixed inset-x-3 bottom-3 z-50 flex max-h-[calc(100svh-1.5rem)] min-h-[min(620px,calc(100svh-1.5rem))] flex-col overflow-hidden rounded-[1.5rem] border border-atelier-stone bg-white shadow-[0_28px_80px_rgba(41,39,36,.3)] sm:inset-x-auto sm:bottom-6 sm:right-6 sm:h-[min(680px,calc(100svh-3rem))] sm:min-h-0 sm:w-[400px]" role="dialog" aria-modal="false" aria-label="Asistente de ayuda Lía">
          <header className="relative overflow-hidden bg-atelier-ink px-5 pb-5 pt-4 text-white">
            <div className="assistant-header-grid absolute inset-0 opacity-30" aria-hidden="true" />
            <div className="relative flex items-center gap-3">
              <AtelierAssistantAvatar className="size-14 shrink-0 assistant-avatar" />
              <div className="min-w-0 flex-1"><p className="flex items-center gap-2 text-lg font-semibold">Lía <Sparkles size={16} className="text-[#d9a58f]" aria-hidden="true" /></p><p className="text-sm text-white/70">Asistente de ATELIER 302</p></div>
              <button type="button" onClick={restart} className="grid size-11 place-items-center rounded-full text-white/75 hover:bg-white/10 hover:text-white" aria-label="Reiniciar conversación"><RotateCcw size={18} /></button>
              <button type="button" onClick={() => setOpen(false)} className="grid size-11 place-items-center rounded-full text-white/75 hover:bg-white/10 hover:text-white" aria-label="Cerrar asistente"><X size={21} /></button>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto bg-[#faf8f3] px-4 py-5" aria-live="polite">
            <div className="grid gap-4">
              {messages.map((message) => (
                <div key={message.id} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[88%] rounded-2xl px-4 py-3 text-[15px] leading-relaxed ${message.role === 'user' ? 'rounded-br-md bg-atelier-ink text-white' : 'rounded-bl-md border border-atelier-stone bg-white text-atelier-ink shadow-sm'}`}>
                    <p className="whitespace-pre-line">{message.content}</p>
                    {message.action && <Link to={message.action.to} onClick={() => setOpen(false)} className="mt-3 inline-flex min-h-10 items-center rounded-lg bg-atelier-paper px-3 py-2 text-sm font-semibold text-atelier-accent hover:bg-[#e7ded1]">{message.action.label}</Link>}
                  </div>
                </div>
              ))}
              {loading && <div className="flex justify-start"><div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-atelier-stone bg-white px-4 py-4" aria-label="Lía está escribiendo"><span className="assistant-typing-dot size-2 rounded-full bg-atelier-accent" /><span className="assistant-typing-dot size-2 rounded-full bg-atelier-accent" /><span className="assistant-typing-dot size-2 rounded-full bg-atelier-accent" /></div></div>}
              <div ref={listEndRef} />
            </div>
          </div>

          <div className="border-t border-atelier-stone bg-white px-4 pb-4 pt-3">
            <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
              {usuario && <button type="button" onClick={explainCurrentSection} className="min-h-10 shrink-0 rounded-full border border-atelier-stone px-3 text-sm font-medium hover:border-atelier-accent">Ayuda en esta sección</button>}
              {quickAnswers.map((item) => <button key={item.id} type="button" onClick={() => answerQuickly(item)} className="min-h-10 shrink-0 rounded-full border border-atelier-stone px-3 text-sm font-medium hover:border-atelier-accent">{item.label}</button>)}
            </div>
            <form onSubmit={(event) => void submit(event)} className="flex items-end gap-2">
              <label className="sr-only" htmlFor="assistant-question">Escribe tu pregunta</label>
              <textarea id="assistant-question" value={question} onChange={(event) => setQuestion(event.target.value.slice(0, 600))} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); event.currentTarget.form?.requestSubmit(); } }} rows={1} maxLength={600} placeholder="Escribe tu pregunta…" className="max-h-28 min-h-12 flex-1 resize-none rounded-xl border border-atelier-stone bg-[#faf8f3] px-4 py-3 outline-none focus:border-atelier-accent" />
              <button type="submit" disabled={!question.trim() || loading} className="grid size-12 shrink-0 place-items-center rounded-xl bg-atelier-accent text-white disabled:cursor-not-allowed disabled:opacity-45" aria-label="Enviar pregunta"><Send size={19} /></button>
            </form>
            <p className="mt-2 text-center text-xs text-neutral-500">No compartas contraseñas ni datos sensibles. La IA puede equivocarse.</p>
          </div>
        </section>
      )}
    </>
  );
}
