import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { useRef, type ReactNode } from "react";

type Props = {
  children: ReactNode;
  className?: string;
  /** deslocamento vertical em px (negativo sobe mais rápido que o scroll) */
  distance?: number;
  /** também escala levemente conforme entra */
  scale?: boolean;
};

/**
 * Camada com parallax ligado ao scroll: o conteúdo se desloca em ritmo
 * diferente da página, criando profundidade.
 */
export function Parallax({ children, className = "", distance = -60, scale = false }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const ySpring = useSpring(scrollYProgress, { stiffness: 90, damping: 24, restDelta: 0.001 });
  const y = useTransform(ySpring, [0, 1], [-distance, distance]);
  const s = useTransform(ySpring, [0, 0.5, 1], [0.96, 1, 0.96]);

  if (reduce) return <div className={className}>{children}</div>;

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y, ...(scale ? { scale: s } : {}) }}>{children}</motion.div>
    </div>
  );
}
