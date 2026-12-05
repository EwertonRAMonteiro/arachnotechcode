// Quem faz acontecer: o rosto técnico da empresa e o feed. Os posts correm num trilho que se arrasta
// com o mouse ou o dedo (com inércia) e anda sozinho um pouco com a rolagem; os cards entortam com a
// velocidade, como se fossem de papel.

import { useRef, type PointerEvent } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/motion";
import { productsContent } from "@/content/products";
import { postsContent as posts } from "@/content/posts";
import { site } from "@/content/site";
import { Palavras } from "@/lib/rico";
import Botao from "@/components/Botao";

const t = productsContent.team;

export default function Equipe() {
  const ref = useRef<HTMLElement>(null);
  const trilho = useRef<HTMLDivElement>(null);
  const arrasto = useRef({ ativo: false, x0: 0, base: 0, ultimoX: 0, ultimoT: 0, vel: 0, moveu: false });
  const deriva = useRef(0);
  const posicao = useRef(0);

  const limites = () => {
    const tr = trilho.current!;
    const vis = tr.parentElement!.clientWidth;
    return { min: Math.min(0, vis - tr.scrollWidth), max: 0 };
  };
  const aplicar = (x: number, vel = 0) => {
    const { min, max } = limites();
    posicao.current = gsap.utils.clamp(min - 120, max + 120, x);
    gsap.set(trilho.current, { x: posicao.current + deriva.current });
    gsap.to(trilho.current!.querySelectorAll(".eq-post"), { skewX: gsap.utils.clamp(-8, 8, -vel * 0.012), duration: 0.4, ease: "power3.out", overwrite: "auto" });
  };

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".eq-titulo .wi", {
          yPercent: 115,
          rotate: 5,
          stagger: 0.05,
          ease: "power3.out",
          scrollTrigger: { trigger: ".eq-cabeca", start: "top 85%", end: "top 35%", scrub: 0.6 },
        });
        gsap.from(".eq-pessoa > *", {
          y: 30,
          opacity: 0,
          stagger: 0.08,
          duration: 1,
          ease: "expo.out",
          scrollTrigger: { trigger: ".eq-pessoa", start: "top 80%" },
        });
        // o trilho anda um pouco com a rolagem
        gsap.to(deriva, {
          current: -260,
          ease: "none",
          scrollTrigger: {
            trigger: ".eq-feed",
            start: "top bottom",
            end: "bottom top",
            scrub: true,
            onUpdate: () => gsap.set(trilho.current, { x: posicao.current + deriva.current }),
          },
        });
        gsap.from(".eq-post", {
          y: 80,
          rotate: 3,
          opacity: 0,
          stagger: 0.07,
          duration: 1.2,
          ease: "expo.out",
          scrollTrigger: { trigger: ".eq-feed", start: "top 80%" },
        });
      });
    },
    { scope: ref },
  );

  const baixar = (e: PointerEvent<HTMLDivElement>) => {
    const a = arrasto.current;
    a.ativo = true;
    a.moveu = false;
    a.x0 = e.clientX;
    a.base = posicao.current;
    a.ultimoX = e.clientX;
    a.ultimoT = performance.now();
    a.vel = 0;
    gsap.killTweensOf(posicao);
  };
  const mover = (e: PointerEvent<HTMLDivElement>) => {
    const a = arrasto.current;
    if (!a.ativo) return;
    const dx = e.clientX - a.x0;
    if (Math.abs(dx) > 6 && !a.moveu) {
      a.moveu = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    const agora = performance.now();
    a.vel = ((e.clientX - a.ultimoX) / Math.max(1, agora - a.ultimoT)) * 1000;
    a.ultimoX = e.clientX;
    a.ultimoT = agora;
    aplicar(a.base + dx, a.vel);
  };
  const soltar = () => {
    const a = arrasto.current;
    if (!a.ativo) return;
    a.ativo = false;
    const { min, max } = limites();
    const alvo = gsap.utils.clamp(min, max, posicao.current + a.vel * 0.35);
    const obj = { x: posicao.current };
    gsap.to(obj, {
      x: alvo,
      duration: 1.1,
      ease: "expo.out",
      onUpdate: () => aplicar(obj.x, 0),
    });
  };

  return (
    <section ref={ref} className="equipe" aria-labelledby="eq-titulo">
      <header className="eq-cabeca">
        <p className="olho">{t.eyebrow}</p>
        <h2 id="eq-titulo" className="eq-titulo display">
          <Palavras texto={t.title.replace("o rosto é técnico", "**o rosto é técnico**")} mascara />
        </h2>
      </header>
      <div className="eq-pessoa">
        <p className="eq-nome">{t.name}</p>
        <p className="eq-papel">{t.role}</p>
        <p className="eq-texto">{t.text}</p>
      </div>

      <div className="eq-feed">
        <div className="eq-feed-topo">
          <div>
            <p className="olho">{posts.eyebrow}</p>
            <h3 className="eq-feed-titulo">{posts.title}</h3>
            <p className="eq-feed-sub">{posts.subtitle}</p>
          </div>
          <Botao href={site.contact.linkedinPerson} externo variante="linha">
            {posts.cta}
          </Botao>
        </div>
        <div
          className="eq-janela"
          data-cursor="arrastar"
          data-cursor-rotulo="arraste"
          onPointerDown={baixar}
          onPointerMove={mover}
          onPointerUp={soltar}
          onPointerCancel={soltar}
          onPointerLeave={soltar}
          onClickCapture={(e) => {
            if (arrasto.current.moveu) e.preventDefault();
          }}
        >
          <div ref={trilho} className="eq-trilho">
            {posts.items.map((p) => (
              <article key={p.src} className="eq-post">
                <div className="eq-post-img">
                  <img src={p.src} alt="" width={860} height={1152} loading="lazy" draggable={false} />
                </div>
                <p className="eq-post-tag">{p.tag}</p>
                <h4 className="eq-post-titulo">{p.title}</h4>
                <p className="eq-post-texto">{p.text}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
