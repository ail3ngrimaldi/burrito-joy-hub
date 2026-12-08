import { useRef, type ReactNode } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";

const ease = [0.22, 1, 0.36, 1] as const;

/** Aparece suavemente (fade + subida) cuando entra en pantalla. */
export const Reveal = ({
  children,
  delay = 0,
  y = 40,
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
    viewport={{ once: true, margin: "0px 0px -80px 0px" }}
    transition={{ duration: 0.9, delay, ease }}
  >
    {children}
  </motion.div>
);

/** Título que entra palabra por palabra, como "subiendo" desde una máscara. */
export const SplitTitle = ({
  text,
  className,
  as: Tag = "h2",
}: {
  text: string;
  className?: string;
  as?: "h1" | "h2" | "h3" | "p";
}) => {
  const words = text.split(" ");
  return (
    <Tag className={className}>
      {words.map((w, i) => (
        <span key={i} className="inline-block overflow-hidden align-bottom pb-[0.08em]">
          <motion.span
            className="inline-block"
            initial={{ y: "110%", rotate: 4 }}
            whileInView={{ y: 0, rotate: 0 }}
            viewport={{ once: true, margin: "0px 0px -60px 0px" }}
            transition={{ duration: 0.9, delay: i * 0.06, ease }}
          >
            {w}
            {i < words.length - 1 ? " " : ""}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
};

/** Devuelve el progreso de scroll (0→1) de un elemento mientras cruza la pantalla. */
export const useElementProgress = () => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  return { ref, progress: scrollYProgress };
};

/** Wrapper de parallax: desplaza el contenido en Y según el scroll. */
export const Parallax = ({
  children,
  speed = 80,
  className,
  progress,
}: {
  children: ReactNode;
  speed?: number;
  className?: string;
  progress?: MotionValue<number>;
}) => {
  const local = useElementProgress();
  const p = progress ?? local.progress;
  const y = useTransform(p, [0, 1], [speed, -speed]);
  return (
    <motion.div ref={progress ? undefined : local.ref} style={{ y }} className={className}>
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
      transition={{ duration: 1.2, delay: 0.3, ease: "easeInOut" }}
    />
  </svg>
);
