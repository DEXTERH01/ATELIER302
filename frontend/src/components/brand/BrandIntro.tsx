import { useCallback, useEffect, useState } from 'react';
import { AtelierLogo } from './AtelierLogo';

const INTRO_SEEN_KEY = 'atelier-brand-intro-seen';

function introAlreadySeen() {
  try {
    return window.sessionStorage.getItem(INTRO_SEEN_KEY) === 'true';
  } catch {
    return false;
  }
}

export function BrandIntro() {
  const [visible, setVisible] = useState(() => !introAlreadySeen());

  const close = useCallback(() => {
    try {
      window.sessionStorage.setItem(INTRO_SEEN_KEY, 'true');
    } catch {
      // La introducción sigue siendo descartable aunque el navegador bloquee el almacenamiento.
    }
    setVisible(false);
  }, []);

  useEffect(() => {
    if (!visible) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      close();
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const timeout = window.setTimeout(close, 2600);

    return () => {
      window.clearTimeout(timeout);
      document.body.style.overflow = previousOverflow;
    };
  }, [close, visible]);

  if (!visible) return null;

  return (
    <div className="brand-intro fixed inset-0 z-[100] grid place-items-center overflow-hidden bg-atelier-ink px-6 text-white" role="dialog" aria-modal="true" aria-label="Presentación de ATELIER 302">
      <div className="brand-intro__grid absolute inset-0" aria-hidden="true" />
      <button type="button" onClick={close} className="absolute right-4 top-4 min-h-11 rounded-full border border-white/25 px-4 text-sm font-medium text-white transition-colors hover:bg-white/10 sm:right-7 sm:top-7">
        Omitir introducción
      </button>
      <div className="brand-intro__content relative w-full max-w-2xl text-center">
        <p className="brand-intro__eyebrow text-xs font-semibold uppercase tracking-[.32em] text-[#d9a58f]">Arquitectura · Gestión · Claridad</p>
        <div className="brand-intro__logo mx-auto mt-7 rounded-2xl bg-white px-6 py-5 shadow-2xl shadow-black/30 sm:px-10 sm:py-8">
          <AtelierLogo animated className="h-auto w-full" />
        </div>
        <p className="brand-intro__caption mt-6 text-sm tracking-wide text-white/70">Cada línea encuentra su lugar.</p>
      </div>
    </div>
  );
}
