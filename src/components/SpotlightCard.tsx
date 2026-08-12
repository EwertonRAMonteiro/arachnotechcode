import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
  className?: string;
  /** inclina em 3D acompanhando o cursor */
  tilt?: boolean;
};

/**
 * Card com holofote radial que segue o cursor + tilt 3D opcional.
 * Efeito "premium" de hover, sem imagem nenhuma.
 */
export function SpotlightCard({ children, className = "", tilt = true }: Props) {
  const reduce = useReducedMotion();
  const mx = useMotionValue(-999);
  const my = useMotionValue(-999);

  const rx = useSpring(useMotionValue(0), { stiffness: 200, damping: 20 });
  const ry = useSpring(useMotionValue(0), { stiffness: 200, damping: 20 });

  const bg = useMotionTemplate`radial-gradient(320px circle at ${mx}px ${my}px, rgba(168,251,117,0.16), transparent 72%)`;

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - r.left;
    const py = e.clientY - r.top;
    mx.set(px);
    my.set(py);
    if (tilt) {
      // -1..1 relativo ao centro
      const nx = (px / r.width - 0.5) * 2;
      const ny = (py / r.height - 0.5) * 2;
      ry.set(nx * 5);
      rx.set(-ny * 5);
    }
  };

  const onLeave = () => {
    mx.set(-999);
    my.set(-999);
    rx.set(0);
    ry.set(0);
  };

  return (
    <motion.div
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={
        reduce || !tilt
          ? undefined
          : { rotateX: rx, rotateY: ry, transformPerspective: 900, transformStyle: "preserve-3d" }
      }
      className={`group relative ${className}`}
    >
      {/* holofote */}
      {!reduce && (
        <motion.span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-card opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{ background: bg }}
        />
      )}
      <div className="relative">{children}</div>
    </motion.div>
  );
}
