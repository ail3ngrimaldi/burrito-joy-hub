import { useLayoutEffect, useRef, useState } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { MessageCircle, Snowflake, Truck, UtensilsCrossed } from "lucide-react";
import { useI18n } from "@/contexts/I18nContext";
import { useIsMobile } from "@/hooks/use-mobile";
import { Reveal, SplitTitle } from "./motion";
import carneDesmechada from "@/assets/burritos/carne-desmechada.webp";

const colors = ["bg-brand-cream text-brand-bordo", "bg-brand-mustard text-brand-cream", "bg-brand-orange text-brand-cream", "bg-brand-blue text-brand-cream"];

/** "Cómo funciona": en desktop la sección queda fija y los pasos se deslizan en horizontal. */
const HowItWorks = () => {
  const { t } = useI18n();
  const isMobile = useIsMobile();
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState(0);

  useLayoutEffect(() => {
    const measure = () => {
      if (!trackRef.current) return;
      setDistance(Math.max(0, trackRef.current.scrollWidth - window.innerWidth));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [isMobile]);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });
  const x = useTransform(p, [0, 1], [0, -distance]);
  const burritoRotate = useTransform(p, [0, 1], [0, 300]);
  const progressBar = useTransform(p, [0, 1], [0, 1]);

  const steps = [
    { icon: UtensilsCrossed, title: t("how.1.title"), text: t("how.1.text") },
    { icon: MessageCircle, title: t("how.2.title"), text: t("how.2.text") },
    { icon: Truck, title: t("how.3.title"), text: t("how.3.text") },
    { icon: Snowflake, title: t("how.4.title"), text: t("how.4.text") },
  ];

  const StepCard = ({ s, i }: { s: (typeof steps)[number]; i: number }) => (
    <div
      className={`group relative flex h-[22rem] md:h-[28rem] w-full md:w-[26rem] shrink-0 flex-col justify-between rounded-[2rem] p-8 md:p-10 ${colors[i]} transition-transform duration-500 hover:-rotate-1 hover:-translate-y-2`}
    >
      <div className="flex items-start justify-between">
        <span className="font-serif text-8xl md:text-9xl leading-none opacity-40">{i + 1}</span>
        <s.icon className="h-8 w-8 transition-transform duration-500 group-hover:scale-125 group-hover:rotate-12" />
      </div>
      <div>
        <h3 className="font-display text-3xl md:text-4xl font-bold uppercase mb-3">{s.title}</h3>
        <p className="text-base md:text-lg leading-relaxed opacity-90">{s.text}</p>
      </div>
    </div>
  );

  if (isMobile) {
    return (
      <section id="como-funciona" className="relative bg-brand-brown text-brand-cream py-24 overflow-hidden">
        <div className="px-6">
          <Reveal>
            <p className="font-display text-xs uppercase tracking-[0.35em] text-brand-mustard mb-4">{t("how.eyebrow")}</p>
          </Reveal>
          <SplitTitle text={t("how.title")} className="font-serif uppercase text-6xl leading-[0.9] mb-12" />
          <div className="flex flex-col gap-6">
            {steps.map((s, i) => (
              <Reveal key={i} delay={0.05 * i}>
                <StepCard s={s} i={i} />
              </Reveal>
            ))}
          </div>
          <p className="font-hand text-4xl text-brand-mustard text-center mt-10">{t("how.note")}</p>
        </div>
      </section>
    );
  }

  return (
    <section ref={sectionRef} id="como-funciona" className="relative h-[320vh] bg-brand-brown text-brand-cream">
      <div className="grain sticky top-0 h-screen overflow-hidden flex flex-col justify-center">
        <motion.div ref={trackRef} style={{ x }} className="flex items-center gap-10 pl-[8vw] pr-[8vw] will-change-transform">
          <div className="w-[34rem] shrink-0 pr-8">
            <p className="font-display text-xs uppercase tracking-[0.35em] text-brand-mustard mb-6">{t("how.eyebrow")}</p>
            <SplitTitle text={t("how.title")} className="font-serif uppercase text-8xl lg:text-9xl leading-[0.85] mb-8" />
            <motion.img
              src={carneDesmechada}
              alt=""
              aria-hidden
              style={{ rotate: burritoRotate }}
              className="w-64 drop-shadow-[0_30px_30px_rgba(0,0,0,0.4)]"
            />
          </div>
          {steps.map((s, i) => (
            <StepCard key={i} s={s} i={i} />
          ))}
          <div className="w-[22rem] shrink-0 flex items-center justify-center">
            <p className="font-hand text-7xl text-brand-mustard -rotate-6">{t("how.note")}</p>
          </div>
        </motion.div>

        {/* Barra de progreso */}
        <div className="absolute bottom-12 left-[8vw] right-[8vw] h-px bg-brand-cream/20">
          <motion.div style={{ scaleX: progressBar }} className="h-full origin-left bg-brand-mustard" />
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
