import { motion, useReducedMotion } from "motion/react";
import { solutionsContent } from "@/content/solutions";
import { SectionHeader } from "@/components/SectionHeader";
import { SolutionIcon } from "@/components/SolutionIcon";
import { SpotlightCard } from "@/components/SpotlightCard";
import { spring, viewportOnce } from "@/lib/motion";

export function Solutions() {
  const reduce = useReducedMotion();
  const cols = 3;

  return (
    <section id="solucoes" className="relative overflow-hidden border-t border-line py-24 sm:py-28">
      {/* malha de circuito que respira ao fundo */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(var(--accent) 1px, transparent 1px), linear-gradient(90deg, var(--accent) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
        initial={reduce ? false : { opacity: 0, scale: 1.06 }}
        whileInView={reduce ? undefined : { opacity: 0.07, scale: 1 }}
        viewport={viewportOnce}
        transition={{ duration: 1.2, ease: "easeOut" }}
      />

      <div className="container-x relative">
        <SectionHeader
          eyebrow={solutionsContent.eyebrow}
          title={solutionsContent.title}
          subtitle={solutionsContent.subtitle}
        />

        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {solutionsContent.items.map((item, i) => {
            // stagger diagonal: linha + coluna = onda que atravessa o grid
            const wave = (Math.floor(i / cols) + (i % cols)) * 0.08;
            return (
              <motion.div
                key={item.title}
                initial={reduce ? false : { opacity: 0, y: 30, scale: 0.95 }}
                whileInView={reduce ? undefined : { opacity: 1, y: 0, scale: 1 }}
                viewport={viewportOnce}
                transition={{ ...spring, delay: wave }}
              >
                <SpotlightCard className="h-full">
                  <article className="h-full rounded-card border border-line bg-surface/60 p-6 transition-[border-color,box-shadow,transform] duration-300 group-hover:-translate-y-1 group-hover:border-accent/60 group-hover:shadow-glow">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-line bg-surface-2/70 text-accent transition-all duration-300 group-hover:border-accent/60 group-hover:shadow-glow-sm">
                      <SolutionIcon
                        name={item.icon}
                        className="h-6 w-6 transition-transform duration-500 group-hover:rotate-[8deg] group-hover:scale-110"
                      />
                    </div>
                    <h3 className="mt-5 text-lg font-bold text-text">{item.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{item.text}</p>
                  </article>
                </SpotlightCard>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
