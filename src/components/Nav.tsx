import { useEffect, useRef, useState } from "react";
import { gsap, irPara, ScrollTrigger } from "@/lib/motion";
import { site } from "@/content/site";
import Botao from "./Botao";
import { Aranha, IconeWhats } from "./Marca";

export function Wordmark() {
  return (
    <span className="wordmark">
      <span className="wordmark-nome">
        Arachno<b>TechCode</b>
      </span>
      <span className="wordmark-sub">Soluções em software</span>
    </span>
  );
}

export default function Nav() {
  const ref = useRef<HTMLElement>(null);
  const painel = useRef<HTMLDivElement>(null);
  const [aberto, setAberto] = useState(false);

  // some ao descer, volta ao subir; ganha fundo depois do hero
  useEffect(() => {
    const st = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (s) => {
        const el = ref.current!;
        el.classList.toggle("nav-solida", s.scroll() > window.innerHeight * 0.9);
        if (s.scroll() < 120 || aberto) gsap.to(el, { yPercent: 0, duration: 0.5, ease: "expo.out" });
        else if (s.direction === 1) gsap.to(el, { yPercent: -110, duration: 0.5, ease: "power3.in" });
        else gsap.to(el, { yPercent: 0, duration: 0.6, ease: "expo.out" });
      },
    });
    return () => st.kill();
  }, [aberto]);

  // menu do celular: abre em círculo a partir do botão
  useEffect(() => {
    const p = painel.current;
    if (!p) return;
    if (aberto) {
      gsap.set(p, { display: "flex" });
      gsap.fromTo(
        p,
        { clipPath: "circle(0% at calc(100% - 40px) 34px)" },
        { clipPath: "circle(150% at calc(100% - 40px) 34px)", duration: 0.9, ease: "power4.inOut" },
      );
      gsap.fromTo(
        p.querySelectorAll(".menu-link"),
        { yPercent: 110 },
        { yPercent: 0, duration: 0.9, ease: "expo.out", stagger: 0.06, delay: 0.25 },
      );
      const esc = (e: KeyboardEvent) => e.key === "Escape" && setAberto(false);
      window.addEventListener("keydown", esc);
      return () => window.removeEventListener("keydown", esc);
    }
    gsap.to(p, {
      clipPath: "circle(0% at calc(100% - 40px) 34px)",
      duration: 0.55,
      ease: "power3.in",
      onComplete: () => {
        gsap.set(p, { display: "none" });
      },
    });
  }, [aberto]);

  return (
    <header ref={ref} className="nav">
      <div className="nav-linha">
        <a
          href="#topo"
          className="nav-marca"
          aria-label="ArachnoTechCode, voltar ao topo"
          onClick={(e) => {
            e.preventDefault();
            irPara("#topo");
          }}
        >
          <Aranha className="nav-aranha" />
          <Wordmark />
        </a>
        <nav aria-label="Seções" className="nav-links">
          {site.nav.map((l, i) => (
            <a
              key={l.href}
              href={l.href}
              onClick={(e) => {
                e.preventDefault();
                irPara(l.href);
              }}
            >
              <span className="nav-num">0{i + 1}</span>
              {l.label}
            </a>
          ))}
        </nav>
        <div className="nav-acoes">
          <Botao href={site.contact.whatsapp} externo seta={false} className="nav-cta">
            <IconeWhats />
            {site.contact.whatsappLabel}
          </Botao>
          <button
            type="button"
            className="nav-menu"
            aria-expanded={aberto}
            aria-controls="menu-celular"
            onClick={() => setAberto((v) => !v)}
          >
            <span className="sr-only">{aberto ? "Fechar menu" : "Abrir menu"}</span>
            <span className={`hamburguer ${aberto ? "x" : ""}`} aria-hidden="true">
              <i />
              <i />
            </span>
          </button>
        </div>
      </div>
      <div id="menu-celular" ref={painel} className="menu-painel" style={{ display: "none" }}>
        <ul>
          {site.nav.map((l, i) => (
            <li key={l.href} className="overflow-hidden">
              <a
                className="menu-link"
                href={l.href}
                onClick={(e) => {
                  e.preventDefault();
                  setAberto(false);
                  setTimeout(() => irPara(l.href), 350);
                }}
              >
                <span className="nav-num">0{i + 1}</span>
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <Botao href={site.contact.whatsapp} externo seta={false}>
          <IconeWhats />
          {site.contact.whatsappLabel}
        </Botao>
      </div>
    </header>
  );
}
