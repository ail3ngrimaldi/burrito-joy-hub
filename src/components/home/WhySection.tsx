import { motion, useReducedMotion, useTransform, type MotionValue } from "framer-motion";
import { Snowflake } from "lucide-react";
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

/** 03 / Por qué Dulcinea: bento de cuatro cards, al estilo Sanoa. */
const WhySection = () => {
  const { t } = useI18n();
  const reduce = useReducedMotion();
  const cardA = useElementProgress();
  const cardC = useElementProgress();
  const cardD = useElementProgress();
  const flakeRotate = useTransform(cardC.progress, [0, 1], reduce ? [0, 0] : [-30, 60]);
  const burritoY = useTransform(cardD.progress, [0, 1], reduce ? [0, 0] : [30, -30]);
  const burritoRotate = useTransform(cardD.progress, [0, 1], reduce ? [-6, -6] : [-10, -2]);

  return (
    <section id="por-que" className="bg-background py-24 md:py-32">
      <div className="mx-auto max-w-[1400px] px-5 md:px-8">
        <SectionHeading
          eyebrow={t("why.eyebrow")}
          line1={t("why.title1")}
          line2={t("why.title2")}
          aside={<p className="text-[0.95rem] leading-relaxed">{t("why.aside")}</p>}
        />

        <div className="mt-14 grid gap-4 md:mt-20 md:gap-5 lg:grid-cols-12">
          {/* A · Casero */}
          <Reveal className="lg:col-span-7">
            <div
              ref={cardA.ref}
              className="relative flex min-h-[440px] flex-col overflow-hidden rounded-[1.75rem] bg-brand-orange p-7 text-brand-cream md:min-h-[460px] md:p-10"
            >
              <div
                aria-hidden
                className="absolute -bottom-[6%] -right-[8%] aspect-square w-[82%] sm:w-[60%] md:-bottom-[4%] md:right-[2%] md:w-[52%]"
              >
                {PILE.map((item, i) => (
                  <PileItem key={i} progress={cardA.progress} {...item} />
                ))}
              </div>
              <div className="relative max-w-[15rem] md:max-w-[19rem]">
                <h3 className="font-display text-4xl font-extrabold uppercase leading-[0.95] tracking-tight md:text-5xl">
                  {t("why.a.title1")}
                  <br />
                  <span className="text-brand-cream/70">{t("why.a.title2")}</span>
                </h3>
                <p className="mt-4 text-[0.95rem] leading-relaxed text-brand-cream/85">{t("why.a.text")}</p>
              </div>
            </div>
          </Reveal>

          {/* B · Abundante */}
          <Reveal delay={0.08} className="lg:col-span-5">
            <div className="flex h-full min-h-[300px] flex-col justify-between rounded-[1.75rem] bg-secondary p-7 md:min-h-[460px] md:p-10">
              <p className="font-display text-7xl font-extrabold leading-none tracking-tight text-brand-orange md:text-8xl">
                {t("why.b.value")}
              </p>
              <div className="mt-10">
                <h3 className="font-display text-2xl font-extrabold uppercase leading-tight tracking-tight text-foreground md:text-3xl">
                  {t("why.b.title")}
                </h3>
                <p className="mt-3 max-w-sm text-[0.95rem] leading-relaxed text-muted-foreground">{t("why.b.text")}</p>
              </div>
            </div>
          </Reveal>

          {/* C · Freezer */}
          <Reveal className="lg:col-span-5">
            <div
              ref={cardC.ref}
              className="relative flex h-full min-h-[300px] flex-col justify-between overflow-hidden rounded-[1.75rem] bg-brand-bordo p-7 text-brand-cream md:min-h-[420px] md:p-10"
            >
              <motion.div style={{ rotate: flakeRotate }} className="absolute -right-10 -top-10 text-brand-mustard/90 md:-right-6 md:-top-6">
                <Snowflake className="h-40 w-40 md:h-48 md:w-48" strokeWidth={1.25} />
              </motion.div>
              <p className="relative font-display text-6xl font-extrabold leading-none tracking-tight text-brand-cream md:text-7xl">
                {t("why.c.value")}
              </p>
              <div className="relative mt-16">
                <h3 className="font-display text-3xl font-extrabold uppercase leading-[0.95] tracking-tight md:text-4xl">
                  {t("why.c.title1")}
                  <br />
                  <span className="text-brand-mustard">{t("why.c.title2")}</span>
                </h3>
                <p className="mt-4 max-w-sm text-[0.95rem] leading-relaxed text-brand-cream/80">{t("why.c.text")}</p>
              </div>
            </div>
          </Reveal>

          {/* D · Proteína */}
          <Reveal delay={0.08} className="lg:col-span-7">
            <div
              ref={cardD.ref}
              className="studio-bg relative flex h-full min-h-[420px] flex-col justify-between overflow-hidden rounded-[1.75rem] p-7 md:p-10"
            >
              <p className="relative font-display text-7xl font-extrabold leading-none tracking-tight text-brand-orange md:text-8xl">
                {t("why.d.value")}
              </p>
              {/* En celular la foto va entre el número y el texto; desde md flota a la derecha */}
              <motion.div
                style={{ y: burritoY, rotate: burritoRotate }}
                className="pointer-events-none relative mx-auto my-6 w-[92%] max-w-[380px] md:absolute md:-right-[4%] md:top-[14%] md:mx-0 md:my-0 md:w-[52%] md:max-w-none"
              >
                <div aria-hidden className="studio-shadow absolute -bottom-[6%] left-[10%] h-[18%] w-[80%]" />
                <img src={polloPalta} alt="" aria-hidden loading="lazy" className="relative h-auto w-full" />
              </motion.div>
              <div className="relative max-w-xs md:mt-16">
                <h3 className="font-display text-3xl font-extrabold uppercase leading-[0.95] tracking-tight text-foreground md:text-4xl">
                  {t("why.d.title1")}
                  <br />
                  <span className="text-brand-orange">{t("why.d.title2")}</span>
                </h3>
                <p className="mt-4 text-[0.95rem] leading-relaxed text-muted-foreground">{t("why.d.text")}</p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
};

export default WhySection;
