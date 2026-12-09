import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { ArrowUpRight, Clock, Flame, Snowflake, UtensilsCrossed } from "lucide-react";
import { useI18n } from "@/contexts/I18nContext";
import type { TranslationKey } from "@/i18n/translations";
import { WhatsAppIcon, whatsappLink } from "@/components/FloatingWhatsApp";
import SectionHeading from "./SectionHeading";
import { Reveal } from "./motion";

const STEPS: { icon: typeof Flame; key: "1" | "2" | "3" }[] = [
  { icon: Snowflake, key: "1" },
  { icon: Flame, key: "2" },
  { icon: UtensilsCrossed, key: "3" },
];

/** 04 / Cómo se prepara: tres pasos unidos por una línea que se dibuja al bajar. */
const HowItWorks = () => {
  const { t } = useI18n();
  const reduce = useReducedMotion();
  const stepsRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: stepsRef, offset: ["start 85%", "end 60%"] });
  const lineScale = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [0, 1]);

  return (
    <section id="como-se-prepara" className="bg-secondary py-24 md:py-32">
      <div className="mx-auto max-w-[1400px] px-5 md:px-8">
        <SectionHeading
          eyebrow={t("prep.eyebrow")}
          line1={t("prep.title1")}
          line2={t("prep.title2")}
          aside={<p className="text-[0.95rem] leading-relaxed">{t("prep.aside")}</p>}
        />

        <div ref={stepsRef} className="relative mt-14 grid gap-12 md:mt-20 md:grid-cols-3 md:gap-8">
          {/* Línea que une los pasos (desktop) */}
          <div aria-hidden className="absolute left-8 right-[calc(33.333%-3.333rem)] top-8 hidden h-px bg-foreground/15 md:block">
            <motion.div style={{ scaleX: lineScale }} className="h-full origin-left bg-brand-orange" />
          </div>

          {STEPS.map(({ icon: Icon, key }, i) => (
            <Reveal key={key} delay={i * 0.12}>
              <div className="relative">
                <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-background text-brand-orange shadow-[0_10px_30px_-18px_rgba(110,2,4,0.5)]">
                  <Icon className="h-7 w-7" strokeWidth={1.6} />
                </div>
                <p className="eyebrow mt-7 text-brand-orange">0{key}</p>
                <h3 className="mt-2 font-display text-3xl font-extrabold uppercase leading-none tracking-tight text-foreground md:text-4xl">
                  {t(`prep.${key}.title` as TranslationKey)}
                </h3>
                <p className="mt-4 max-w-xs text-[0.95rem] leading-relaxed text-muted-foreground">
                  {t(`prep.${key}.text` as TranslationKey)}
                </p>
                <p className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-background px-3 py-1.5 text-xs font-medium text-foreground/80">
                  <Clock className="h-3.5 w-3.5 text-brand-orange" />
                  {t(`prep.${key}.foot` as TranslationKey)}
                </p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.1}>
          <a
            href={whatsappLink(t("wa.consult"))}
            target="_blank"
            rel="noopener noreferrer"
            className="group mt-16 flex items-center gap-4 rounded-[1.5rem] bg-background p-4 pr-5 transition-colors hover:bg-card md:mt-20 md:p-5 md:pr-7"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-burrito-green text-white">
              <WhatsAppIcon className="h-5 w-5" />
            </span>
            <span className="flex-1 text-sm leading-snug text-foreground/85 md:text-[0.95rem]">{t("prep.tip")}</span>
            <span className="hidden items-center gap-1 text-sm font-semibold text-foreground sm:flex">
              {t("cta.whatsapp")}
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </span>
          </a>
        </Reveal>
      </div>
    </section>
  );
};

export default HowItWorks;
