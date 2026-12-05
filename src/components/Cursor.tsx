// Cursor próprio (só com mouse): um ponto rápido e um anel que chega atrasado.
// Também alimenta a cena 3D com a posição do ponteiro.

import { useEffect, useRef } from "react";
import { cena, ehTouch, gsap, reduzMovimento } from "@/lib/motion";

export default function Cursor() {
  const ponto = useRef<HTMLDivElement>(null);
  const anel = useRef<HTMLDivElement>(null);
  const rotulo = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const mexer = (e: PointerEvent) => {
      cena.mx = (e.clientX / window.innerWidth) * 2 - 1;
      cena.my = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", mexer, { passive: true });
    if (ehTouch() || reduzMovimento()) return () => window.removeEventListener("pointermove", mexer);

    document.documentElement.classList.add("tem-cursor");
    const px = gsap.quickTo(ponto.current, "x", { duration: 0.12, ease: "power3" });
    const py = gsap.quickTo(ponto.current, "y", { duration: 0.12, ease: "power3" });
    const ax = gsap.quickTo(anel.current, "x", { duration: 0.55, ease: "power3" });
    const ay = gsap.quickTo(anel.current, "y", { duration: 0.55, ease: "power3" });

    const mover = (e: PointerEvent) => {
      px(e.clientX);
      py(e.clientY);
      ax(e.clientX);
      ay(e.clientY);
    };
    const sobre = (e: PointerEvent) => {
      const alvo = (e.target as HTMLElement).closest<HTMLElement>("a, button, [data-cursor]");
      const tipo = alvo?.dataset.cursor ?? (alvo ? "link" : "");
      anel.current!.dataset.estado = tipo;
      rotulo.current!.textContent = alvo?.dataset.cursorRotulo ?? "";
    };
    const some = () => gsap.to([ponto.current, anel.current], { opacity: 0, duration: 0.2 });
    const volta = () => gsap.to([ponto.current, anel.current], { opacity: 1, duration: 0.2 });

    window.addEventListener("pointermove", mover, { passive: true });
    window.addEventListener("pointerover", sobre, { passive: true });
    document.addEventListener("pointerleave", some);
    document.addEventListener("pointerenter", volta);
    return () => {
      document.documentElement.classList.remove("tem-cursor");
      window.removeEventListener("pointermove", mexer);
      window.removeEventListener("pointermove", mover);
      window.removeEventListener("pointerover", sobre);
      document.removeEventListener("pointerleave", some);
      document.removeEventListener("pointerenter", volta);
    };
  }, []);

  return (
    <>
      <div ref={anel} className="cursor-anel" aria-hidden="true">
        <span ref={rotulo} />
      </div>
      <div ref={ponto} className="cursor-ponto" aria-hidden="true" />
    </>
  );
}
