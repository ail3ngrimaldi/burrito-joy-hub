import { useRef, type ReactNode } from "react";
import { motion, useScroll } from "framer-motion";

/** Curva suave y sin rebote: todo entra despacio y se acomoda. */
export const ease = [0.22, 1, 0.36, 1] as const;

/** Aparece suavemente (fade + subida corta) cuando entra en pantalla. */
export const Reveal = ({
  children,
  delay = 0,
  y = 24,
  className,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) => (
  <motion.div
    className={className}
    initial={{ opacity: 0, y }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "0px 0px -60px 0px" }}
    transition={{ duration: 0.9, delay, ease }}
  >
    {children}
  </motion.div>
);

/**
 * Una línea de título que sube desde una máscara (sin rotaciones).
 * El padding/margen negativo deja lugar a los acentos de las mayúsculas (É, Á…) sin cortarlos.
 */
export const LineReveal = ({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) => (
  <motion.span
    className="-mb-[0.08em] -mt-[0.2em] block overflow-hidden pb-[0.08em] pt-[0.2em]"
    initial="hidden"
    whileInView="show"
    viewport={{ once: true, margin: "0px 0px -40px 0px" }}
  >
    <motion.span
      className={`block ${className ?? ""}`}
      variants={{ hidden: { y: "125%" }, show: { y: "0%" } }}
      transition={{ duration: 1, delay, ease }}
    >
      {children}
    </motion.span>
  </motion.span>
);

/** Devuelve el progreso de scroll (0→1) de un elemento mientras cruza la pantalla. */
export const useElementProgress = <T extends HTMLElement = HTMLDivElement>() => {
  const ref = useRef<T>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  return { ref, progress: scrollYProgress };
};
