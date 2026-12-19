import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";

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

/**
 * Aparece a medida que se scrollea (no por tiempo): sube, se aclara y se acomoda
 * mientras el elemento entra en pantalla. Ideal para cards.
 */
export const ScrollReveal = ({
  children,
  className,
  y = 90,
}: {
  children: ReactNode;
  className?: string;
  y?: number;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 0.62"] });
  const p = useSpring(scrollYProgress, { stiffness: 70, damping: 22, mass: 0.6 });
  const ty = useTransform(p, [0, 1], reduce ? [0, 0] : [y, 0]);
  const opacity = useTransform(p, [0, 0.65], reduce ? [1, 1] : [0, 1]);
  const scale = useTransform(p, [0, 1], reduce ? [1, 1] : [0.95, 1]);

  return (
    <motion.div ref={ref} style={{ y: ty, opacity, scale }} className={className}>
      {children}
    </motion.div>
  );
};

/** Subrayado a mano que se "dibuja" al aparecer. */
export const HandUnderline = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 300 20" preserveAspectRatio="none" className={className} aria-hidden>
    <motion.path
      d="M3 14 C 60 4, 120 4, 170 10 S 260 18, 297 6"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      initial={{ pathLength: 0 }}
      whileInView={{ pathLength: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 1.3, delay: 0.4, ease: "easeInOut" }}
    />
  </svg>
);

/** Devuelve el progreso de scroll (0→1) de un elemento mientras cruza la pantalla. */
export const useElementProgress = <T extends HTMLElement = HTMLDivElement>() => {
  const ref = useRef<T>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  return { ref, progress: scrollYProgress };
};
