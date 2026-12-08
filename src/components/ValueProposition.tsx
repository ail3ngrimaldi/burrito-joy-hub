import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useI18n } from "@/contexts/I18nContext";
import { Reveal, SplitTitle } from "./home/motion";

const ValueProposition = () => {
  const { t } = useI18n();

  const faqs = [
    { question: t("faq.q1"), answer: t("faq.a1") },
    { question: t("faq.q2"), answer: t("faq.a2") },
    { question: t("faq.q3"), answer: t("faq.a3") },
    { question: t("faq.q4"), answer: t("faq.a4") },
  ];

  return (
    <section id="propuesta" className="py-28 md:py-40 bg-background">
      <div className="container mx-auto px-6 md:px-8">
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="text-center mb-14">
            <Reveal>
              <p className="font-display text-xs uppercase tracking-[0.35em] text-primary mb-4">
                {t("faq.eyebrow")}
              </p>
            </Reveal>
            <SplitTitle
              text={t("faq.title")}
              className="font-serif uppercase text-5xl md:text-6xl leading-[0.95] text-foreground"
            />
          </div>

          {/* FAQ Accordion */}
          <Accordion type="single" collapsible className="w-full flex flex-col gap-3">
            {faqs.map((faq, index) => (
              <Reveal key={index} delay={index * 0.08} y={30}>
              <AccordionItem value={`item-${index}`} className="border-none rounded-3xl bg-card px-6 md:px-8 shadow-[0_15px_40px_-30px_hsl(var(--brand-brown)/0.6)] transition-colors data-[state=open]:bg-secondary">
                <AccordionTrigger className="text-left font-display text-base md:text-lg font-semibold hover:no-underline py-6">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground text-base leading-relaxed pb-6">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
              </Reveal>
            ))}
          </Accordion>

          {/* WhatsApp CTA */}
          <div className="mt-12 text-center">
            <p className="text-sm text-muted-foreground">
              {t("faq.moreQuestions")}{" "}
              <a
                href="https://wa.me/5491124003293"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary font-medium underline decoration-wavy underline-offset-4 hover:text-accent transition-colors"
              >
                {t("faq.writeWhatsapp")}
              </a>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ValueProposition;
