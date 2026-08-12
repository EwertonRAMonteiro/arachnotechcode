import { motion, useReducedMotion } from "motion/react";
import { SPIDER_BITS, SPIDER_BODY, SPIDER_VIEWBOX } from "@/assets/spiderPaths";

type Props = {
  className?: string;
  title?: string;
  /** anima: bits da teia piscam em sequência e o corpo entra com escala */
  animated?: boolean;
  /** desenha o contorno da aranha (pathLength) ao entrar */
  draw?: boolean;
};

/**
 * Logo REAL da ArachnoTechCode (geometria extraída do SVG oficial).
 * Herda a cor via currentColor, então funciona em qualquer contexto.
 */
export function SpiderLogo({ className, title = "ArachnoTechCode", animated = false, draw = false }: Props) {
  const reduce = useReducedMotion();
  const anim = animated && !reduce;

  return (
    <svg
      viewBox={SPIDER_VIEWBOX}
      role="img"
      aria-label={title}
      className={className}
      fill="currentColor"
    >
      <title>{title}</title>

      {/* teia binária: 8 dígitos */}
      <g>
        {SPIDER_BITS.map((d, i) =>
          anim ? (
            <motion.path
              key={i}
              d={d}
              initial={{ opacity: 0.25 }}
              animate={{ opacity: [0.25, 1, 0.35] }}
              transition={{
                duration: 2.2,
                repeat: Infinity,
                delay: i * 0.14,
                ease: "easeInOut",
              }}
            />
          ) : (
            <path key={i} d={d} />
          )
        )}
      </g>

      {/* corpo + pernas */}
      {draw && !reduce ? (
        <motion.path
          d={SPIDER_BODY}
          fill="transparent"
          stroke="currentColor"
          strokeWidth={60}
          initial={{ pathLength: 0, opacity: 0 }}
          whileInView={{ pathLength: 1, opacity: 1 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 1.6, ease: "easeInOut" }}
          onAnimationComplete={() => {}}
        />
      ) : anim ? (
        <motion.path
          d={SPIDER_BODY}
          initial={{ scale: 0.94, opacity: 0.85 }}
          animate={{ scale: [0.94, 1, 0.94], opacity: [0.85, 1, 0.85] }}
          style={{ transformOrigin: "center" }}
          transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
        />
      ) : (
        <path d={SPIDER_BODY} />
      )}
    </svg>
  );
}
