import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { resendVerification, verifyEmail } from '../api/authApi';
import { AuthCard } from './LoginPage';

export function VerifyEmailPage() {
  const { hash } = useLocation();
  const navigate = useNavigate();
  const token = new URLSearchParams(hash.slice(1)).get('token');
  const [estado, setEstado] = useState<'idle' | 'loading' | 'ok' | 'error'>('idle');
  const [reenvio, setReenvio] = useState<'idle' | 'loading' | 'ok' | 'error'>('idle');
  async function confirmar() {
    if (!token) return;
    setEstado('loading');
    try { await verifyEmail(token); navigate('/verificar-correo', { replace: true }); setEstado('ok'); }
    catch { setEstado('error'); }
  }
  async function reenviar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const correo = String(new FormData(event.currentTarget).get('correo') ?? '').trim();
    setReenvio('loading');
    try { await resendVerification(correo); setReenvio('ok'); }
    catch { setReenvio('error'); }
  }
  return <AuthCard title="Confirmar correo">
    {token && estado !== 'ok' && <div className="grid gap-3">
      <p className="text-sm">Confirma que quieres activar esta cuenta de ATELIER.</p>
      <button disabled={estado === 'loading'} onClick={() => void confirmar()} className="rounded-md bg-atelier-accent px-4 py-3 font-semibold text-white disabled:opacity-60">{estado === 'loading' ? 'Confirmando…' : 'Confirmar mi correo'}</button>
      {estado === 'error' && <p role="alert" className="text-sm text-red-700">El enlace no es válido o venció. Solicita otro abajo.</p>}
    </div>}
    {estado === 'ok' && <p role="status" className="text-sm">Correo confirmado. Ya puedes <Link className="font-semibold text-atelier-accent underline" to="/login">iniciar sesión</Link>.</p>}
    {estado !== 'ok' && <form onSubmit={(event) => void reenviar(event)} className="mt-6 grid gap-3 border-t border-atelier-stone pt-5">
      <label className="grid gap-1 text-sm font-medium">Reenviar enlace a mi correo<input name="correo" type="email" required autoComplete="email" className="rounded-md border border-atelier-stone bg-white px-3 py-2.5" /></label>
      <button disabled={reenvio === 'loading'} className="rounded-md border border-atelier-accent px-4 py-2.5 font-semibold text-atelier-accent disabled:opacity-60">{reenvio === 'loading' ? 'Enviando…' : 'Reenviar'}</button>
      {reenvio === 'ok' && <p role="status" className="text-sm">Si la cuenta está pendiente, enviaremos otro enlace.</p>}
      {reenvio === 'error' && <p role="alert" className="text-sm text-red-700">No pudimos procesar el envío. Intenta más tarde.</p>}
    </form>}
  </AuthCard>;
}
