// Soluções: lista editorial grande (nada de grade de cards). O fio de cada linha se desenha da esquerda,
// número e título sobem de dentro da máscara. No hover a linha inteira é varrida de verde-limão a partir
// do lado onde o mouse entrou, e o ícone se redesenha.

import { useRef, type PointerEvent } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/motion";
import { solutionsContent as s } from "@/content/solutions";
import { Palavras } from "@/lib/rico";
import { SolutionIcon } from "@/components/SolutionIcon";

export default function Solucoes() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".so-titulo .wi", {
          yPercent: 115,
          rotate: 5,
          stagger: 0.05,
          ease: "power3.out",
          scrollTrigger: { trigger: ".so-cabeca", start: "top 85%", end: "top 35%", scrub: 0.6 },
        });
        gsap.utils.toArray<HTMLElement>(".so-item").forEach((li) => {
          const tl = gsap.timeline({ scrollTrigger: { trigger: li, start: "top 88%", end: "top 55%", scrub: 0.6 } });
          tl.from(li.querySelector(".so-linha"), { scaleX: 0, duration: 1, ease: "power2.inOut" })
            .from(li.querySelectorAll(".so-num, .so-nome .wi"), { yPercent: 120, stagger: 0.04, duration: 0.7, ease: "power3.out" }, "<0.2")
            .from(li.querySelectorAll(".so-icone, .so-texto"), { opacity: 0, y: 16, duration: 0.6 }, "<0.2");
        });
      });
    },
    { scope: ref },
  );

  // a varredura nasce do lado por onde o mouse entrou (em cima ou embaixo)
  const entrar = (e: PointerEvent<HTMLLIElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const deCima = e.clientY - r.top < r.height / 2;
    e.currentTarget.style.setProperty("--de", deCima ? "0%" : "100%");
  };

  return (
    <section id="solucoes" ref={ref} className="solucoes" aria-labelledby="so-titulo">
      <header className="so-cabeca">
        <p className="olho">{s.eyebrow}</p>
        <h2 id="so-titulo" className="so-titulo display">
          <Palavras texto={s.title.replace("constrói", "**constrói**")} mascara />
        </h2>
        <p className="so-sub">{s.subtitle}</p>
      </header>
      <ol className="so-lista">
        {s.items.map((item, i) => (
          <li key={item.title} className="so-item" onPointerEnter={entrar}>
            <span className="so-linha" aria-hidden="true" />
            <span className="so-varre" aria-hidden="true" />
            <span className="so-num w-mask">
              <span className="wi">0{i + 1}</span>
            </span>
            <h3 className="so-nome">
              <Palavras texto={item.title} mascara />
            </h3>
            <SolutionIcon name={item.icon} className="so-icone" />
            <p className="so-texto">{item.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
