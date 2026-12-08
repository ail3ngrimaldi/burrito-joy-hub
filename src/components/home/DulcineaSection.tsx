import { useRef } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { PawPrint } from "lucide-react";
import { useI18n } from "@/contexts/I18nContext";
import { useIsMobile } from "@/hooks/use-mobile";
import dulcinea from "@/assets/brand/dulcinea.webp";

const paws = [
  { left: "44%", top: "78%", at: 0.08, r: -20 },
  { left: "52%", top: "70%", at: 0.14, r: 10 },
  { left: "42%", top: "60%", at: 0.2, r: -15 },
  { left: "50%", top: "52%", at: 0.26, r: 15 },
];

/**
 * Sección de Dulcinea: al bajar, la perra "viene corriendo" desde el fondo
 * (pequeña y desenfocada) hasta quedar en primer plano, sin el fondo de la foto.
 */
const DulcineaSection = () => {
  const { t } = useI18n();
  const isMobile = useIsMobile();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 110, damping: 28, mass: 0.4 });

  // La perra se acerca
  const scale = useTransform(p, [0, 0.6], [0.16, 1]);
  const blur = useTransform(p, [0, 0.5], [14, 0]);
  const filter = useTransform(blur, (b) => `blur(${b}px)`);
  const opacity = useTransform(p, [0, 0.12], [0.35, 1]);
  const dogX = useTransform(p, [0.5, 0.72], isMobile ? ["0vw", "0vw"] : ["0vw", "25vw"]);
  const dogY = useTransform(p, [0, 0.6], ["-22vh", "0vh"]);
  // Pequeño "trote" mientras se acerca
  const bob = useTransform(p, [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6], [-5, 5, -5, 5, -3, 2, 0]);

  // Fondo: un círculo que crece detrás
  const circleScale = useTransform(p, [0.2, 0.7], [0, 1]);

  // Texto final
  const textOpacity = useTransform(p, [0.62, 0.74], [0, 1]);
  const textY = useTransform(p, [0.62, 0.78], [60, 0]);
  const handRotate = useTransform(p, [0.62, 0.8], [-14, -4]);
  const introOpacity = useTransform(p, [0, 0.3, 0.4], [1, 1, 0]);

  return (
    <section ref={ref} id="dulcinea" className="relative h-[300vh] bg-background">
      <div className="grain sticky top-0 h-[100svh] overflow-hidden">
        {/* Círculo de fondo */}
        <div className="absolute inset-0 flex items-end justify-center md:justify-end md:pr-[8vw]">
          <motion.div
            style={{ scale: circleScale }}
            className="mb-[-20vh] md:mb-[-30vh] h-[90vw] w-[90vw] md:h-[90vh] md:w-[90vh] rounded-full bg-brand-orange"
          />
        </div>

        {/* Huellas que aparecen mientras se acerca */}
        {paws.map((paw, i) => (
          <Paw key={i} progress={p} {...paw} />
        ))}

        {/* Texto de intro, mientras está lejos */}
        <motion.p
          style={{ opacity: introOpacity }}
          className="absolute inset-x-0 top-[18%] z-20 text-center font-hand text-4xl md:text-6xl text-brand-orange"
        >
          {t("dog.hand")}...
        </motion.p>

        {/* La perra */}
        <div className="absolute inset-0 z-10 flex items-end justify-center">
          <motion.div style={{ x: dogX, y: dogY, scale, opacity, rotate: bob }} className="origin-bottom">
            <motion.img
              src={dulcinea}
              alt="Dulcinea, la perra cocker que le da nombre a Los Burritos de Dulcinea"
              style={{ filter }}
              className="h-[52svh] md:h-[78vh] w-auto max-w-none select-none drop-shadow-[0_30px_40px_rgba(110,2,4,0.35)]"
              draggable={false}
            />
          </motion.div>
        </div>

        {/* Texto final */}
        <motion.div
          style={{ opacity: textOpacity, y: textY }}
          className="absolute inset-0 z-20 flex items-start md:items-center pt-24 md:pt-0 pointer-events-none"
        >
          <div className="container mx-auto px-6 md:px-8">
            <div className="max-w-6xl mx-auto">
              <div className="max-w-md lg:max-w-sm xl:max-w-md text-center md:text-left mx-auto md:mx-0 pointer-events-auto">
                <p className="font-display text-xs uppercase tracking-[0.35em] text-primary mb-4">{t("dog.eyebrow")}</p>
                <motion.p style={{ rotate: handRotate }} className="font-hand text-4xl md:text-6xl text-brand-orange mb-3 origin-left">
                  {t("dog.hand")}
                </motion.p>
                <h2 className="font-serif uppercase text-4xl md:text-6xl leading-[0.95] text-foreground mb-5">
                  {t("dog.title")}
                </h2>
                <p className="hidden md:block text-muted-foreground text-lg leading-relaxed mb-6">{t("dog.text")}</p>
                <p className="hidden md:flex items-center gap-2 font-hand text-2xl text-brand-bordo">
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

const Paw = ({
  progress,
  left,
  top,
  at,
  r,
}: {
  progress: ReturnType<typeof useSpring>;
  left: string;
  top: string;
  at: number;
  r: number;
}) => {
  const opacity = useTransform(progress, [at, at + 0.03, at + 0.18, at + 0.24], [0, 0.6, 0.6, 0]);
  const scale = useTransform(progress, [at, at + 0.04], [0.4, 1]);
  return (
    <motion.span style={{ left, top, opacity, scale, rotate: r }} className="absolute z-0 text-brand-mustard">
      <PawPrint className="h-8 w-8 md:h-10 md:w-10" />
    </motion.span>
  );
};

export default DulcineaSection;
