import type { SVGProps } from 'react';

export function AtelierAssistantAvatar(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 96 96" role="img" aria-label="Lía, asistente de ATELIER" {...props}>
      <circle cx="48" cy="48" r="45" fill="#f5f1e9" />
      <path d="M19 55 48 22l29 33" fill="none" stroke="#8c4f36" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M27 48h42v29H27z" fill="#fff" stroke="#292724" strokeWidth="3" />
      <path d="M34 48V36h28v12" fill="#e7ded1" stroke="#292724" strokeWidth="3" strokeLinejoin="round" />
      <g className="assistant-avatar__eyes" fill="#292724">
        <circle cx="40" cy="60" r="2.8" />
        <circle cx="56" cy="60" r="2.8" />
      </g>
      <path d="M41 69c4 3 10 3 14 0" fill="none" stroke="#8c4f36" strokeWidth="2.5" strokeLinecap="round" />
      <g className="assistant-avatar__wave" fill="none" stroke="#292724" strokeLinecap="round">
        <path d="M68 62c8-2 11-8 13-14" strokeWidth="3" />
        <path d="m78 47 4-5m0 6 5-2m-7-5 1-6" strokeWidth="2.4" />
      </g>
      <circle cx="20" cy="73" r="7" fill="#d01b16" />
      <path d="m72 68 7 14H65Z" fill="#ffca29" />
      <rect x="75" y="57" width="10" height="10" rx="1" fill="#80b3c9" />
    </svg>
  );
}
