import { motion, useReducedMotion, useTransform, type MotionValue } from "framer-motion";
import { useI18n } from "@/contexts/I18nContext";
import SectionHeading from "./SectionHeading";
import { Reveal, useElementProgress } from "./motion";
import palta from "@/assets/ingredients/palta-1.webp";
import morron1 from "@/assets/ingredients/morron-1.webp";
import morron3 from "@/assets/ingredients/morron-3.webp";
import pollo1 from "@/assets/ingredients/pollo-1.webp";
import pollo2 from "@/assets/ingredients/pollo-2.webp";
import pollo4 from "@/assets/ingredients/pollo-4.webp";
import cebolla1 from "@/assets/ingredients/cebolla-1.webp";
import cebolla2 from "@/assets/ingredients/cebolla-2.webp";
import polloPalta from "@/assets/burritos/pollo-palta.webp";
import bondiocheddar from "@/assets/burritos/bondiocheddar.webp";
import bolognesa from "@/assets/burritos/bolognesa.webp";

// Pila de ingredientes de la card "Casero" (posiciones en % de la pila).
// Cada pieza se mueve a su propia velocidad, así la pila "respira" al bajar.
const PILE = [
  { src: morron1, left: 0, top: 12, w: 32, r: -28, speed: 34 },
  { src: morron3, left: 64, top: 10, w: 28, r: 22, speed: 26 },
  { src: palta, left: 30, top: 18, w: 36, r: 10, speed: 18 },
  { src: pollo2, left: 6, top: 42, w: 30, r: -12, speed: 12 },
  { src: pollo1, left: 58, top: 42, w: 30, r: 14, speed: 22 },
  { src: cebolla2, left: 36, top: 52, w: 26, r: -35, speed: 8 },
  { src: pollo4, left: 22, top: 68, w: 26, r: 6, speed: 16 },
  { src: cebolla1, left: 60, top: 72, w: 30, r: 18, speed: 28 },
];

const PileItem = ({
  progress,
  src,
  left,
  top,
  w,
  r,
  speed,
}: (typeof PILE)[number] & { progress: MotionValue<number> }) => {
  const reduce = useReducedMotion();
  const y = useTransform(progress, [0, 1], reduce ? [0, 0] : [speed, -speed]);
  const rotate = useTransform(progress, [0, 1], reduce ? [r, r] : [r - 5, r + 5]);
  return (
    <motion.img
      src={src}
      alt=""
      aria-hidden
      loading="lazy"
      style={{ left: `${left}%`, top: `${top}%`, width: `${w}%`, y, rotate }}
      className="pointer-events-none absolute h-auto drop-shadow-[0_14px_16px_rgba(80,20,0,0.35)]"
    />
  );
};

/**
 * Por qué Dulcinea: título centrado con la frase a mano y tres cards a lo ancho
 * (la primera más ancha). Entran completas en una pantalla de notebook.
 */
const WhySection = () => {
  const { t } = useI18n();
  const reduce = useReducedMotion();
  const section = useElementProgress<HTMLElement>();
  const cardA = useElementProgress();
  const cardC = useElementProgress();

  // Burritos que flotan a los costados del título
  const leftY = useTransform(section.progress, [0, 1], reduce ? [0, 0] : [120, -160]);
  const leftR = useTransform(section.progress, [0, 1], reduce ? [-18, -18] : [-30, 6]);
  const rightY = useTransform(section.progress, [0, 1], reduce ? [0, 0] : [180, -120]);
  const rightR = useTransform(section.progress, [0, 1], reduce ? [16, 16] : [26, -10]);
  const burritoY = useTransform(cardC.progress, [0, 1], reduce ? [0, 0] : [36, -36]);
  const burritoR = useTransform(cardC.progress, [0, 1], reduce ? [-8, -8] : [-14, -2]);

  return (
    <section ref={section.ref} id="por-que" className="relative overflow-hidden bg-background py-24 md:py-32">
      <motion.img
        src={bondiocheddar}
        alt=""
        aria-hidden
        style={{ y: leftY, rotate: leftR }}
        className="pointer-events-none absolute -left-24 top-10 hidden w-64 opacity-95 md:block lg:-left-16 lg:w-80"
      />
      <motion.img
        src={bolognesa}
        alt=""
        aria-hidden
        style={{ y: rightY, rotate: rightR }}
        className="pointer-events-none absolute -right-24 top-24 hidden w-60 opacity-95 md:block lg:-right-14 lg:w-72"
      />

      <div className="relative mx-auto max-w-[1400px] px-5 md:px-8">
        <SectionHeading
          align="center"
          size="lg"
          eyebrow={t("why.eyebrow")}
          line1={t("why.title1")}
          line2={t("why.title2")}
          hand={t("why.note")}
        />

        <div className="mt-12 grid gap-4 md:mt-16 md:gap-5 lg:grid-cols-[1.45fr_1fr_1fr]">
          {/* Casero. Se nota. */}
          <Reveal>
            <div
              ref={cardA.ref}
              className="relative flex h-full min-h-[400px] flex-col overflow-hidden rounded-[1.75rem] bg-brand-orange p-7 text-brand-cream md:min-h-[440px] md:p-9 lg:h-[30rem] lg:min-h-0"
            >
              <div
                aria-hidden
                className="absolute -bottom-[8%] -right-[10%] aspect-square w-[80%] sm:w-[58%] md:-bottom-[6%] md:right-0 md:w-[50%] lg:-right-[4%] lg:w-[60%]"
              >
                {PILE.map((item, i) => (
                  <PileItem key={i} progress={cardA.progress} {...item} />
                ))}
              </div>
              <div className="relative max-w-[15rem] md:max-w-[17rem]">
                <h3 className="font-serif text-5xl uppercase leading-[0.9] md:text-6xl">
                  {t("why.a.title1")}
                  <br />
                  <span className="text-brand-bordo">{t("why.a.title2")}</span>
                </h3>
                <p className="mt-5 text-[0.95rem] leading-relaxed text-brand-cream/90">{t("why.a.text")}</p>
              </div>
            </div>
          </Reveal>

          {/* Abundante de verdad */}
          <Reveal delay={0.08}>
            <div className="flex h-full min-h-[300px] flex-col justify-between rounded-[1.75rem] bg-secondary p-7 md:min-h-[380px] md:p-9 lg:h-[30rem] lg:min-h-0">
              <div>
                <p className="whitespace-nowrap font-serif text-7xl leading-none text-brand-orange md:text-8xl">{t("why.b.value")}</p>
                <p className="eyebrow mt-3 text-foreground/55">{t("why.b.label1")}</p>
                <div className="mt-7 flex items-end gap-4 border-t border-foreground/10 pt-6">
                  <p className="whitespace-nowrap font-serif text-5xl leading-none text-brand-orange/75 md:text-6xl">
                    {t("why.b.value2")}
                  </p>
                  <p className="eyebrow pb-1 text-foreground/55">{t("why.b.label2")}</p>
                </div>
              </div>
              <div className="mt-10">
                <h3 className="font-display text-xl font-bold uppercase leading-tight tracking-tight text-foreground md:text-2xl">
                  {t("why.b.title")}
                </h3>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-muted-foreground">{t("why.b.text")}</p>
              </div>
            </div>
          </Reveal>

          {/* 54 g de proteína */}
          <Reveal delay={0.16}>
            <div
              ref={cardC.ref}
              className="relative flex h-full min-h-[420px] flex-col justify-between overflow-hidden rounded-[1.75rem] bg-brand-bordo p-7 text-brand-cream md:min-h-[380px] md:p-9 lg:h-[30rem] lg:min-h-0"
            >
              <p className="relative whitespace-nowrap font-serif text-7xl leading-none text-brand-mustard md:text-8xl">
                {t("why.d.value")}
              </p>
              <motion.div
                aria-hidden
                style={{ y: burritoY, rotate: burritoR }}
                className="pointer-events-none absolute -right-[16%] top-[26%] w-[86%] max-w-[360px] md:top-[22%] lg:-right-[18%] lg:top-[24%] lg:w-[92%]"
              >
                <img src={polloPalta} alt="" loading="lazy" className="h-auto w-full drop-shadow-[0_24px_30px_rgba(0,0,0,0.45)]" />
              </motion.div>
              <div className="relative z-10">
                <h3 className="font-display text-xl font-bold uppercase leading-tight tracking-tight md:text-2xl">
                  {t("why.d.title1")} <span className="text-brand-mustard">{t("why.d.title2")}</span>
                </h3>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-brand-cream/80">{t("why.d.text")}</p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
};

export default WhySection;
