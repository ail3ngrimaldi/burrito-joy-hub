import { useI18n } from "@/contexts/I18nContext";
import type { TranslationKey } from "@/i18n/translations";

const KEYS: TranslationKey[] = ["marquee.1", "marquee.2", "marquee.3", "marquee.4", "marquee.5", "marquee.6"];

/** Cinta naranja con frases cortas: se desplaza lento y constante, sin reaccionar al scroll. */
const Marquee = () => {
  const { t } = useI18n();
  const items = KEYS.map((k) => t(k));

  // Dos copias idénticas: la animación mueve -50% y vuelve a empezar sin salto
  const group = (copy: number) => (
    <div className="flex shrink-0 items-center" aria-hidden={copy > 0}>
      {[...items, ...items].map((item, i) => (
        <span key={i} className="flex items-center">
          <span>{item}</span>
          <span aria-hidden className="mx-6 text-[0.6em] text-brand-cream/55 md:mx-10">
            ✦
          </span>
        </span>
      ))}
    </div>
  );

  return (
    <section aria-label={items.join(" · ")} className="overflow-hidden bg-brand-orange py-5 md:py-7">
      <div className="flex w-max animate-[marquee-x_70s_linear_infinite] font-display text-xl font-extrabold uppercase tracking-tight text-brand-cream motion-reduce:animate-none md:text-3xl">
        {group(0)}
        {group(1)}
      </div>
    </section>
  );
};

export default Marquee;
