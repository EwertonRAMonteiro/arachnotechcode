// Método: os 5 passos correm na horizontal enquanto a seção fica presa. Um fio atravessa todos os
// painéis e um pacote de dados anda nele junto com a rolagem. Cada passo tem um desenho em traço que se
// desenha quando o painel chega ao centro; o número gigante anda em paralaxe.

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/motion";
import { methodContent as m } from "@/content/method";
import { Palavras } from "@/lib/rico";

const D = { className: "dz", pathLength: 1 } as const;

/** 01: o fluxo real, com a gambiarra (o desvio tracejado) que existe por um motivo. */
function Fluxo() {
  return (
    <svg viewBox="0 0 320 200" className="ps-visual" aria-hidden="true">
      <rect {...D} x="10" y="80" width="70" height="40" rx="4" />
      <rect {...D} x="125" y="80" width="70" height="40" rx="4" />
      <rect {...D} x="240" y="80" width="70" height="40" rx="4" />
      <path {...D} d="M80 100h45M195 100h45" />
      <path {...D} className="dz dz-desvio" d="M160 80c0-55 115-55 115 0" />
      <path {...D} d="M268 72l7 8 7-9" />
      <text x="217" y="34" className="ps-anot">gambiarra?</text>
    </svg>
  );
}

/** 02: entidades e relacionamentos. */
function Arquitetura() {
  return (
    <svg viewBox="0 0 320 200" className="ps-visual" aria-hidden="true">
      <rect {...D} x="20" y="20" width="96" height="64" rx="4" />
      <path {...D} d="M20 40h96" />
      <rect {...D} x="204" y="20" width="96" height="64" rx="4" />
      <path {...D} d="M204 40h96" />
      <rect {...D} x="112" y="122" width="96" height="64" rx="4" />
      <path {...D} d="M112 142h96" />
      <path {...D} d="M116 52h88M68 84v70h44M252 84v70h-44" />
      <path {...D} d="M196 46l8 6-8 6M104 148l8 6-8 6" />
    </svg>
  );
}

/** 03: o código sob medida, linha por linha. */
function Codigo() {
  const linhas = [
    [0, 120],
    [18, 170],
    [18, 96],
    [36, 140],
    [36, 60],
    [18, 110],
    [0, 40],
  ];
  return (
    <svg viewBox="0 0 320 200" className="ps-visual" aria-hidden="true">
      <rect {...D} x="10" y="10" width="300" height="180" rx="6" />
      <path {...D} d="M10 34h300" />
      {linhas.map(([x, w], i) => (
        <path key={i} {...D} className="dz dz-codigo" d={`M${34 + x} ${58 + i * 18}h${w}`} />
      ))}
    </svg>
  );
}

/** 04: o que não conversava passa a trocar dados. */
function Integrar() {
  const pontas: [number, number][] = [
    [40, 40],
    [280, 40],
    [40, 160],
    [280, 160],
    [160, 18],
  ];
  return (
    <svg viewBox="0 0 320 200" className="ps-visual" aria-hidden="true">
      {pontas.map(([x, y], i) => (
        <g key={i}>
          <path {...D} d={`M${x} ${y}L160 100`} />
          <rect {...D} x={x - 12} y={y - 12} width="24" height="24" rx="3" />
        </g>
      ))}
      <polygon {...D} points="160,78 179,89 179,111 160,122 141,111 141,89" />
    </svg>
  );
}

/** 05: indicadores que alguém abre. */
function Medir() {
  const barras = [60, 92, 74, 120, 104, 146];
  return (
    <svg viewBox="0 0 320 200" className="ps-visual" aria-hidden="true">
      <path {...D} d="M20 180h284M20 180V20" />
      {barras.map((h, i) => (
        <path key={i} {...D} className="dz dz-barra" d={`M${52 + i * 44} 180v${-h}`} />
      ))}
      <path {...D} className="dz dz-kpi" d="M52 110 96 82 140 96 184 54 228 66 272 26" />
    </svg>
  );
}

const VISUAIS = [Fluxo, Arquitetura, Codigo, Integrar, Medir];

export default function Metodo() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current!;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".ps-titulo .wi", {
          yPercent: 115,
          rotate: 5,
          stagger: 0.04,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 80%", end: "top 20%", scrub: 0.6 },
        });

        const trilho = el.querySelector<HTMLElement>(".ps-trilho")!;
        const distancia = () => trilho.scrollWidth - window.innerWidth;
        const corrida = gsap.to(trilho, {
          x: () => -distancia(),
          ease: "none",
          scrollTrigger: {
            trigger: ".ps-corrida",
            start: "top top",
            end: () => "+=" + distancia(),
            pin: true,
            scrub: 0.5,
            invalidateOnRefresh: true,
          },
        });
        gsap.fromTo(
          ".ps-fio-aceso",
          { scaleX: 0 },
          { scaleX: 1, ease: "none", scrollTrigger: { trigger: ".ps-corrida", start: "top top", end: () => "+=" + distancia(), scrub: 0.5, invalidateOnRefresh: true } },
        );

        el.querySelectorAll<HTMLElement>(".ps-painel").forEach((painel) => {
          gsap.fromTo(
            painel.querySelector(".ps-num"),
            { xPercent: 30 },
            { xPercent: -30, ease: "none", scrollTrigger: { trigger: painel, containerAnimation: corrida, start: "left right", end: "right left", scrub: true } },
          );
          const tl = gsap.timeline({
            scrollTrigger: { trigger: painel, containerAnimation: corrida, start: "left 70%", end: "left 15%", scrub: 0.6 },
          });
          tl.from(painel.querySelectorAll(".ps-passo-titulo .wi"), { yPercent: 115, stagger: 0.05, duration: 0.5, ease: "power3.out" })
            .from(painel.querySelector(".ps-texto"), { y: 30, opacity: 0, duration: 0.5 }, "<0.2")
            .to(painel.querySelectorAll(".dz"), { strokeDashoffset: 0, stagger: 0.04, duration: 0.6, ease: "power2.inOut" }, "<")
            .to(painel.querySelector(".ps-no"), { scale: 1, backgroundColor: "#a8fb75", duration: 0.3 }, "<");
        });
      });
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(".dz", { strokeDashoffset: 0 });
      });
    },
    { scope: ref },
  );

  return (
    <section id="metodo" ref={ref} className="metodo" aria-labelledby="ps-titulo">
      <header className="ps-cabeca">
        <p className="olho">{m.eyebrow}</p>
        <h2 id="ps-titulo" className="ps-titulo display">
          <Palavras texto={m.title.replace("sistema que mede", "**sistema que mede**")} mascara />
        </h2>
        <p className="ps-sub">{m.subtitle}</p>
      </header>
      <div className="ps-corrida">
        <div className="ps-trilho">
          <span className="ps-fio" aria-hidden="true">
            <span className="ps-fio-aceso" />
          </span>
          {m.steps.map((s, i) => {
            const Visual = VISUAIS[i]!;
            return (
              <article key={s.n} className="ps-painel">
                <span className="ps-num" aria-hidden="true">
                  {s.n}
                </span>
                <span className="ps-no" aria-hidden="true" />
                <div className="ps-corpo">
                  <p className="ps-tag">{`// passo ${s.n} de 05`}</p>
                  <h3 className="ps-passo-titulo">
                    <Palavras texto={s.title} mascara />
                  </h3>
                  <p className="ps-texto">{s.text}</p>
                </div>
                <Visual />
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
