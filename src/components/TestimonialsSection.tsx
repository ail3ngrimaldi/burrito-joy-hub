import { motion, useReducedMotion, useTransform } from "framer-motion";
import { Quote } from "lucide-react";
import { useI18n } from "@/contexts/I18nContext";
import type { TranslationKey } from "@/i18n/translations";
import SectionHeading from "./home/SectionHeading";
import { Reveal, useElementProgress } from "./home/motion";

const TESTIMONIALS: { key: TranslationKey; author: string; rotate: number; speed: number; color: string }[] = [
  { key: "testimonials.t1", author: "Alan", rotate: -3, speed: 40, color: "bg-brand-cream text-brand-bordo" },
  { key: "testimonials.t2", author: "Carlita", rotate: 2.5, speed: 90, color: "bg-brand-mustard text-brand-cream" },
  { key: "testimonials.t3", author: "Gastón", rotate: -1.5, speed: 60, color: "bg-brand-orange text-brand-cream" },
];

/** Opiniones: fondo bordó, tarjetas de colores inclinadas que se mueven a distinta velocidad. */
const TestimonialsSection = () => {
  const { t } = useI18n();
  const reduce = useReducedMotion();
  const { ref, progress } = useElementProgress<HTMLElement>();
  const ys = [
    useTransform(progress, [0, 1], reduce ? [0, 0] : [TESTIMONIALS[0].speed, -TESTIMONIALS[0].speed]),
    useTransform(progress, [0, 1], reduce ? [0, 0] : [TESTIMONIALS[1].speed, -TESTIMONIALS[1].speed]),
    useTransform(progress, [0, 1], reduce ? [0, 0] : [TESTIMONIALS[2].speed, -TESTIMONIALS[2].speed]),
  ];
  // Título gigante de fondo que se desliza despacio
  const bigX = useTransform(progress, [0, 1], reduce ? ["0%", "0%"] : ["6%", "-22%"]);
  const bigTitle = `${t("testimonials.title1")} ${t("testimonials.title2")}`;

  return (
    <section ref={ref} id="opiniones" className="grain relative overflow-hidden bg-brand-bordo py-28 md:py-36">
      <motion.p
        aria-hidden
        style={{ x: bigX }}
        className="pointer-events-none absolute left-0 top-8 select-none whitespace-nowrap font-title text-[7rem] font-semibold uppercase leading-none text-brand-cream/[0.05] md:text-[12rem]"
      >
        {bigTitle} · {bigTitle}
      </motion.p>

      <div className="relative mx-auto max-w-[1400px] px-5 md:px-8">
        <SectionHeading
          tone="dark"
          align="center"
          eyebrow={t("testimonials.eyebrow")}
          line1={t("testimonials.title1")}
          line2={t("testimonials.title2")}
        />

        <div className="mx-auto mt-16 grid max-w-6xl gap-8 md:mt-24 md:grid-cols-3 md:gap-10">
          {TESTIMONIALS.map((item, i) => (
            <motion.div key={item.author} style={{ y: ys[i] }}>
              <Reveal delay={i * 0.1}>
                <motion.figure
                  whileHover={{ rotate: 0, scale: 1.03 }}
                  style={{ rotate: item.rotate }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className={`rounded-[2rem] p-8 shadow-2xl md:p-10 ${item.color}`}
                >
                  <Quote className="mb-6 h-8 w-8 opacity-60" />
                  <blockquote className="mb-8 font-display text-lg leading-relaxed md:text-xl">“{t(item.key)}”</blockquote>
                  <figcaption className="font-hand text-3xl">— {item.author.toLowerCase()}</figcaption>
                </motion.figure>
              </Reveal>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
