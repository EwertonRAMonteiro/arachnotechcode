// Botão flutuante do WhatsApp: aparece depois do hero, some no convite final (que já tem o botão grande).

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger } from "@/lib/motion";
import { site } from "@/content/site";
import { IconeWhats } from "./Marca";

export default function WhatsFlutuante() {
  const ref = useRef<HTMLAnchorElement>(null);
  useGSAP(() => {
    const el = ref.current!;
    gsap.set(el, { scale: 0, autoAlpha: 0 });
    const mostrar = (v: boolean) => gsap.to(el, { scale: v ? 1 : 0, autoAlpha: v ? 1 : 0, duration: v ? 0.7 : 0.3, ease: v ? "back.out(2)" : "power2.in", overwrite: true });
    const st = ScrollTrigger.create({
      start: () => window.innerHeight * 1.6,
      endTrigger: "#contato",
      end: "top 80%",
      onToggle: (s) => mostrar(s.isActive),
    });
    return () => st.kill();
  });
  return (
    <a ref={ref} href={site.contact.whatsapp} target="_blank" rel="noopener noreferrer" className="whats-flutuante" aria-label={site.contact.whatsappLabel}>
      <IconeWhats />
    </a>
  );
}
