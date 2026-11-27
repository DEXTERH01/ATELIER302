import type { ReactNode } from 'react';
export function PageHeader({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <header className="flex min-w-0 flex-col gap-4 border-b border-atelier-stone bg-white px-4 py-5 sm:px-6 sm:py-6 md:flex-row md:items-end md:justify-between md:px-9">
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-[.2em] text-atelier-accent">{eyebrow}</p>
        <h1 className="mt-1 break-words text-2xl font-semibold leading-tight sm:text-3xl">{title}</h1>
      </div>
      {children && <div className="flex w-full flex-wrap gap-3 sm:w-auto [&>*]:max-sm:w-full">{children}</div>}
    </header>
  );
}
