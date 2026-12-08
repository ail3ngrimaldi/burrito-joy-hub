import { motion, useTransform } from "framer-motion";
import { Quote } from "lucide-react";
import { useI18n } from "@/contexts/I18nContext";
import { Reveal, SplitTitle, useElementProgress } from "./home/motion";

const TestimonialsSection = () => {
  const { t } = useI18n();
  const { ref, progress } = useElementProgress();

  const testimonials = [
    { text: t("testimonials.t1"), author: "Alan", rotate: -3, speed: 60, color: "bg-brand-cream text-brand-bordo" },
    { text: t("testimonials.t2"), author: "Carlita", rotate: 2.5, speed: 140, color: "bg-brand-mustard text-brand-cream" },
    { text: t("testimonials.t3"), author: "Gastón", rotate: -1.5, speed: 90, color: "bg-brand-orange text-brand-cream" },
  ];
  const ys = [
    useTransform(progress, [0, 1], [testimonials[0].speed, -testimonials[0].speed]),
    useTransform(progress, [0, 1], [testimonials[1].speed, -testimonials[1].speed]),
    useTransform(progress, [0, 1], [testimonials[2].speed, -testimonials[2].speed]),
  ];
  const bigX = useTransform(progress, [0, 1], ["10%", "-30%"]);

  return (
    <section ref={ref} className="grain relative overflow-hidden bg-brand-bordo py-28 md:py-40">
      <motion.p
        aria-hidden
        style={{ x: bigX }}
        className="pointer-events-none absolute top-10 left-0 whitespace-nowrap font-serif uppercase text-[9rem] md:text-[16rem] leading-none text-brand-cream/[0.06] select-none"
      >
        {t("testimonials.title")} · {t("testimonials.title")}
      </motion.p>

      <div className="container relative mx-auto px-6 md:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16 md:mb-24">
            <Reveal>
              <p className="font-display text-xs uppercase tracking-[0.35em] text-brand-mustard mb-4">
                {t("testimonials.eyebrow")}
              </p>
            </Reveal>
            <SplitTitle
              text={t("testimonials.title")}
              className="font-serif uppercase text-5xl md:text-7xl leading-[0.95] text-brand-cream"
            />
          </div>

          <div className="grid md:grid-cols-3 gap-8 md:gap-10">
            {testimonials.map((tm, idx) => (
              <motion.div key={tm.author} style={{ y: ys[idx] }}>
                <Reveal delay={idx * 0.1}>
                  <motion.figure
                    whileHover={{ rotate: 0, scale: 1.03 }}
                    style={{ rotate: tm.rotate }}
                    className={`rounded-[2rem] p-8 md:p-10 shadow-2xl ${tm.color}`}
                  >
                    <Quote className="h-8 w-8 mb-6 opacity-60" />
                    <blockquote className="font-display text-lg md:text-xl leading-relaxed mb-8">"{tm.text}"</blockquote>
                    <figcaption className="font-hand text-3xl">— {tm.author.toLowerCase()}</figcaption>
                  </motion.figure>
                </Reveal>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
