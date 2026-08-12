import { motion, useReducedMotion } from "motion/react";
import { site } from "@/content/site";
import { Reveal } from "@/components/Reveal";
import { FlowDiagram } from "@/components/FlowDiagram";
import { Parallax } from "@/components/Parallax";
import { spring, viewportOnce } from "@/lib/motion";

export function Problem() {
  const reduce = useReducedMotion();
  const { problem } = site;

  // posições "espalhadas" do antes (desorganizado)
  const scatter = [
    { x: -6, y: -10, r: -5 },
    { x: 12, y: 6, r: 4 },
    { x: -14, y: 14, r: 3 },
    { x: 8, y: -6, r: -3 },
  ];

  return (
    <section id="problema" className="relative py-24 sm:py-28">
      <div className="container-x">
        <Reveal className="mx-auto max-w-3xl text-center">
          <span className="eyebrow">{problem.eyebrow}</span>
          <p className="mt-4 text-balance text-2xl font-semibold leading-snug text-text sm:text-3xl">
            {problem.text}
          </p>
        </Reveal>

        <div className="mt-14 grid items-center gap-8 md:grid-cols-[1fr_auto_1.2fr]">
          {/* ANTES: nós desconectados e tortos */}
          <Parallax distance={-26} className="rounded-card border border-line bg-surface/40 p-6">
            <span className="mb-4 block font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
              {"// antes"}
            </span>
            <div className="flex flex-wrap gap-3">
              {problem.before.map((label, i) => (
                <motion.span
                  key={label}
                  className="rounded-lg border border-dashed border-line px-3 py-2 text-sm text-muted"
                  initial={reduce ? false : { opacity: 0, ...scatter[i % scatter.length] }}
                  whileInView={reduce ? undefined : { opacity: 1, x: 0, y: 0, rotate: 0 }}
                  viewport={viewportOnce}
                  transition={{ ...spring, delay: i * 0.06 }}
                >
                  {label}
                </motion.span>
              ))}
            </div>
          </Parallax>

          {/* seta */}
          <div className="flex justify-center text-accent" aria-hidden>
            <svg viewBox="0 0 24 24" className="h-8 w-8 rotate-90 md:rotate-0" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </div>

          {/* DEPOIS: fluxo limpo */}
          <Parallax distance={26} className="rounded-card border border-line bg-surface/60 p-6 shadow-glow-sm">
            <span className="mb-4 block font-mono text-[11px] uppercase tracking-[0.16em] text-accent-dim">
              {"// depois"}
            </span>
            <FlowDiagram steps={problem.after} />
          </Parallax>
        </div>
      </div>
    </section>
  );
}
