import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { MessageCircle, Snowflake, Truck, UtensilsCrossed } from "lucide-react";
import { useI18n } from "@/contexts/I18nContext";
import type { TranslationKey } from "@/i18n/translations";
import SectionHeading from "./SectionHeading";
import { Reveal, ease } from "./motion";

const STEPS: { icon: typeof Truck; key: "1" | "2" | "3" | "4" }[] = [
  { icon: UtensilsCrossed, key: "1" },
  { icon: MessageCircle, key: "2" },
  { icon: Truck, key: "3" },
  { icon: Snowflake, key: "4" },
];

/** Cómo funciona: cuatro pasos unidos por una línea que se dibuja al bajar, y listo. */
const HowItWorks = () => {
  const { t } = useI18n();
  const reduce = useReducedMotion();
  const stepsRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: stepsRef, offset: ["start 80%", "end 55%"] });
  const line = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [0, 1]);

  return (
    <section id="como-funciona" className="bg-secondary py-24 md:py-32">
      <div className="mx-auto max-w-[1400px] px-5 md:px-8">
        <SectionHeading eyebrow={t("how.eyebrow")} line1={t("how.title1")} line2={t("how.title2")} />

        <div ref={stepsRef} className="relative mt-14 grid gap-10 md:mt-20 md:grid-cols-2 md:gap-x-8 md:gap-y-14 lg:grid-cols-4 lg:gap-8">
          {/* Línea que une los pasos en desktop (en celular, cada paso tiene su tramo) */}
          <div aria-hidden className="absolute left-8 right-[calc(25%-3.5rem)] top-8 hidden h-px bg-foreground/15 lg:block">
            <motion.div style={{ scaleX: line }} className="h-full origin-left bg-brand-orange" />
          </div>

          {STEPS.map(({ icon: Icon, key }, i) => (
            <Reveal key={key} delay={i * 0.1}>
              <div className="relative flex gap-6 md:block">
                {i < STEPS.length - 1 && (
                  <motion.span
                    aria-hidden
                    className="absolute -bottom-10 left-8 top-16 w-px bg-foreground/15 md:hidden"
                    initial="hidden"
                    whileInView="show"
                    viewport={{ once: true, margin: "0px 0px -35% 0px" }}
                  >
                    <motion.span
                      className="block h-full w-full origin-top bg-brand-orange"
                      variants={{ hidden: { scaleY: reduce ? 1 : 0 }, show: { scaleY: 1 } }}
                      transition={{ duration: 1.1, ease }}
                    />
                  </motion.span>
                )}
                <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-background text-brand-orange shadow-[0_10px_30px_-18px_rgba(110,2,4,0.5)]">
                  <Icon className="h-7 w-7" strokeWidth={1.6} />
                </div>
                <div className="pt-1 md:pt-0">
                  <p className="eyebrow text-brand-orange md:mt-7">0{key}</p>
                  <h3 className="mt-2 font-title text-4xl font-semibold uppercase leading-none text-foreground md:text-5xl">
                    {t(`how.${key}.title` as TranslationKey)}
                  </h3>
                  <p className="mt-4 max-w-xs text-[0.95rem] leading-relaxed text-muted-foreground">
                    {t(`how.${key}.text` as TranslationKey)}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.2} className="mt-12 flex justify-center md:mt-16 lg:justify-end">
          <p className="-rotate-6 font-hand text-5xl text-brand-orange md:text-7xl">{t("how.note")}</p>
        </Reveal>
      </div>
    </section>
  );
};

export default HowItWorks;
