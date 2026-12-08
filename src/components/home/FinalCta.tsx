import { motion, useTransform } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/contexts/I18nContext";
import { scrollToId } from "@/lib/scroll";
import { siteConfig } from "@/config/site";
import { SplitTitle, Reveal, useElementProgress } from "./motion";
import polloEspinaca from "@/assets/burritos/pollo-espinaca.webp";
import veggie from "@/assets/burritos/veggie.webp";
import logoCream from "@/assets/brand/logo-cream.png";

const FinalCta = () => {
  const { t } = useI18n();
  const { ref, progress } = useElementProgress();
  const leftX = useTransform(progress, [0.1, 0.6], ["-60%", "0%"]);
  const leftR = useTransform(progress, [0.1, 0.6], [-40, -12]);
  const rightX = useTransform(progress, [0.1, 0.6], ["60%", "0%"]);
  const rightR = useTransform(progress, [0.1, 0.6], [40, 14]);
  const logoRotate = useTransform(progress, [0, 1], [-20, 20]);

  return (
    <section ref={ref} className="grain relative overflow-hidden bg-brand-orange py-28 md:py-40 text-center">
      <motion.img
        src={polloEspinaca}
        alt=""
        aria-hidden
        style={{ x: leftX, rotate: leftR }}
        className="pointer-events-none absolute -left-16 md:left-[2%] bottom-6 md:top-1/2 md:-translate-y-1/2 w-44 md:w-80 drop-shadow-2xl"
      />
      <motion.img
        src={veggie}
        alt=""
        aria-hidden
        style={{ x: rightX, rotate: rightR }}
        className="pointer-events-none absolute -right-16 md:-right-6 top-6 md:top-[8%] w-44 md:w-72 drop-shadow-2xl"
      />
      <div className="container relative mx-auto px-6 md:px-8">
        <motion.img src={logoCream} alt="" aria-hidden style={{ rotate: logoRotate }} className="mx-auto mb-10 w-36 md:w-44" />
        <SplitTitle
          text={t("cta.title")}
          className="font-serif uppercase text-5xl md:text-8xl leading-[0.92] text-brand-cream max-w-4xl mx-auto mb-8"
        />
        <Reveal delay={0.2}>
          <p className="text-lg md:text-xl text-brand-cream/85 max-w-xl mx-auto mb-10">{t("cta.text")}</p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Button variant="cream" size="xl" onClick={() => scrollToId("productos")}>
              {t("cta.button")}
            </Button>
            <a
              href={`https://wa.me/${siteConfig.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-hand text-3xl text-brand-cream underline decoration-wavy underline-offset-8 hover:text-brand-bordo transition-colors"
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
