// Cases: cada case é um fio que desce. À esquerda, o nome do case fica preso; à direita, o fio se estica
// com a rolagem e cada etapa acende quando o fio chega nela: o sistema crescendo na ordem em que a
// operação precisou.

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger } from "@/lib/motion";
import { casesContent as c } from "@/content/cases";
import { Palavras } from "@/lib/rico";

export default function Cases() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".ca-titulo .wi", {
          yPercent: 115,
          rotate: 5,
          stagger: 0.05,
          ease: "power3.out",
          scrollTrigger: { trigger: ".ca-cabeca", start: "top 85%", end: "top 35%", scrub: 0.6 },
        });
      });
      gsap.utils.toArray<HTMLElement>(".ca-case").forEach((bloco) => {
        const fio = bloco.querySelector(".ca-fio-aceso");
        const etapas = bloco.querySelectorAll<HTMLElement>(".ca-etapa");
        gsap.fromTo(
          fio,
          { scaleY: 0 },
          { scaleY: 1, ease: "none", scrollTrigger: { trigger: bloco.querySelector(".ca-etapas"), start: "top 60%", end: "bottom 60%", scrub: 0.4 } },
        );
        etapas.forEach((et) => {
          ScrollTrigger.create({
            trigger: et,
            start: "top 60%",
            onEnter: () => et.classList.add("acesa"),
            onLeaveBack: () => et.classList.remove("acesa"),
          });
        });
      });
    },
    { scope: ref },
  );

  return (
    <section id="cases" ref={ref} className="cases" aria-labelledby="ca-titulo">
      <header className="ca-cabeca">
        <p className="olho">{c.eyebrow}</p>
        <h2 id="ca-titulo" className="ca-titulo display">
          <Palavras texto={c.title.replace("junto com a operação", "**junto com a operação**")} mascara />
        </h2>
        <p className="ca-sub">{c.subtitle}</p>
      </header>
      {c.cases.map((cs, i) => (
        <article key={cs.tag} className="ca-case">
          <div className="ca-lado">
            <p className="ca-indice">
              Case <b>0{i + 1}</b> / 0{c.cases.length}
            </p>
            <h3 className="ca-nome">{cs.tag}</h3>
            <p className="ca-legenda">{cs.caption}</p>
          </div>
          <ol className="ca-etapas">
            <span className="ca-fio" aria-hidden="true">
              <span className="ca-fio-aceso" />
            </span>
            {cs.steps.map((et, k) => (
              <li key={et} className="ca-etapa">
                <span className="ca-no" aria-hidden="true" />
                <span className="ca-etapa-num">{String(k + 1).padStart(2, "0")}</span>
                <span className="ca-etapa-texto">{et}</span>
              </li>
            ))}
          </ol>
        </article>
      ))}
    </section>
  );
}
