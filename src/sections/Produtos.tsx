// Produtos próprios: os nomes em tamanho de outdoor. Ao entrar, cada nome se estica no eixo de largura da
// fonte variável (estreito → largo); no hover ele estica mais e o status pisca.

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/motion";
import { productsContent as p } from "@/content/products";
import { Palavras } from "@/lib/rico";

export default function Produtos() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".pr-titulo .wi", {
          yPercent: 115,
          rotate: 5,
          stagger: 0.05,
          ease: "power3.out",
          scrollTrigger: { trigger: ".pr-cabeca", start: "top 85%", end: "top 35%", scrub: 0.6 },
        });
        gsap.utils.toArray<HTMLElement>(".pr-item").forEach((it) => {
          const tl = gsap.timeline({ scrollTrigger: { trigger: it, start: "top 90%", end: "top 45%", scrub: 0.6 } });
          tl.from(it.querySelector(".pr-linha"), { scaleX: 0, duration: 1, ease: "power2.inOut" })
            .fromTo(it.querySelector(".pr-nome"), { fontStretch: "62%", opacity: 0.2 }, { fontStretch: "125%", opacity: 1, duration: 1.2, ease: "power2.out" }, "<0.1")
            .from(it.querySelectorAll(".pr-status, .pr-texto"), { y: 20, opacity: 0, stagger: 0.1, duration: 0.6 }, "<0.4");
        });
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} className="produtos" aria-labelledby="pr-titulo">
      <header className="pr-cabeca">
        <p className="olho">{p.eyebrow}</p>
        <h2 id="pr-titulo" className="pr-titulo display">
          <Palavras texto={p.title.replace("para si", "**para si**")} mascara />
        </h2>
        <p className="pr-sub">{p.subtitle}</p>
      </header>
      <ul className="pr-lista">
        {p.items.map((it) => (
          <li key={it.name} className="pr-item">
            <span className="pr-linha" aria-hidden="true" />
            <h3 className="pr-nome">{it.name}</h3>
            <div className="pr-info">
              <p className={`pr-status ${it.status === "Em produção" ? "pr-status--vivo" : ""}`}>
                <i aria-hidden="true" />
                {it.status}
              </p>
              <p className="pr-texto">{it.text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
