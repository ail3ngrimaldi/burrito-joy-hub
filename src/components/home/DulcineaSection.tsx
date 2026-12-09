import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { Instagram } from "lucide-react";
import { useI18n } from "@/contexts/I18nContext";
import { siteConfig } from "@/config/site";
import SectionHeading from "./SectionHeading";
import { Reveal } from "./motion";
import dulcinea from "@/assets/brand/dulcinea-ilustrada.webp";

/**
 * Dulcinea, ilustrada como sticker: mientras la sección entra en pantalla
 * la perra "se acerca" (crece y sube) hasta quedar en su lugar.
 */
const DulcineaSection = () => {
  const { t } = useI18n();
  const reduce = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: stageRef, offset: ["start end", "center 55%"] });
  const p = useSpring(scrollYProgress, { stiffness: 60, damping: 22, mass: 0.8 });

  const scale = useTransform(p, [0, 1], reduce ? [1, 1] : [0.5, 1]);
  const y = useTransform(p, [0, 1], reduce ? ["0%", "0%"] : ["22%", "0%"]);
  const rotate = useTransform(p, [0, 1], reduce ? [-4, -4] : [-14, -4]);
  const opacity = useTransform(p, [0, 0.3], reduce ? [1, 1] : [0, 1]);
  const circleScale = useTransform(p, [0, 1], reduce ? [1, 1] : [0.55, 1]);

  return (
    <section id="dulcinea" className="overflow-hidden bg-brand-bordo py-24 text-brand-cream md:py-32">
      <div className="mx-auto grid max-w-[1400px] items-center gap-14 px-5 md:px-8 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-5">
          <SectionHeading tone="dark" eyebrow={t("dog.eyebrow")} line1={t("dog.title1")} line2={t("dog.title2")} />
          <Reveal delay={0.15}>
            <p className="mt-6 -rotate-2 font-hand text-3xl text-brand-mustard md:text-4xl">{t("dog.hand")}</p>
            <p className="mt-6 max-w-md text-[0.95rem] leading-relaxed text-brand-cream/80 md:text-base">{t("dog.text")}</p>
            <a
              href={siteConfig.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-9 inline-flex items-center gap-2.5 rounded-full bg-brand-cream px-6 py-3.5 text-sm font-semibold text-brand-bordo transition-colors hover:bg-brand-mustard hover:text-brand-cream"
            >
              <Instagram className="h-4 w-4" />
              {t("dog.igCta")}
            </a>
          </Reveal>
        </div>

        <div ref={stageRef} className="relative flex justify-center lg:col-span-7">
          <div aria-hidden className="absolute inset-0 flex items-center justify-center">
            <motion.div
              style={{ scale: circleScale }}
              className="aspect-square w-[92%] max-w-[600px] rounded-full bg-brand-orange sm:w-[78%] lg:w-[86%]"
            />
          </div>
          <motion.div style={{ scale, y, rotate, opacity }} className="relative w-[72%] max-w-[440px] origin-bottom sm:w-[56%] lg:w-[64%]">
            <img
              src={dulcinea}
              alt={t("dog.title2").replace(".", "")}
              loading="lazy"
              draggable={false}
              className="h-auto w-full select-none drop-shadow-[0_30px_40px_rgba(40,0,0,0.45)]"
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default DulcineaSection;
