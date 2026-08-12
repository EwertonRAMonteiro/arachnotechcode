import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { useRef } from "react";
import { casesContent } from "@/content/cases";
import { SectionHeader } from "@/components/SectionHeader";
import { spring, viewportOnce } from "@/lib/motion";

/** Linha do tempo cujo preenchimento acompanha o scroll (scrub). */
function CaseTimeline({ steps }: { steps: readonly string[] }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.85", "end 0.45"],
  });
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 28, restDelta: 0.001 });
  const width = useTransform(p, [0, 1], ["0%", "100%"]);
  const height = useTransform(p, [0, 1], ["0%", "100%"]);

  return (
    <div ref={ref} className="relative">
      {/* trilho base */}
      <div
        aria-hidden
        className="absolute left-[13px] top-3 h-[calc(100%-1.5rem)] w-px bg-line md:left-0 md:top-[13px] md:h-px md:w-full"
      />
      {/* trilho preenchido conforme o scroll */}
      {!reduce && (
        <motion.div
          aria-hidden
          className="absolute left-[13px] top-3 w-px bg-gradient-to-b from-accent to-accent/40 shadow-glow-sm md:left-0 md:top-[13px] md:h-px md:bg-gradient-to-r"
          style={{ height, width: undefined }}
        >
          <span className="hidden" />
        </motion.div>
      )}
      {!reduce && (
        <motion.div
          aria-hidden
          className="absolute left-0 top-[13px] hidden h-px bg-gradient-to-r from-accent to-accent/40 shadow-glow-sm md:block"
          style={{ width }}
        />
      )}

      <ol className="relative flex flex-col gap-0 md:flex-row md:items-start">
        {steps.map((label, i) => (
          <li key={label} className="relative flex items-start gap-4 pb-7 last:pb-0 md:flex-1 md:flex-col md:gap-3 md:pb-0 md:pr-4">
            <motion.span
              className="relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-accent/60 bg-bg font-mono text-[11px] font-bold text-accent"
              initial={reduce ? false : { scale: 0.4, opacity: 0 }}
              whileInView={reduce ? undefined : { scale: 1, opacity: 1 }}
              viewport={viewportOnce}
              transition={{ ...spring, delay: i * 0.12 }}
            >
              {i + 1}
            </motion.span>
            <motion.span
              className="text-sm font-semibold text-text md:pt-1"
              initial={reduce ? false : { opacity: 0, y: 8 }}
              whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
              viewport={viewportOnce}
              transition={{ ...spring, delay: i * 0.12 + 0.06 }}
            >
              {label}
            </motion.span>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function Cases() {
  const reduce = useReducedMotion();

  return (
    <section id="cases" className="relative border-t border-line py-24 sm:py-28">
      <div className="container-x">
        <SectionHeader
          eyebrow={casesContent.eyebrow}
          title={casesContent.title}
          subtitle={casesContent.subtitle}
        />

        <div className="mt-14 flex flex-col gap-5">
          {casesContent.cases.map((c, i) => (
            <motion.article
              key={c.tag}
              // cards entram deslizando de lados alternados
              initial={reduce ? false : { opacity: 0, x: i % 2 === 0 ? -40 : 40 }}
              whileInView={reduce ? undefined : { opacity: 1, x: 0 }}
              viewport={viewportOnce}
              transition={{ ...spring, delay: 0.04 }}
              className="group relative overflow-hidden rounded-card border border-line bg-surface/50 p-6 transition-[border-color,box-shadow] duration-300 hover:border-accent/50 hover:shadow-glow-sm sm:p-8"
            >
              <span
                aria-hidden
                className="pointer-events-none absolute -left-24 top-0 h-full w-24 -skew-x-12 bg-accent/10 opacity-0 blur-xl transition-all duration-700 group-hover:left-full group-hover:opacity-100"
              />
              <span className="relative inline-flex items-center gap-2 rounded-full border border-line bg-surface-2/60 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.14em] text-accent-dim">
                {c.tag}
              </span>
              <div className="relative mt-7">
                <CaseTimeline steps={c.steps} />
              </div>
              <p className="relative mt-6 border-t border-line pt-5 text-sm italic text-muted sm:text-base">
                {c.caption}
              </p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
