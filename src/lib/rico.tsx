// Texto da copy com **realce** → spans. Pode quebrar em palavras para animar.

import { Fragment, type ReactNode } from "react";

export interface Trecho {
  t: string;
  realce: boolean;
}

export function trechos(texto: string): Trecho[] {
  return texto
    .split(/(\*\*[^*]+\*\*)/g)
    .filter(Boolean)
    .map((p) => (p.startsWith("**") ? { t: p.slice(2, -2), realce: true } : { t: p, realce: false }));
}

/** Texto com realce, sem quebrar em palavras. */
export function Rico({ texto, classeRealce = "realce" }: { texto: string; classeRealce?: string }) {
  return (
    <>
      {trechos(texto).map((p, i) =>
        p.realce ? (
          <em key={i} className={classeRealce}>
            {p.t}
          </em>
        ) : (
          <Fragment key={i}>{p.t}</Fragment>
        ),
      )}
    </>
  );
}

/**
 * Quebra em palavras: cada palavra vira <span class="w"><span class="wi">palavra</span></span>.
 * O span de fora pode mascarar (overflow hidden) e o de dentro anima.
 */
export function Palavras({
  texto,
  classeRealce = "realce",
  mascara = false,
  extra,
}: {
  texto: string;
  classeRealce?: string;
  mascara?: boolean;
  extra?: (palavra: string, i: number) => ReactNode;
}) {
  let n = 0;
  return (
    <>
      {trechos(texto).map((p, i) => {
        const palavras = p.t.split(/(\s+)/);
        return (
          <Fragment key={i}>
            {palavras.map((w, j) => {
              if (/^\s+$/.test(w)) return " ";
              if (!w) return null;
              const idx = n++;
              return (
                <span key={j} className={`w${mascara ? " w-mask" : ""}${p.realce ? " " + classeRealce : ""}`}>
                  <span className="wi">{extra ? extra(w, idx) : w}</span>
                </span>
              );
            })}
          </Fragment>
        );
      })}
    </>
  );
}

