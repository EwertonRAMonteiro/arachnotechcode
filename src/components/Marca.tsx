// Marca: a aranha real do logo (SVG oficial) e o ícone do WhatsApp.

import { SPIDER_BITS, SPIDER_BODY, SPIDER_VIEWBOX } from "@/assets/spiderPaths";

export function Aranha({ className = "", bits = false }: { className?: string; bits?: boolean }) {
  return (
    <svg viewBox={bits ? SPIDER_VIEWBOX : "2600 2500 10680 10740"} className={className} fill="currentColor" aria-hidden="true">
      {bits && SPIDER_BITS.map((d, i) => <path key={i} d={d} />)}
      <path d={SPIDER_BODY} />
    </svg>
  );
}

export function IconeWhats({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" className={className} fill="currentColor" aria-hidden="true">
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.5h-.01a9.46 9.46 0 0 1-4.82-1.32l-.35-.21-3.58.94.96-3.49-.23-.36a9.43 9.43 0 0 1-1.45-5.03c0-5.22 4.25-9.47 9.48-9.47 2.53 0 4.91.99 6.7 2.78a9.4 9.4 0 0 1 2.77 6.7c0 5.22-4.25 9.46-9.47 9.46M20.11 3.88A11.32 11.32 0 0 0 12.05.55C5.77.55.66 5.66.66 11.94c0 2.01.52 3.97 1.52 5.7L.56 23.5l6-1.57a11.36 11.36 0 0 0 5.43 1.38h.01c6.28 0 11.39-5.11 11.39-11.39 0-3.04-1.18-5.9-3.33-8.05" />
    </svg>
  );
}
