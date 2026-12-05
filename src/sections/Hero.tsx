// Hero: o título se monta palavra por palavra ao lado da teia, que se tece sozinha enquanto a aranha
// desce pelo fio binário. Ao rolar, a seção fica presa, as palavras passam pela câmera, a câmera mergulha
// pelo meio da teia e um hexágono (o corpo da aranha) abre a próxima seção.

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { avisarCena, cena, gsap, ScrollTrigger } from "@/lib/motion";
import { site } from "@/content/site";
import { Palavras } from "@/lib/rico";
import Botao from "@/components/Botao";
import { IconeWhats } from "@/components/Marca";

const h = site.hero;

/** Hexágono de ponta para cima, como o corpo da aranha. */
const hexagono = (r: number) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 3;
    return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`;
  }).join(" ");

export default function Hero() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current!;
      const palavras = el.querySelectorAll<HTMLElement>(".hero-titulo .wi");
      const mascaras = el.querySelectorAll<HTMLElement>(".hero-titulo .w");
      const visivel = (v: boolean) => {
        cena.heroVisivel = v;
        avisarCena();
      };

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const entrada = gsap.timeline({ delay: 0.35 });
        entrada
          .from(".hero-olho", { y: 16, opacity: 0, duration: 1, ease: "expo.out" })
          .from(palavras, { yPercent: 115, rotate: 4, duration: 1.3, ease: "expo.out", stagger: 0.06 }, "-=0.8")
          .from(".hero-sub, .hero-ctas", { y: 24, opacity: 0, duration: 1, ease: "expo.out", stagger: 0.08 }, "-=0.95")
          .from(".fluxo-no", { scale: 0, duration: 0.7, ease: "back.out(2)", stagger: 0.09 }, "-=0.6")
          .from(".fluxo-fio", { scaleX: 0, duration: 1.4, ease: "expo.inOut" }, "<")
          .from(".fluxo-rotulo", { y: 12, opacity: 0, duration: 0.8, ease: "expo.out", stagger: 0.07 }, "<0.2");

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: "+=170%",
            pin: true,
            scrub: true,
            onUpdate: (st) => {
              cena.hero = st.progress;
            },
            onLeave: () => visivel(false),
            onEnterBack: () => visivel(true),
          },
        });
        const centro = window.innerWidth / 2;
        mascaras.forEach((w, i) => {
          const r = w.getBoundingClientRect();
          const dx = r.left + r.width / 2 - centro;
          tl.to(
            w,
            { x: dx * 1.3, yPercent: -50 - i * 7, scale: 2.4, opacity: 0, filter: "blur(10px)", ease: "power2.in", duration: 0.34 },
            0.02 + i * 0.02,
          );
        });
        tl.to(".hero-resto", { y: 60, opacity: 0, ease: "power2.in", duration: 0.2 }, 0)
          .to(".hero-olho", { y: -30, opacity: 0, ease: "power2.in", duration: 0.2 }, 0)
          .to(".hero-veu", { opacity: 0, duration: 0.3 }, 0.05)
          .fromTo(".portal-disco", { scale: 0, svgOrigin: "0 0" }, { scale: 1, svgOrigin: "0 0", ease: "power3.in", duration: 0.26 }, 0.74)
          .fromTo(".portal-aro", { scale: 0, opacity: 1, svgOrigin: "0 0" }, { scale: 1.04, svgOrigin: "0 0", ease: "power3.in", duration: 0.26 }, 0.74);
        return () => {
          cena.hero = 0;
        };
      });
      mm.add("(prefers-reduced-motion: reduce)", () => {
        ScrollTrigger.create({
          trigger: el,
          start: "top top",
          end: "bottom top",
          onLeave: () => visivel(false),
          onEnterBack: () => visivel(true),
        });
      });
    },
    { scope: ref },
  );

  return (
    <section id="topo" ref={ref} className="hero" aria-labelledby="hero-titulo">
      <div className="hero-veu" aria-hidden="true" />
      <div className="hero-conteudo">
        <p className="hero-olho olho">
          <i aria-hidden="true" />
          {h.eyebrow}
        </p>
        <h1 id="hero-titulo" className="hero-titulo display">
          <Palavras texto={`${h.titleLead} **${h.titleAccent}**`} mascara />
          <span className="cursor-texto" aria-hidden="true" />
        </h1>
        <div className="hero-resto">
          <p className="hero-sub">{h.subtitle}</p>
          <div className="hero-ctas">
            <Botao href={site.contact.whatsapp} externo seta={false}>
              <IconeWhats />
              {site.contact.whatsappLabel}
            </Botao>
            <Botao href="#metodo" variante="texto">
              Ver como funciona
            </Botao>
          </div>
        </div>
      </div>

      <ol className="fluxo hero-resto" aria-label="O caminho">
        <span className="fluxo-fio" aria-hidden="true">
          <span className="fluxo-pulso" />
        </span>
        {h.flow.map((etapa, i) => (
          <li key={etapa} className="fluxo-etapa">
            <span className="fluxo-no" aria-hidden="true" />
            <span className="fluxo-rotulo">
              <span className="fluxo-num">0{i + 1}</span>
              {etapa}
            </span>
          </li>
        ))}
      </ol>

      <svg className="portal" viewBox="-800 -500 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <polygon className="portal-aro" points={hexagono(1700)} fill="none" stroke="#a8fb75" strokeWidth="2" />
        <polygon className="portal-disco" points={hexagono(1680)} fill="#050c06" />
      </svg>
    </section>
  );
}
