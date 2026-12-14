import { ArrowUpRight } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useI18n } from "@/contexts/I18nContext";
import type { TranslationKey } from "@/i18n/translations";
import { WhatsAppIcon, whatsappLink } from "./FloatingWhatsApp";
import SectionHeading from "./home/SectionHeading";
import { Reveal } from "./home/motion";
import doodleBurrito from "@/assets/brand/doodle-burrito.svg";

const FAQS: [TranslationKey, TranslationKey][] = [
  ["faq.q1", "faq.a1"],
  ["faq.q2", "faq.a2"],
  ["faq.q3", "faq.a3"],
  ["faq.q4", "faq.a4"],
];

/** Preguntas frecuentes + card para comercios (mayoristas). */
const ValueProposition = () => {
  const { t } = useI18n();

  return (
    <section id="faq" className="bg-background py-24 md:py-32">
      <div className="mx-auto max-w-[1400px] px-5 md:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-36">
              <SectionHeading size="lg" eyebrow={t("faq.eyebrow")} line1={t("faq.title1")} line2={t("faq.title2")} />
              <Reveal delay={0.15}>
                <p className="mt-6 max-w-sm text-[0.95rem] leading-relaxed text-muted-foreground">{t("faq.aside")}</p>
                <a
                  href={whatsappLink(t("wa.consult"))}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-7 inline-flex items-center gap-2.5 rounded-full bg-burrito-green px-6 py-3.5 font-display text-xs font-semibold uppercase tracking-[0.16em] text-white transition-transform duration-300 hover:-translate-y-0.5"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  {t("faq.writeWhatsapp")}
                </a>
              </Reveal>
            </div>
          </div>

          <div className="lg:col-span-7">
            <Accordion type="single" collapsible defaultValue="item-0" className="flex flex-col gap-3">
              {FAQS.map(([q, a], i) => (
                <Reveal key={q} delay={i * 0.06} y={16}>
                  <AccordionItem
                    value={`item-${i}`}
                    className="rounded-2xl border-none bg-card px-6 transition-colors duration-300 data-[state=open]:bg-secondary md:px-7"
                  >
                    <AccordionTrigger className="py-5 text-left font-display text-base font-semibold text-foreground hover:no-underline md:py-6 md:text-lg">
                      {t(q)}
                    </AccordionTrigger>
                    <AccordionContent className="pb-6 text-[0.95rem] leading-relaxed text-muted-foreground">{t(a)}</AccordionContent>
                  </AccordionItem>
                </Reveal>
              ))}
            </Accordion>
          </div>
        </div>

        {/* Mayoristas */}
        <Reveal>
          <div className="relative mt-20 overflow-hidden rounded-[1.75rem] bg-brand-brown p-8 text-brand-cream md:mt-28 md:p-12">
            <img
              src={doodleBurrito}
              alt=""
              aria-hidden
              className="pointer-events-none absolute -bottom-6 -right-4 w-28 rotate-12 opacity-90 lg:bottom-auto lg:right-[30%] lg:top-1/2 lg:w-32 lg:-translate-y-1/2"
            />
            <div className="relative flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
              <div className="max-w-xl">
                <h3 className="font-title text-3xl font-semibold uppercase leading-[0.95] md:text-5xl">
                  {t("wholesale.title")}
                </h3>
                <p className="mt-4 max-w-md text-[0.95rem] leading-relaxed text-brand-cream/80">{t("wholesale.text")}</p>
              </div>
              <a
                href={whatsappLink(t("wholesale.wa"))}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-brand-cream px-7 py-4 font-display text-xs font-semibold uppercase tracking-[0.16em] text-brand-brown transition-colors hover:bg-brand-mustard hover:text-brand-cream md:self-center"
              >
                {t("wholesale.cta")}
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};

export default ValueProposition;
