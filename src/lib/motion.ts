// Motor de movimento: GSAP + ScrollTrigger + Lenis num relógio só.
// Também guarda o estado que a teia em WebGL lê a cada quadro (sem passar pelo React).

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

export const reduzMovimento = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const ehTouch = () =>
  typeof window !== "undefined" && window.matchMedia("(hover: none), (pointer: coarse)").matches;

/** Estado compartilhado com a cena 3D. Mutável de propósito: é lido a cada quadro. */
export const cena = {
  /** 0 → 1: mergulho na teia (hero preso) */
  hero: 0,
  /** 0 → 1: a câmera volta de dentro da teia no convite final */
  final: 0,
  heroVisivel: true,
  finalVisivel: false,
  /** ponteiro normalizado (-1..1) e se ele está sobre a página */
  mx: 0,
  my: 0,
  /** velocidade do scroll (px por quadro do Lenis) */
  velocidade: 0,
  /** toques na teia: cada clique/arrasto rápido manda uma onda */
  toques: [] as { x: number; y: number; t: number; forca: number }[],
};
if (import.meta.env.DEV && typeof window !== "undefined")
  (window as unknown as { __cena: typeof cena }).__cena = cena;

export const ouvintesCena = new Set<() => void>();
export const avisarCena = () => ouvintesCena.forEach((f) => f());

let lenis: Lenis | null = null;
export const getLenis = () => lenis;

export function iniciarScroll() {
  if (reduzMovimento()) return () => {};
  lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, anchors: false });
  lenis.on("scroll", (l: Lenis) => {
    cena.velocidade = l.velocity;
    ScrollTrigger.update();
  });
  if (import.meta.env.DEV) (window as unknown as { __lenis: Lenis }).__lenis = lenis;
  const tick = (t: number) => lenis?.raf(t * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  return () => {
    gsap.ticker.remove(tick);
    lenis?.destroy();
    lenis = null;
  };
}

export function irPara(alvo: string) {
  const el = document.querySelector(alvo);
  if (!el) return;
  if (lenis) lenis.scrollTo(el as HTMLElement, { offset: 0, duration: 1.6 });
  else el.scrollIntoView({ behavior: reduzMovimento() ? "auto" : "smooth" });
}

export function temWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}
