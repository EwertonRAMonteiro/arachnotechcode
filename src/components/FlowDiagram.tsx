import { motion, useReducedMotion } from "motion/react";
import { Fragment } from "react";
import { spring, viewportOnce } from "@/lib/motion";

type Props = {
  steps: readonly string[];
  className?: string;
};

/**
 * Diagrama de fluxo que se monta em sequência: cada nó entra com spring
 * e o conector entre eles "acende" (cresce) logo depois — no eixo horizontal
 * em telas médias+, vertical no mobile. A animação É o argumento.
 */
export function FlowDiagram({ steps, className = "" }: Props) {
  const reduce = useReducedMotion();
  const step = 0.28; // atraso entre nós

  return (
    <div
      className={`flex flex-col items-stretch gap-0 md:flex-row md:items-center ${className}`}
      role="list"
      aria-label="Fluxo: operação, mapeamento, sistema, integrações, KPI"
    >
      {steps.map((label, i) => (
        <Fragment key={label}>
          <motion.div
            role="listitem"
            className="relative flex items-center gap-3 rounded-card border border-line bg-surface/70 px-4 py-3 backdrop-blur-sm md:flex-col md:gap-2 md:px-5 md:py-4 md:text-center"
            initial={reduce ? false : { opacity: 0, scale: 0.85, y: 8 }}
            whileInView={reduce ? undefined : { opacity: 1, scale: 1, y: 0 }}
            viewport={viewportOnce}
            transition={{ ...spring, delay: i * step }}
          >
            <span className="relative flex h-2.5 w-2.5 shrink-0">
              <span className="absolute inline-flex h-full w-full rounded-full bg-accent opacity-60 md:animate-pulse-node" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-accent shadow-glow-sm" />
            </span>
            <span className="font-mono text-[11px] text-accent-dim md:hidden">
              {String(i + 1).padStart(2, "0")}
            </span>
            <span className="text-sm font-semibold text-text md:text-[13px]">{label}</span>
          </motion.div>

          {i < steps.length - 1 && (
            <div
              aria-hidden="true"
              className="flex items-center justify-center md:flex-1"
            >
              {/* conector vertical (mobile) / horizontal (desktop) */}
              <motion.span
                className="my-1 block h-5 w-px origin-top bg-gradient-to-b from-accent/70 to-accent/20 md:my-0 md:h-px md:w-full md:origin-left md:bg-gradient-to-r"
                initial={reduce ? false : { scaleY: 0, scaleX: 0 }}
                whileInView={reduce ? undefined : { scaleY: 1, scaleX: 1 }}
                viewport={viewportOnce}
                transition={{ ...spring, delay: i * step + step * 0.55 }}
              />
            </div>
          )}
        </Fragment>
      ))}
    </div>
  );
}
