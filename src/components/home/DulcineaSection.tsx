import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";
import { PawPrint } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/contexts/I18nContext";
import { useMediaQuery } from "@/hooks/use-media-query";
import { scrollToId } from "@/lib/scroll";
import dulcinea from "@/assets/brand/dulcinea.webp";

const PAWS = [
  { left: "44%", top: "80%", at: 0.06, r: -20 },
  { left: "52%", top: "72%", at: 0.12, r: 10 },
  { left: "43%", top: "62%", at: 0.18, r: -15 },
  { left: "51%", top: "53%", at: 0.24, r: 15 },
];

const Paw = ({ progress, left, top, at, r }: { progress: MotionValue<number> } & (typeof PAWS)[number]) => {
  const opacity = useTransform(progress, [at, at + 0.04, at + 0.2, at + 0.26], [0, 0.65, 0.65, 0]);
  const scale = useTransform(progress, [at, at + 0.05], [0.4, 1]);
  return (
    <motion.span style={{ left, top, opacity, scale, rotate: r }} className="absolute z-0 text-brand-mustard">
      <PawPrint className="h-8 w-8 md:h-10 md:w-10" />
    </motion.span>
  );
};

// La foto original corta la cara de Dulcinea a la derecha (≈98 % del ancho).
// Al final la acomodamos para que esa parte quede fuera de la pantalla:
// así se ve como un encuadre natural (se asoma al cuadro) y no como un recorte.
const EDGE_AT = 0.94;

/**
 * Dulcinea: al bajar, la perra "viene corriendo" desde el fondo (chiquita y fuera de foco)
 * hasta quedar en primer plano, asomándose desde el borde derecho, y aparece el texto.
 */
const DulcineaSection = () => {
  const { t } = useI18n();
  const desktop = useMediaQuery("(min-width: 768px)");
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const [shift, setShift] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  // Cuánto correr la perra para que el borde cortado de la foto quede fuera de la pantalla
  useEffect(() => {
    const img = imgRef.current;
    if (!img) return;
    const measure = () => {
      const w = img.offsetWidth;
      if (w) setShift(Math.max(0, Math.round(window.innerWidth / 2 - (EDGE_AT - 0.5) * w)));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(img);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);
  const smooth = useSpring(scrollYProgress, { stiffness: 60, damping: 22, mass: 0.8 });
  const still = useMotionValue(1);
  const p = reduce ? still : smooth;

  // La perra se acerca
  const scale = useTransform(p, [0, 0.6], [0.16, 1]);
  const blur = useTransform(p, [0, 0.56], [12, 0]);
  const filter = useTransform(blur, (b) => `blur(${b}px)`);
  const opacity = useTransform(p, [0, 0.1], [0.35, 1]);
  const dogX = useTransform(p, [0.3, 0.7], [0, shift]);
  const dogY = useTransform(p, [0, 0.6], ["-22vh", "0vh"]);
  // Un trote suave mientras se acerca
  const bob = useTransform(p, [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6], [-4, 4, -4, 4, -2, 1, 0]);

  // Círculo naranja que crece detrás
  const circleScale = useTransform(p, [0.2, 0.7], [0, 1]);

  // Texto: la intro mientras está lejos, y el texto final cuando llega
  const introOpacity = useTransform(p, [0, 0.28, 0.38], [1, 1, 0]);
  const textOpacity = useTransform(p, [0.6, 0.72], [0, 1]);
  const textY = useTransform(p, [0.6, 0.76], [60, 0]);
  const handRotate = useTransform(p, [0.6, 0.8], [-12, -4]);

  return (
    <section ref={ref} id="dulcinea" className="relative h-[260vh] bg-background md:h-[300vh]">
      <div className="grain sticky top-0 h-[100svh] overflow-hidden">
        {/* Círculo de fondo: queda detrás de donde termina la perra */}
        <div
          className="absolute bottom-0 left-1/2 -translate-x-1/2"
          style={desktop ? { marginLeft: shift } : undefined}
        >
          <motion.div
            style={{ scale: circleScale }}
            className="mb-[-24vh] h-[100vw] w-[100vw] rounded-full bg-brand-orange md:mb-[-30vh] md:h-[92vh] md:w-[92vh]"
          />
        </div>

        {/* Huellas que aparecen mientras se acerca */}
        {PAWS.map((paw, i) => (
          <Paw key={i} progress={p} {...paw} />
        ))}

        {/* Intro, mientras está lejos */}
        <motion.p
          style={{ opacity: introOpacity }}
          className="absolute inset-x-0 top-[18%] z-20 text-center font-hand text-4xl text-brand-orange md:text-6xl"
        >
          {t("dog.intro")}
        </motion.p>

        {/* La perra */}
        <div className="absolute inset-0 z-10 flex items-end justify-center">
          <motion.div style={{ x: dogX, y: dogY, scale, opacity, rotate: bob }} className="origin-bottom">
            <motion.img
              ref={imgRef}
              src={dulcinea}
              alt={t("dog.alt")}
              style={{ filter }}
              draggable={false}
              className="h-[44svh] w-auto max-w-none select-none drop-shadow-[0_30px_40px_rgba(110,2,4,0.35)] md:h-[84vh]"
            />
          </motion.div>
        </div>

        {/* Texto final */}
        <motion.div
          style={{ opacity: textOpacity, y: textY }}
          className="pointer-events-none absolute inset-0 z-20 flex items-start pt-20 md:items-center md:pt-0"
        >
          <div className="mx-auto w-full max-w-[1400px] px-5 md:px-8">
            <div className="pointer-events-auto mx-auto max-w-md text-center md:mx-0 md:max-w-[26rem] md:text-left xl:max-w-md">
              <p className="eyebrow mb-5 text-brand-orange md:mb-8">{t("dog.eyebrow")}</p>
              <motion.p style={{ rotate: handRotate }} className="mb-2 origin-left font-hand text-3xl text-brand-orange md:mb-3 md:text-5xl">
                {t("dog.hand")}
              </motion.p>
              <h2 className="heading-lg">
                <span className="block text-foreground">{t("dog.title1")}</span>
                <span className="block text-brand-orange">{t("dog.title2")}</span>
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground md:mt-6 md:text-lg">{t("dog.text")}</p>
              <div className="mt-5 flex flex-col items-center gap-4 md:mt-8 md:flex-row md:flex-wrap md:items-center md:gap-x-6 md:gap-y-3">
                <Button variant="hero" size="lg" className="hidden md:inline-flex" onClick={() => scrollToId("productos")}>
                  {t("dog.cta")}
                </Button>
                <p className="flex items-center gap-2 whitespace-nowrap font-hand text-2xl text-brand-bordo">
                  <PawPrint className="h-5 w-5" /> {t("dog.sign")}
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default DulcineaSection;
