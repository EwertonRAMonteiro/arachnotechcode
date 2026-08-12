import { motion, useReducedMotion } from "motion/react";
import { methodContent } from "@/content/method";
import { SectionHeader } from "@/components/SectionHeader";
import { SpotlightCard } from "@/components/SpotlightCard";
import { spring, viewportOnce } from "@/lib/motion";

export function Method() {
  const reduce = useReducedMotion();

  return (
    <section id="metodo" className="relative border-t border-line py-24 sm:py-28">
      {/* trilho vertical que "desce" acompanhando a seção */}
      <div aria-hidden className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-accent/15 to-transparent lg:block" />

      <div className="container-x relative">
        <SectionHeader
          eyebrow={methodContent.eyebrow}
          title={methodContent.title}
          subtitle={methodContent.subtitle}
        />

        <ol className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {methodContent.steps.map((step, i) => (
            <motion.li
              key={step.n}
              // cada card entra com rotação/profundidade e sobe em alturas diferentes (escada)
              initial={reduce ? false : { opacity: 0, y: 48, rotateX: -12, scale: 0.96 }}
              whileInView={reduce ? undefined : { opacity: 1, y: 0, rotateX: 0, scale: 1 }}
              viewport={viewportOnce}
              transition={{ ...spring, delay: i * 0.09 }}
              style={{ transformPerspective: 1000 }}
              className={i % 2 === 1 ? "lg:translate-y-8" : ""}
            >
              <SpotlightCard className="h-full">
                <div className="relative h-full overflow-hidden rounded-card border border-line bg-surface/60 p-6 transition-[border-color,box-shadow,transform] duration-300 group-hover:-translate-y-1 group-hover:border-accent/60 group-hover:shadow-glow">
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-4xl font-bold leading-none text-accent">
                      {step.n}
                    </span>
                    <span className="h-px flex-1 bg-gradient-to-r from-accent/40 to-transparent" />
                  </div>
                  <h3 className="mt-5 text-lg font-bold text-text">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{step.text}</p>
                </div>
              </SpotlightCard>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
