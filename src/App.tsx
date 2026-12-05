import { useEffect, useRef, useState } from "react";
import { iniciarScroll, ScrollTrigger, temWebGL } from "@/lib/motion";
import Nav from "@/components/Nav";
import Cursor from "@/components/Cursor";
import WhatsFlutuante from "@/components/WhatsFlutuante";
import Hero from "@/sections/Hero";
import Problema from "@/sections/Problema";
import Metodo from "@/sections/Metodo";
import Solucoes from "@/sections/Solucoes";
import Cases from "@/sections/Cases";
import Produtos from "@/sections/Produtos";
import Equipe from "@/sections/Equipe";
import Contato from "@/sections/Contato";
import Rodape from "@/sections/Rodape";

/** A teia em WebGL num canvas fixo atrás da página. O three só carrega se houver WebGL. */
function Teia() {
  const ref = useRef<HTMLDivElement>(null);
  const [gl] = useState(() => temWebGL());
  useEffect(() => {
    if (!gl || !ref.current) return;
    let parar: (() => void) | undefined;
    let vivo = true;
    import("@/three/Teia").then(({ criarTeia }) => {
      if (vivo && ref.current) parar = criarTeia(ref.current);
    });
    return () => {
      vivo = false;
      parar?.();
    };
  }, [gl]);
  return <div ref={ref} className={`teia-canvas ${gl ? "" : "teia-fallback"}`} aria-hidden="true" />;
}

export default function App() {
  useEffect(() => {
    const parar = iniciarScroll();
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener("load", onLoad);
    return () => {
      parar();
      window.removeEventListener("load", onLoad);
    };
  }, []);

  return (
    <>
      <a href="#conteudo" className="pular">
        Pular para o conteúdo
      </a>
      <Teia />
      <div className="grao" aria-hidden="true" />
      <Cursor />
      <Nav />
      <main id="conteudo" className="relative z-[1]">
        <Hero />
        <Problema />
        <Metodo />
        <Solucoes />
        <Cases />
        <Produtos />
        <Equipe />
        <Contato />
      </main>
      <Rodape />
      <WhatsFlutuante />
    </>
  );
}
