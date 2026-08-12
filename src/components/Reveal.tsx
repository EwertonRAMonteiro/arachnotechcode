import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { spring, viewportOnce } from "@/lib/motion";

type Props = {
  children: ReactNode;
  className?: string;
  /** atraso em segundos */
  delay?: number;
  as?: "div" | "section" | "li" | "article";
};

/** Entra com fade + subida ao entrar na viewport; some se reduced-motion. */
export function Reveal({ children, className, delay = 0, as = "div" }: Props) {
  const reduce = useReducedMotion();
  const MotionTag = motion[as];

  if (reduce) {
    const Tag = as;
    return <Tag className={className}>{children}</Tag>;
  }

  return (
    <MotionTag
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={viewportOnce}
      transition={{ ...spring, delay }}
    >
      {children}
    </MotionTag>
  );
}
