// Rodapé: "ARACHNO" de ponta a ponta, letra por letra esticando no eixo de largura da fonte variável
// conforme entra. Embaixo, os links de sempre e o fio binário passando.

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, irPara } from "@/lib/motion";
import { site } from "@/content/site";
import { Aranha } from "@/components/Marca";

const PALAVRA = "ARACHNO";

export default function Rodape() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          ".rd-letra",
          { fontStretch: "62%", yPercent: 40 },
          {
            fontStretch: "125%",
            yPercent: 0,
            stagger: 0.06,
            ease: "power2.out",
            scrollTrigger: { trigger: ".rd-gigante", start: "top bottom", end: "bottom bottom", scrub: 0.6 },
          },
        );
      });
    },
    { scope: ref },
  );

  const ano = new Date().getFullYear();
  return (
    <footer ref={ref} className="rodape">
      <div className="rd-colunas">
        <div className="rd-marca">
          <Aranha className="rd-aranha" />
          <p>
            {site.brand.full} · {site.brand.location}. Sistemas que seguem o fluxo real da sua operação.
          </p>
        </div>
        <nav aria-label="Rodapé">
          <p className="rd-rotulo">Navegação</p>
          <ul>
            {site.nav.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  onClick={(e) => {
                    e.preventDefault();
                    irPara(l.href);
                  }}
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <p className="rd-rotulo">Contato &amp; redes</p>
          <ul>
            <li>
              <a href={site.contact.whatsapp} target="_blank" rel="noopener noreferrer">
                WhatsApp
              </a>
            </li>
            <li>
              <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
            </li>
            <li>
              <a href={site.contact.linkedinCompany} target="_blank" rel="noopener noreferrer">
                LinkedIn da empresa
              </a>
            </li>
            <li>
              <a href={site.contact.linkedinPerson} target="_blank" rel="noopener noreferrer">
                LinkedIn do Ewerton
              </a>
            </li>
            <li>
              <a href={site.contact.instagram} target="_blank" rel="noopener noreferrer">
                Instagram
              </a>
            </li>
          </ul>
        </div>
      </div>
      <p className="rd-gigante" aria-hidden="true">
        {PALAVRA.split("").map((l, i) => (
          <span key={i} className="rd-letra">
            {l}
          </span>
        ))}
      </p>
      <div className="rd-base">
        <span>
          © {ano} {site.brand.full}
        </span>
        <span className="rd-bits" aria-hidden="true">
          10101010
        </span>
        <span className="rd-mono">{"// "}feito em Itajaí/SC</span>
      </div>
    </footer>
  );
}
