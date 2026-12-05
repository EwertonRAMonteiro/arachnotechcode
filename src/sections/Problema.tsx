// O problema: o texto acende palavra por palavra. Depois, os fios embolados do "antes"
// (planilha paralela, WhatsApp virou banco...) se desembaraçam com a rolagem e viram um feixe reto
// que passa pelos nós do "depois": operação, sistema único, integrações, KPI.

import { useMemo, useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger } from "@/lib/motion";
import { site } from "@/content/site";
import { Palavras } from "@/lib/rico";

const p = site.problem;
const texto = p.text.replace("o processo real passa a viver fora do software", "**o processo real passa a viver fora do software**");

const W = 1200;
const H = 520;
const FIOS = 7;
const PONTOS = 9;

function rng(seed: number) {
  let a = seed;
  return () => {
    a = (a * 16807) % 2147483647;
    return (a - 1) / 2147483646;
  };
}

type Pt = [number, number];

/** Catmull-Rom → Bézier: caminho suave pelos pontos. */
function suave(pts: Pt[]) {
  let d = `M${pts[0]![0].toFixed(1)} ${pts[0]![1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i]!;
    const p1 = pts[i]!;
    const p2 = pts[i + 1]!;
    const p3 = pts[i + 2] ?? p2;
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}

// posições do "antes" (espalhadas sobre o emaranhado) e dos nós do "depois" (no feixe)
const ANTES: Pt[] = [
  [0.16, 0.2],
  [0.62, 0.12],
  [0.3, 0.8],
  [0.8, 0.72],
];
const DEPOIS_X = [0.1, 0.37, 0.64, 0.91];

export default function Problema() {
  const ref = useRef<HTMLElement>(null);

  const fios = useMemo(() => {
    const r = rng(42);
    return Array.from({ length: FIOS }, (_, f) => {
      const emb: Pt[] = Array.from({ length: PONTOS }, (_, i) => {
        // o emaranhado: começa e termina nas pontas, mas o meio dá voltas
        const x = i === 0 ? 40 : i === PONTOS - 1 ? W - 40 : 80 + r() * (W - 160);
        const y = 60 + r() * (H - 120);
        return [x, y];
      });
      const reto: Pt[] = Array.from({ length: PONTOS }, (_, i) => [40 + (i / (PONTOS - 1)) * (W - 80), H / 2 + (f - (FIOS - 1) / 2) * 7]);
      return { emb, reto };
    });
  }, []);

  useGSAP(
    () => {
      const el = ref.current!;
      const caminhos = el.querySelectorAll<SVGPathElement>(".pb-fio");
      const desenhar = (prog: number) => {
        fios.forEach((f, k) => {
          // cada fio se desembaraça com um pequeno atraso
          const t = gsap.utils.clamp(0, 1, prog * 1.35 - k * 0.05);
          const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
          const pts = f.emb.map((a, i) => {
            const b = f.reto[i]!;
            return [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e] as Pt;
          });
          caminhos[k]?.setAttribute("d", suave(pts));
        });
      };
      desenhar(0);

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const estado = { v: 0 };
        gsap.set(".pb-palco", { autoAlpha: 0 });
        ScrollTrigger.create({
          trigger: el,
          start: "top top",
          onEnter: () => gsap.to(".pb-palco", { autoAlpha: 1, duration: 0.3, overwrite: true }),
          onLeaveBack: () => gsap.to(".pb-palco", { autoAlpha: 0, duration: 0.2, overwrite: true }),
        });
        const tl = gsap.timeline({
          scrollTrigger: { trigger: el, start: "top top", end: "+=320%", pin: ".pb-palco", scrub: 0.6 },
        });
        tl.from(".pb-olho", { y: 20, opacity: 0, duration: 0.2 })
          .fromTo(".pb-texto .w", { opacity: 0.12 }, { opacity: 1, stagger: 0.02, duration: 0.1, ease: "none" })
          .to(".pb-texto", { yPercent: -30, opacity: 0, duration: 0.5, ease: "power2.in" }, "+=0.3")
          .from(".pb-diagrama", { opacity: 0, scale: 0.94, duration: 0.5, ease: "power2.out" }, "<0.2")
          .from(".pb-antes", { opacity: 0, y: 14, stagger: 0.06, duration: 0.3 }, "<0.2")
          .to(estado, { v: 1, duration: 2.2, ease: "none", onUpdate: () => desenhar(estado.v) }, "+=0.2")
          .to(".pb-antes-risco", { scaleX: 1, stagger: 0.08, duration: 0.4, ease: "power2.inOut" }, "<0.1")
          .to(".pb-antes", { opacity: 0, y: -24, filter: "blur(6px)", stagger: 0.08, duration: 0.45 }, "<0.7")
          .to(".pb-rotulo-antes", { opacity: 0, duration: 0.3 }, "<")
          .fromTo(".pb-rotulo-depois", { opacity: 0 }, { opacity: 1, duration: 0.3 }, ">-0.4")
          .from(".pb-no", { scale: 0, transformOrigin: "50% 50%", stagger: 0.12, duration: 0.35, ease: "back.out(2.5)" }, "-=0.5")
          .from(".pb-depois", { opacity: 0, y: 18, stagger: 0.12, duration: 0.4, ease: "expo.out" }, "<0.1")
          .to(".pb-pulso", { opacity: 1, duration: 0.2 }, "<")
          .to({}, { duration: 0.8 });
      });
      mm.add("(prefers-reduced-motion: reduce)", () => {
        desenhar(1);
        gsap.set(".pb-antes", { display: "none" });
        gsap.set(".pb-rotulo-antes", { opacity: 0 });
      });
    },
    { scope: ref, dependencies: [fios] },
  );

  return (
    <section ref={ref} className="problema" aria-labelledby="pb-titulo">
      <div className="pb-palco">
        <p className="pb-olho olho" id="pb-titulo">
          {p.eyebrow}
        </p>
        <p className="pb-texto">
          <Palavras texto={texto} />
        </p>
        <div className="pb-diagrama">
          <span className="pb-rotulo pb-rotulo-antes">{"// antes"}</span>
          <span className="pb-rotulo pb-rotulo-depois">{"// depois"}</span>
          <svg viewBox={`0 0 ${W} ${H}`} className="pb-svg" aria-hidden="true">
            <defs>
              <linearGradient id="pb-grad" x1="0" x2="1">
                <stop offset="0" stopColor="#a8fb75" stopOpacity="0.15" />
                <stop offset="0.5" stopColor="#a8fb75" stopOpacity="0.9" />
                <stop offset="1" stopColor="#a8fb75" stopOpacity="0.15" />
              </linearGradient>
            </defs>
            {fios.map((_, k) => (
              <path key={k} className="pb-fio" stroke="url(#pb-grad)" />
            ))}
            <rect className="pb-pulso" x="-30" y={H / 2 - 26} width="30" height="52" />
            {DEPOIS_X.map((x, i) => (
              <g key={i} className="pb-no" transform={`translate(${x * W} ${H / 2})`}>
                <rect x="-15" y="-15" width="30" height="30" transform="rotate(45)" />
                <rect x="-5" y="-5" width="10" height="10" transform="rotate(45)" className="pb-no-miolo" />
              </g>
            ))}
          </svg>
          <ul className="pb-lista" aria-label="Antes">
            {p.before.map((b, i) => (
              <li
                key={b}
                className="pb-antes"
                style={{ left: `${ANTES[i]![0] * 100}%`, top: `${ANTES[i]![1] * 100}%` }}
              >
                {b}
                <span className="pb-antes-risco" aria-hidden="true" />
              </li>
            ))}
          </ul>
          <ul className="pb-lista" aria-label="Depois">
            {p.after.map((a, i) => (
              <li key={a} className="pb-depois" style={{ left: `${DEPOIS_X[i]! * 100}%` }}>
                {a}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
