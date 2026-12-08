import { motion, useTransform } from "framer-motion";
import { Flame, Leaf, Snowflake } from "lucide-react";
import { useI18n } from "@/contexts/I18nContext";
import { HandUnderline, Reveal, SplitTitle, useElementProgress } from "./motion";
import polloPalta from "@/assets/burritos/pollo-palta.webp";
import bolognesa from "@/assets/burritos/bolognesa.webp";

const WhySection = () => {
  const { t } = useI18n();
  const { ref, progress } = useElementProgress();

  const leftY = useTransform(progress, [0, 1], [180, -220]);
  const leftR = useTransform(progress, [0, 1], [-30, 10]);
  const rightY = useTransform(progress, [0, 1], [260, -160]);
  const rightR = useTransform(progress, [0, 1], [25, -15]);
  const colY = [
    useTransform(progress, [0, 1], [60, -40]),
    useTransform(progress, [0, 1], [120, -80]),
    useTransform(progress, [0, 1], [40, -20]),
  ];

  const items = [
    { n: "01", icon: Snowflake, title: t("why.1.title"), text: t("why.1.text"), color: "bg-brand-orange" },
    { n: "02", icon: Leaf, title: t("why.2.title"), text: t("why.2.text"), color: "bg-brand-mustard" },
    { n: "03", icon: Flame, title: t("why.3.title"), text: t("why.3.text"), color: "bg-brand-bordo" },
  ];

  return (
    <section ref={ref} className="relative overflow-hidden bg-background pt-36 pb-32 md:pt-48 md:pb-44">
      {/* Burritos flotantes con parallax */}
      <motion.img
        src={polloPalta}
        alt=""
        aria-hidden
        style={{ y: leftY, rotate: leftR }}
        className="pointer-events-none absolute -left-24 md:-left-20 top-10 w-56 md:w-80 opacity-90"
      />
      <motion.img
        src={bolognesa}
        alt=""
        aria-hidden
        style={{ y: rightY, rotate: rightR }}
        className="pointer-events-none absolute -right-24 md:-right-16 bottom-10 w-52 md:w-72 opacity-90"
      />

      <div className="container relative mx-auto px-6 md:px-8">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16 md:mb-24">
            <Reveal>
              <p className="font-display text-xs uppercase tracking-[0.35em] text-primary mb-5">{t("why.eyebrow")}</p>
            </Reveal>
            <SplitTitle
              text={t("why.title")}
              className="font-serif uppercase text-5xl md:text-7xl leading-[0.95] text-foreground max-w-4xl mx-auto"
            />
            <Reveal delay={0.3} className="relative inline-block mt-6">
              <span className="font-hand text-2xl md:text-3xl text-brand-orange">{t("why.note")}</span>
              <HandUnderline className="absolute -bottom-2 left-0 h-3 w-full text-brand-mustard" />
            </Reveal>
          </div>

          <div className="grid md:grid-cols-3 gap-6 md:gap-8">
            {items.map((it, i) => (
              <motion.div key={it.n} style={{ y: colY[i] }}>
                <Reveal delay={i * 0.12}>
                  <div className="group relative h-full rounded-[2rem] bg-card p-8 md:p-10 shadow-[0_20px_60px_-30px_hsl(var(--brand-brown)/0.5)] border border-border/60 transition-transform duration-500 hover:-translate-y-2 hover:rotate-[-1deg]">
                    <div className="flex items-center justify-between mb-10">
                      <span className="font-serif text-6xl text-primary/25">{it.n}</span>
                      <span
                        className={`flex h-14 w-14 items-center justify-center rounded-full ${it.color} text-brand-cream transition-transform duration-500 group-hover:rotate-[20deg] group-hover:scale-110`}
                      >
                        <it.icon className="h-6 w-6" />
                      </span>
                    </div>
                    <h3 className="font-display text-2xl md:text-3xl font-bold uppercase tracking-tight text-foreground mb-3">
                      {it.title}
                    </h3>
                    <p className="text-muted-foreground leading-relaxed">{it.text}</p>
                  </div>
                </Reveal>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default WhySection;
