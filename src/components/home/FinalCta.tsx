import { motion, useReducedMotion, useTransform } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/contexts/I18nContext";
import { scrollToId } from "@/lib/scroll";
import { whatsappLink } from "@/components/FloatingWhatsApp";
import { LineReveal, Reveal, useElementProgress } from "./motion";
import polloEspinaca from "@/assets/burritos/pollo-espinaca.webp";
import veggie from "@/assets/burritos/veggie.webp";
import logoCream from "@/assets/brand/logo-cream.png";

const FinalCta = () => {
  const { t } = useI18n();
  const reduce = useReducedMotion();
  const { ref, progress } = useElementProgress<HTMLElement>();
  const leftX = useTransform(progress, [0.1, 0.6], reduce ? ["0%", "0%"] : ["-60%", "0%"]);
  const leftR = useTransform(progress, [0.1, 0.6], reduce ? [-12, -12] : [-40, -12]);
  const rightX = useTransform(progress, [0.1, 0.6], reduce ? ["0%", "0%"] : ["60%", "0%"]);
  const rightR = useTransform(progress, [0.1, 0.6], reduce ? [14, 14] : [40, 14]);
  const logoRotate = useTransform(progress, [0, 1], reduce ? [0, 0] : [-12, 12]);

  return (
    <section ref={ref} className="grain relative overflow-hidden bg-brand-orange py-28 text-center md:py-40">
      <motion.img
        src={polloEspinaca}
        alt=""
        aria-hidden
        style={{ x: leftX, rotate: leftR }}
        className="pointer-events-none absolute -left-16 bottom-6 w-44 drop-shadow-2xl md:left-[2%] md:top-1/2 md:w-80"
      />
      <motion.img
        src={veggie}
        alt=""
        aria-hidden
        style={{ x: rightX, rotate: rightR }}
        className="pointer-events-none absolute -right-16 top-6 w-44 drop-shadow-2xl md:-right-6 md:top-[8%] md:w-72"
      />
      <div className="container relative mx-auto px-6 md:px-8">
        <motion.img
          src={logoCream}
          alt="Los Burritos de Dulcinea"
          style={{ rotate: logoRotate }}
          className="mx-auto mb-10 w-52 md:w-72"
        />
        <h2 className="mx-auto mb-8 max-w-4xl font-title text-[2.6rem] font-semibold uppercase leading-[0.92] tracking-[-0.01em] text-brand-cream md:text-7xl">
          <LineReveal>{t("cta.title")}</LineReveal>
        </h2>
        <Reveal delay={0.2}>
          <p className="mx-auto mb-10 max-w-xl text-lg text-brand-cream/85 md:text-xl">{t("cta.text")}</p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Button variant="cream" size="xl" onClick={() => scrollToId("productos")}>
              {t("cta.button")}
            </Button>
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="font-hand text-3xl text-brand-cream underline decoration-wavy underline-offset-8 transition-colors hover:text-brand-bordo"
            >
              {t("cta.whatsapp")}
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
};

export default FinalCta;
