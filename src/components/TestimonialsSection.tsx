import { Star } from "lucide-react";
import { useI18n } from "@/contexts/I18nContext";
import type { TranslationKey } from "@/i18n/translations";
import SectionHeading from "./home/SectionHeading";
import { Reveal } from "./home/motion";

const TESTIMONIALS: { key: TranslationKey; author: string }[] = [
  { key: "testimonials.t1", author: "Alan" },
  { key: "testimonials.t2", author: "Carlita" },
  { key: "testimonials.t3", author: "Gastón" },
];

/** Opiniones reales de clientes, en tres cards tranquilas. */
const TestimonialsSection = () => {
  const { t } = useI18n();

  return (
    <section id="opiniones" className="bg-background py-24 md:py-32">
      <div className="mx-auto max-w-[1400px] px-5 md:px-8">
        <SectionHeading eyebrow={t("testimonials.eyebrow")} line1={t("testimonials.title1")} line2={t("testimonials.title2")} />

        <div className="mt-14 grid gap-4 md:mt-20 md:grid-cols-3 md:gap-5">
          {TESTIMONIALS.map((item, i) => {
            const featured = i === 1;
            return (
              <Reveal key={item.author} delay={i * 0.1} className={featured ? "md:mt-12" : ""}>
                <figure
                  className={`flex h-full min-h-[280px] flex-col justify-between rounded-[1.75rem] p-7 md:min-h-[320px] md:p-9 ${
                    featured ? "bg-brand-orange text-brand-cream" : "border border-border bg-card text-foreground"
                  }`}
                >
                  <div>
                    <div className={`flex gap-1 ${featured ? "text-brand-cream" : "text-brand-mustard"}`} aria-label="5/5">
                      {Array.from({ length: 5 }, (_, s) => (
                        <Star key={s} className="h-4 w-4 fill-current" strokeWidth={0} />
                      ))}
                    </div>
                    <blockquote className="mt-6 font-display text-xl font-semibold leading-snug tracking-tight md:text-[1.4rem]">
                      “{t(item.key)}”
                    </blockquote>
                  </div>
                  <figcaption className="mt-10 flex items-center gap-3">
                    <span
                      className={`flex h-10 w-10 items-center justify-center rounded-full font-display text-sm font-extrabold ${
                        featured ? "bg-brand-cream text-brand-orange" : "bg-brand-orange text-brand-cream"
                      }`}
                    >
                      {item.author[0]}
                    </span>
                    <span className="text-sm font-semibold">{item.author}</span>
                  </figcaption>
                </figure>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
