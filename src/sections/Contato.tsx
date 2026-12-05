// Convite final: a página fica transparente e a teia volta, agora deitada como um chão de luz, com a
// câmera recuando de dentro dela. O título se monta por cima.

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { avisarCena, cena, gsap, ScrollTrigger } from "@/lib/motion";
import { site } from "@/content/site";
import { Palavras } from "@/lib/rico";
import Botao from "@/components/Botao";
import { IconeWhats } from "@/components/Marca";

const c = site.cta;

export default function Contato() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current!;
      const visivel = (v: boolean) => {
        cena.finalVisivel = v;
        avisarCena();
      };
      ScrollTrigger.create({
        trigger: el,
        start: "top bottom",
        end: "bottom top",
        onToggle: (st) => visivel(st.isActive),
      });
      gsap.to(cena, {
        final: 1,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top bottom", end: "top top", scrub: true },
      });
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 70%", end: "top 10%", scrub: 0.6 } });
        tl.from(".ct-titulo .wi", { yPercent: 115, rotate: 5, stagger: 0.05, ease: "power3.out" })
          .from(".ct-sub, .ct-acoes, .ct-redes", { y: 30, opacity: 0, stagger: 0.1 }, "<0.3");
      });
      return () => visivel(false);
    },
    { scope: ref },
  );

  return (
    <section id="contato" ref={ref} className="contato" aria-labelledby="ct-titulo">
      <div className="ct-conteudo">
        <p className="olho">{c.eyebrow}</p>
        <h2 id="ct-titulo" className="ct-titulo display">
          <Palavras texto={c.title.replace("sua operação.", "**sua operação.**")} mascara />
        </h2>
        <p className="ct-sub">{c.subtitle}</p>
        <div className="ct-acoes">
          <Botao href={site.contact.whatsapp} externo seta={false} className="ct-botao">
            <IconeWhats />
            {site.contact.whatsappLabel}
          </Botao>
        </div>
        <ul className="ct-redes">
          <li>
            <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
          </li>
          <li>
            <a href={site.contact.linkedinCompany} target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
          </li>
          <li>
            <a href={site.contact.instagram} target="_blank" rel="noopener noreferrer">
              Instagram
            </a>
          </li>
        </ul>
      </div>
    </section>
  );
}
