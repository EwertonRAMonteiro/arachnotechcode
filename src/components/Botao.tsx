// CTA magnético: o botão é puxado pelo ponteiro, o texto vai um pouco mais longe,
// e o preenchimento nasce do ponto exato onde o mouse entrou.

import { useRef, type ReactNode, type PointerEvent, type MouseEvent } from "react";
import { gsap, ehTouch, irPara, reduzMovimento } from "@/lib/motion";

interface Props {
  href: string;
  children: ReactNode;
  variante?: "cheio" | "linha" | "texto";
  className?: string;
  externo?: boolean;
  seta?: boolean;
}

export function Seta({ className = "" }: { className?: string }) {
  return (
    <svg className={`seta ${className}`} viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
      <path d="M3 10h13M11 4.5 16.5 10 11 15.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Botao({ href, children, variante = "cheio", className = "", externo, seta = true }: Props) {
  const ref = useRef<HTMLAnchorElement>(null);
  const miolo = useRef<HTMLSpanElement>(null);
  const bolha = useRef<HTMLSpanElement>(null);

  const ativo = () => !ehTouch() && !reduzMovimento();

  const mover = (e: PointerEvent<HTMLAnchorElement>) => {
    if (!ativo() || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const x = e.clientX - (r.left + r.width / 2);
    const y = e.clientY - (r.top + r.height / 2);
    gsap.to(ref.current, { x: x * 0.32, y: y * 0.42, duration: 0.6, ease: "power3.out" });
    gsap.to(miolo.current, { x: x * 0.14, y: y * 0.18, duration: 0.6, ease: "power3.out" });
  };

  const entrar = (e: PointerEvent<HTMLAnchorElement>) => {
    if (!ref.current || !bolha.current || variante === "texto") return;
    const r = ref.current.getBoundingClientRect();
    gsap.set(bolha.current, { left: e.clientX - r.left, top: e.clientY - r.top });
    gsap.fromTo(bolha.current, { scale: 0 }, { scale: 1, duration: 0.55, ease: "power3.out" });
  };

  const sair = () => {
    if (!ref.current) return;
    gsap.to([ref.current, miolo.current], { x: 0, y: 0, duration: 1.1, ease: "elastic.out(1, 0.4)" });
    if (bolha.current) gsap.to(bolha.current, { scale: 0, duration: 0.4, ease: "power2.in" });
  };

  const clicar = (e: MouseEvent<HTMLAnchorElement>) => {
    if (href.startsWith("#")) {
      e.preventDefault();
      irPara(href);
    }
  };

  return (
    <a
      ref={ref}
      href={href}
      onClick={clicar}
      onPointerMove={mover}
      onPointerEnter={entrar}
      onPointerLeave={sair}
      className={`botao botao-${variante} ${className}`}
      data-cursor="botao"
      {...(externo ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      <span ref={bolha} className="botao-bolha" aria-hidden="true" />
      <span ref={miolo} className="botao-miolo">
        {children}
        {seta && <Seta />}
      </span>
    </a>
  );
}
