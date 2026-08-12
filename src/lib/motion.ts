import type { Transition } from "motion/react";

/** Transição padrão do site: spring com peso, nada de easing robótico. */
export const spring: Transition = {
  type: "spring",
  stiffness: 120,
  damping: 20,
};

/** Dispara a animação uma vez, quando o bloco entra na viewport. */
export const viewportOnce = { once: true, margin: "-100px" } as const;
