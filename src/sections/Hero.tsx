import { motion, useReducedMotion } from "motion/react";
import { site } from "@/content/site";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { FlowDiagram } from "@/components/FlowDiagram";
import { GlyphField } from "@/components/GlyphField";
import { ScrambleText } from "@/components/ScrambleText";
import { SpiderLogo } from "@/components/SpiderLogo";
import { spring } from "@/lib/motion";

export function Hero() {
  const reduce = useReducedMotion();
  const { hero } = site;

  const rise = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 22, filter: "blur(8px)" },
          animate: { opacity: 1, y: 0, filter: "blur(0px)" },
          transition: { ...spring, delay },
        };

  const leadWords = hero.titleLead.split(" ");

  return (
    <section id="top" className="relative overflow-hidden">
      {/* campo generativo */}
      <div className="absolute inset-0">
        <GlyphField cell={20} intensity={1.15} />
      </div>

      {/* camadas de legibilidade e fusão com o fundo */}
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(115% 85% at 50% 45%, rgba(15,26,15,0.10) 0%, rgba(15,26,15,0.55) 42%, rgba(15,26,15,0.92) 80%)",
        }}
      />
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-28"
        style={{ background: "linear-gradient(to bottom, #0F1A0F, transparent)" }}
      />
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-40"
        style={{ background: "linear-gradient(to top, #0F1A0F, transparent)" }}
      />
      {/* brilho verde suave */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-40 h-[360px] w-[720px] max-w-[92vw] -translate-x-1/2 rounded-full blur-[130px]"
        style={{ background: "radial-gradient(circle, rgba(168,251,117,0.16), transparent 70%)" }}
      />

      {/* aranha REAL da marca, animada, atrás do headline */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 h-[560px] w-[560px] max-w-[85vw] -translate-x-1/2 -translate-y-1/2 text-accent/[0.09]"
        initial={reduce ? false : { opacity: 0, scale: 1.15 }}
        animate={reduce ? undefined : { opacity: 1, scale: 1 }}
        transition={{ duration: 1.6, ease: "easeOut" }}
      >
        <SpiderLogo className="h-full w-full" animated />
      </motion.div>

      <div className="container-x relative z-10 flex min-h-[92vh] flex-col items-center justify-center py-32 text-center">
        <motion.span
          {...rise(0)}
          className="mb-7 inline-flex items-center gap-2 rounded-full border border-line bg-bg/50 px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-accent-dim backdrop-blur-md"
        >
          <span className="h-1.5 w-1.5 animate-pulse-node rounded-full bg-accent" />
          {hero.eyebrow}
        </motion.span>

        <h1 className="max-w-4xl text-4xl font-black leading-[1.02] tracking-tightest text-text sm:text-6xl md:text-7xl">
          <span className="inline-flex flex-wrap justify-center gap-x-[0.28em]">
            {leadWords.map((word, i) => (
              <motion.span key={i} {...rise(0.06 + i * 0.06)} className="inline-block">
                {word}
              </motion.span>
            ))}
          </span>{" "}
          <motion.span {...rise(0.06 + leadWords.length * 0.06)} className="inline-block text-accent">
            <ScrambleText text={hero.titleAccent} delay={reduce ? 0 : 650} duration={900} />
          </motion.span>
        </h1>

        <motion.p
          {...rise(0.5)}
          className="mt-6 max-w-2xl text-balance text-base text-muted sm:text-xl"
        >
          {hero.subtitle}
        </motion.p>

        <motion.div {...rise(0.6)} className="mt-9 flex flex-col items-center gap-3 sm:flex-row">
          <WhatsAppButton size="lg" />
          <a
            href="#metodo"
            className="inline-flex items-center gap-2 rounded-full border border-line bg-bg/40 px-6 py-3.5 text-base font-semibold text-text backdrop-blur-sm transition-colors hover:border-accent hover:text-accent"
          >
            Ver como funciona
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M12 5v14M5 12l7 7 7-7" />
            </svg>
          </a>
        </motion.div>

        <motion.div {...rise(0.72)} className="mt-16 w-full max-w-4xl sm:mt-20">
          <FlowDiagram steps={hero.flow} />
        </motion.div>
      </div>
    </section>
  );
}
