import { motion, useReducedMotion } from "motion/react";
import { postsContent } from "@/content/posts";
import { site } from "@/content/site";
import { SectionHeader } from "@/components/SectionHeader";
import { PostCarousel } from "@/components/PostCarousel";
import { spring, viewportOnce } from "@/lib/motion";

export function Posts() {
  const reduce = useReducedMotion();

  return (
    <section
      id="posts"
      className="relative overflow-hidden border-t border-line py-24 sm:py-28"
    >
      {/* halo verde atrás do card central */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[720px] max-w-[95vw] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[120px]"
        style={{ background: "radial-gradient(circle, rgba(168,251,117,0.10), transparent 70%)" }}
      />

      <div className="container-x relative">
        <SectionHeader
          eyebrow={postsContent.eyebrow}
          title={postsContent.title}
          subtitle={postsContent.subtitle}
          align="center"
        />
      </div>

      {/* o carrossel sangra além do container, de propósito */}
      <motion.div
        className="relative mt-10"
        initial={reduce ? false : { opacity: 0, y: 30 }}
        whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
        viewport={viewportOnce}
        transition={spring}
      >
        <PostCarousel />
      </motion.div>

      <div className="container-x relative mt-10 flex justify-center">
        <a
          href={site.contact.linkedinPerson}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full border border-line px-6 py-3 text-sm font-semibold text-text transition-colors hover:border-accent hover:text-accent"
        >
          {postsContent.cta}
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M7 17 17 7M8 7h9v9" />
          </svg>
        </a>
      </div>
    </section>
  );
}
