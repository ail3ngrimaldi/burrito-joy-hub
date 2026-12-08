import { useRef, type MouseEvent } from "react";
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/contexts/I18nContext";
import { useIsMobile } from "@/hooks/use-mobile";
import { scrollToId } from "@/lib/scroll";
import burrito from "@/assets/burritos/bondiocheddar.webp";
import logoCream from "@/assets/brand/logo-cream.png";

/**
 * Hero con "scroll storytelling": el burrito arranca al costado del título y,
 * a medida que se baja, gira y se acerca hasta que se ven sus ingredientes de cerca.
 */

interface IngredientProps {
  progress: MotionValue<number>;
  start: number;
  label: string;
  className: string;
  side: "left" | "right";
}

const Ingredient = ({ progress, start, label, className, side }: IngredientProps) => {
  const opacity = useTransform(progress, [start, start + 0.05, 0.8, 0.86], [0, 1, 1, 0]);
  const x = useTransform(progress, [start, start + 0.07], [side === "left" ? -40 : 40, 0]);
  const lineScale = useTransform(progress, [start + 0.02, start + 0.08], [0, 1]);

  return (
    <motion.div
      style={{ opacity, x }}
      className={`absolute z-30 flex items-center gap-3 ${side === "right" ? "flex-row-reverse text-right" : ""} ${className}`}
    >
      <span className="font-hand text-xl md:text-3xl leading-tight text-brand-cream bg-brand-bordo/90 rounded-2xl px-4 py-1.5 md:px-5 md:py-2 shadow-xl max-w-[12rem] md:max-w-[19rem]">
        {label}
      </span>
      <motion.span
        style={{ scaleX: lineScale }}
        className={`hidden sm:block h-0.5 w-10 md:w-20 bg-brand-cream ${side === "left" ? "origin-left" : "origin-right"}`}
      />
      <span className="relative flex h-3 w-3 shrink-0">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-cream opacity-70" />
        <span className="relative inline-flex h-3 w-3 rounded-full bg-brand-cream ring-2 ring-brand-bordo" />
      </span>
    </motion.div>
  );
};

/** Pequeñas "migas" decorativas que se mueven a distinta velocidad (parallax). */
const Crumb = ({
  progress,
  speed,
  className,
}: {
  progress: MotionValue<number>;
  speed: number;
  className: string;
}) => {
  const y = useTransform(progress, [0, 1], [0, -speed]);
  const rotate = useTransform(progress, [0, 1], [0, speed / 3]);
  return <motion.span style={{ y, rotate }} className={`absolute rounded-[40%] ${className}`} />;
};

const HeroSection = () => {
  const { t } = useI18n();
  const isMobile = useIsMobile();
  const ref = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });

  // Texto de entrada
  const introOpacity = useTransform(p, [0, 0.16], [1, 0]);
  const introY = useTransform(p, [0, 0.2], [0, -140]);
  const hintOpacity = useTransform(p, [0, 0.05], [1, 0]);

  // Logo gigante de fondo
  const bgScale = useTransform(p, [0, 0.6], [1, 1.6]);
  const bgOpacity = useTransform(p, [0, 0.35], [0.08, 0]);

  // Burrito: viaja al centro, gira y hace zoom a los ingredientes
  const bx = useTransform(p, [0, 0.3], isMobile ? ["0vw", "0vw"] : ["24vw", "0vw"]);
  const by = useTransform(p, [0, 0.3, 0.75], isMobile ? ["22vh", "0vh", "2vh"] : ["6vh", "0vh", "4vh"]);
  const bScale = useTransform(p, [0, 0.32, 0.75, 1], isMobile ? [0.7, 1, 2.1, 2.2] : [0.85, 1.1, 2.3, 2.4]);
  const bRotate = useTransform(p, [0, 0.32, 0.75], [-16, 4, -2]);
  const closingDim = useTransform(p, [0.8, 0.92], [0, 0.82]);

  // Inclinación con el mouse (solo desktop)
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const tiltX = useSpring(useTransform(my, [-0.5, 0.5], [8, -8]), { stiffness: 80, damping: 15 });
  const tiltY = useSpring(useTransform(mx, [-0.5, 0.5], [-10, 10]), { stiffness: 80, damping: 15 });
  const handleMouse = (e: MouseEvent<HTMLDivElement>) => {
    if (isMobile) return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };

  // Rótulo "mirá de cerca" y cierre
  const closeTitleOpacity = useTransform(p, [0.36, 0.42, 0.8, 0.85], [0, 1, 1, 0]);
  const closingOpacity = useTransform(p, [0.86, 0.94], [0, 1]);
  const closingY = useTransform(p, [0.86, 0.96], [60, 0]);

  return (
    <section ref={ref} id="inicio" className="relative h-[360vh] bg-brand-orange">
      <div
        className="grain sticky top-0 h-[100svh] overflow-hidden"
        onMouseMove={handleMouse}
      >
        {/* Logo gigante de fondo */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <motion.img
            src={logoCream}
            alt=""
            aria-hidden
            style={{ scale: bgScale, opacity: bgOpacity }}
            className="w-[120vmin] max-w-none select-none"
          />
        </div>

        {/* Migas decorativas */}
        <Crumb progress={p} speed={500} className="left-[8%] top-[70%] h-4 w-5 bg-brand-mustard" />
        <Crumb progress={p} speed={900} className="left-[46%] top-[88%] h-3 w-3 bg-brand-cream/70" />
        <Crumb progress={p} speed={300} className="right-[10%] top-[18%] h-5 w-4 bg-brand-bordo" />
        <Crumb progress={p} speed={700} className="right-[30%] top-[80%] h-6 w-6 bg-brand-mustard/80" />
        <Crumb progress={p} speed={1100} className="left-[24%] top-[95%] h-2.5 w-3 bg-brand-bordo/80" />

        {/* Texto de entrada */}
        <motion.div
          style={{ opacity: introOpacity, y: introY }}
          className="absolute inset-0 z-20 flex items-start md:items-center pt-28 md:pt-20"
        >
          <div className="container mx-auto px-6 md:px-8">
            <div className="max-w-6xl mx-auto">
              <div className="max-w-xl text-center md:text-left">
                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.1 }}
                  className="font-display text-[11px] md:text-xs uppercase tracking-[0.35em] text-brand-cream/80 mb-6"
                >
                  {t("hero.tagline")}
                </motion.p>
                <h1 className="font-serif text-brand-cream text-[3.2rem] leading-[0.92] sm:text-7xl md:text-7xl lg:text-[6.2rem] uppercase mb-6 md:mb-8">
                  {[t("hero.title.line1"), t("hero.title.line2"), t("hero.title.line3")].map((line, i) => (
                    <span key={i} className="block overflow-hidden">
                      <motion.span
                        className={`block ${i === 2 ? "text-brand-bordo" : ""}`}
                        initial={{ y: "110%" }}
                        animate={{ y: 0 }}
                        transition={{ duration: 1, delay: 0.2 + i * 0.12, ease: [0.22, 1, 0.36, 1] }}
                      >
                        {line}
                      </motion.span>
                    </span>
                  ))}
                </h1>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.65 }}
                  className="hidden md:block"
                >
                  <p className="text-lg text-brand-cream/85 mb-8 max-w-md leading-relaxed">
                    {t("hero.subtitle")}
                  </p>
                  <div className="flex flex-wrap items-center gap-6">
                    <Button variant="cream" size="xl" onClick={() => scrollToId("productos")}>
                      {t("hero.cta")}
                    </Button>
                    <div className="flex flex-col gap-1 font-display text-[11px] uppercase tracking-widest text-brand-cream/75">
                      <span>{t("hero.tag.frozen")}</span>
                      <span>{t("hero.tag.delivery")}</span>
                      <span>{t("hero.tag.zone")}</span>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Burrito protagonista */}
        <div className="absolute inset-0 z-10 flex items-center justify-center [perspective:1200px]">
          <motion.div style={{ x: bx, y: by, scale: bScale, rotate: bRotate }} className="relative">
            <motion.div style={{ rotateX: tiltX, rotateY: tiltY }}>
              <motion.img
                src={burrito}
                alt="Burrito Bondiocheddar cortado al medio"
                initial={{ opacity: 0, scale: 0.6, rotate: -30 }}
                animate={{ opacity: 1, scale: 1, rotate: 0, y: [0, -14, 0] }}
                transition={{
                  opacity: { duration: 0.9, delay: 0.3 },
                  scale: { duration: 1.2, delay: 0.3, ease: [0.22, 1, 0.36, 1] },
                  rotate: { duration: 1.2, delay: 0.3, ease: [0.22, 1, 0.36, 1] },
                  y: { duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1.5 },
                }}
                className="w-[86vw] md:w-[44vw] max-w-[900px] h-auto select-none drop-shadow-[0_40px_50px_rgba(110,2,4,0.45)]"
                draggable={false}
              />
            </motion.div>
          </motion.div>
        </div>

        {/* Ingredientes de cerca */}
        <motion.p
          style={{ opacity: closeTitleOpacity }}
          className="absolute left-1/2 top-24 md:top-28 z-30 -translate-x-1/2 font-display text-[11px] md:text-xs uppercase tracking-[0.4em] text-brand-cream"
        >
          {t("hero.ing.title")}
        </motion.p>
        <Ingredient progress={p} start={0.4} side="left" label={t("hero.ing.1")} className="left-4 md:left-[12%] top-[22%]" />
        <Ingredient progress={p} start={0.47} side="right" label={t("hero.ing.2")} className="right-4 md:right-[12%] top-[34%]" />
        <Ingredient progress={p} start={0.54} side="left" label={t("hero.ing.3")} className="left-4 md:left-[16%] top-[56%]" />
        <Ingredient progress={p} start={0.61} side="right" label={t("hero.ing.4")} className="right-4 md:right-[14%] top-[66%]" />
        <Ingredient progress={p} start={0.68} side="left" label={t("hero.ing.5")} className="left-4 md:left-[22%] top-[82%]" />

        {/* Cierre */}
        <motion.div style={{ opacity: closingDim }} className="absolute inset-0 z-30 bg-brand-bordo" />
        <motion.div
          style={{ opacity: closingOpacity, y: closingY }}
          className="absolute inset-0 z-40 flex flex-col items-center justify-center text-center px-6"
        >
          <p className="font-serif uppercase text-brand-cream text-6xl md:text-8xl lg:text-9xl leading-[0.95]">
            {t("hero.closing.1")}
            <br />
            <span className="text-brand-mustard">{t("hero.closing.2")}</span>
          </p>
        </motion.div>

        {/* CTA mobile + indicador de scroll */}
        <motion.div
          style={{ opacity: hintOpacity }}
          className="absolute bottom-6 md:bottom-10 left-0 right-0 z-30 flex flex-col items-center gap-4"
        >
          <Button variant="cream" size="lg" className="md:hidden" onClick={() => scrollToId("productos")}>
            {t("hero.cta")}
          </Button>
          <span className="font-hand text-xl md:text-2xl text-brand-cream/90">{t("hero.scroll")}</span>
          <span className="relative h-10 w-px overflow-hidden bg-brand-cream/30">
            <motion.span
              className="absolute left-0 top-0 h-4 w-px bg-brand-cream"
              animate={{ y: [-16, 40] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
            />
          </span>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;
