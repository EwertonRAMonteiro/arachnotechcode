import { motion, useReducedMotion } from "motion/react";
import { productsContent } from "@/content/products";
import { site } from "@/content/site";
import { SectionHeader } from "@/components/SectionHeader";
import { SpotlightCard } from "@/components/SpotlightCard";
import { Parallax } from "@/components/Parallax";
import { SpiderLogo } from "@/components/SpiderLogo";
import { spring, viewportOnce } from "@/lib/motion";

export function Products() {
  const reduce = useReducedMotion();
  const { team } = productsContent;

  return (
    <section id="produtos" className="relative overflow-hidden border-t border-line py-24 sm:py-28">
      {/* aranha gigante ao fundo, em parallax lento (profundidade) */}
      <Parallax
        distance={70}
        className="pointer-events-none absolute -right-24 top-10 hidden w-[420px] opacity-[0.06] lg:block"
      >
        <SpiderLogo className="h-auto w-full text-accent" />
      </Parallax>

      <div className="container-x relative">
        <SectionHeader
          eyebrow={productsContent.eyebrow}
          title={productsContent.title}
          subtitle={productsContent.subtitle}
        />

        <div className="mt-14 grid gap-4 sm:grid-cols-2">
          {productsContent.items.map((p, i) => (
            <motion.div
              key={p.name}
              initial={reduce ? false : { opacity: 0, y: 40, rotateY: i === 0 ? -8 : 8 }}
              whileInView={reduce ? undefined : { opacity: 1, y: 0, rotateY: 0 }}
              viewport={viewportOnce}
              transition={{ ...spring, delay: i * 0.1 }}
              style={{ transformPerspective: 1000 }}
            >
              <SpotlightCard className="h-full">
                <article className="h-full rounded-card border border-line bg-surface/60 p-6 transition-[border-color,box-shadow,transform] duration-300 group-hover:-translate-y-1 group-hover:border-accent/60 group-hover:shadow-glow sm:p-7">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-xl font-extrabold text-text">{p.name}</h3>
                    <span className="rounded-full border border-accent/40 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-accent">
                      {p.status}
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-muted">{p.text}</p>
                </article>
              </SpotlightCard>
            </motion.div>
          ))}
        </div>

        {/* Quem faz acontecer — aranha se desenhando */}
        <motion.div
          className="mt-16"
          initial={reduce ? false : { opacity: 0, y: 32 }}
          whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
          viewport={viewportOnce}
          transition={spring}
        >
          <div className="relative overflow-hidden rounded-card border border-line bg-surface/70 p-7 sm:p-10">
            <div className="pointer-events-none absolute -right-10 -top-10 h-56 w-56 text-accent/25 sm:h-72 sm:w-72">
              <SpiderLogo className="h-full w-full" draw />
            </div>
            <div className="relative max-w-2xl">
              <span className="eyebrow">{team.eyebrow}</span>
              <h3 className="mt-3 text-2xl font-extrabold text-text sm:text-3xl">{team.title}</h3>
              <p className="mt-5 text-lg font-semibold text-accent">{team.name}</p>
              <p className="mt-1 text-sm text-muted">{team.role}</p>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-muted">{team.text}</p>
              <a
                href={site.contact.linkedinPerson}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-text transition-colors hover:text-accent"
              >
                Ver no LinkedIn
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M7 17 17 7M8 7h9v9" />
                </svg>
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
