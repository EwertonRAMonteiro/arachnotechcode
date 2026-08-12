import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";

/**
 * Revela o texto "decodificando": cada caractere pisca em 0/1 e símbolos
 * antes de assentar no valor final. Muito on-brand (teia binária).
 */
type Props = {
  text: string;
  className?: string;
  /** atraso antes de iniciar (ms) */
  delay?: number;
  /** duração total aproximada (ms) */
  duration?: number;
};

const POOL = "01</>{}=+*01";

export function ScrambleText({ text, className = "", delay = 0, duration = 900 }: Props) {
  const reduce = useReducedMotion();
  const [display, setDisplay] = useState(reduce ? text : "");
  const frame = useRef(0);

  useEffect(() => {
    if (reduce) {
      setDisplay(text);
      return;
    }
    let raf = 0;
    let start = 0;
    const chars = text.split("");

    const tick = (ts: number) => {
      if (!start) start = ts;
      const elapsed = ts - start;
      const progress = Math.min(1, elapsed / duration);
      // quantos caracteres já "assentaram"
      const settled = Math.floor(progress * chars.length);
      frame.current++;

      const out = chars
        .map((ch, i) => {
          if (ch === " ") return " ";
          if (i < settled) return ch;
          // ainda embaralhando
          return POOL[(frame.current + i * 7) % POOL.length];
        })
        .join("");
      setDisplay(out);

      if (progress < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setDisplay(text);
      }
    };

    const to = window.setTimeout(() => {
      raf = requestAnimationFrame(tick);
    }, delay);

    // garantia: mesmo sem rAF (aba oculta), assenta no texto final
    const settle = window.setTimeout(() => setDisplay(text), delay + duration + 150);

    return () => {
      window.clearTimeout(to);
      window.clearTimeout(settle);
      cancelAnimationFrame(raf);
    };
  }, [text, delay, duration, reduce]);

  return (
    <span className={className} aria-label={text}>
      <span aria-hidden="true">{display || " "}</span>
    </span>
  );
}
