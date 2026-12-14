import { useI18n } from "@/contexts/I18nContext";
import type { TranslationKey } from "@/i18n/translations";

const KEYS: TranslationKey[] = ["marquee.1", "marquee.2", "marquee.3", "marquee.4", "marquee.5", "marquee.6"];

/**
 * Cinta naranja con frases cortas: se desplaza lenta y constante
 * y se frena cuando pasás el mouse por arriba.
 */
const Marquee = () => {
  const { t } = useI18n();
  const items = KEYS.map((k) => t(k));

  // Dos copias idénticas: la animación mueve -50% y vuelve a empezar sin salto
  const group = (copy: number) => (
    <div className="flex shrink-0 items-center" aria-hidden={copy > 0}>
      {[...items, ...items].map((item, i) => (
        <span key={i} className="flex items-center">
          <span>{item}</span>
          <span aria-hidden className="mx-7 font-sans text-[0.45em] text-brand-mustard md:mx-12">
            ✦
          </span>
        </span>
      ))}
    </div>
  );

  return (
    // pb extra: la carta se apoya encima con sus esquinas redondeadas
    <section aria-label={items.join(" · ")} className="group bg-brand-orange pb-16 md:pb-20">
      <div className="overflow-hidden border-y border-brand-cream/25 py-5 md:py-7">
        <div className="flex w-max animate-[marquee-x_70s_linear_infinite] font-title text-2xl font-semibold uppercase leading-none text-brand-cream group-hover:[animation-play-state:paused] motion-reduce:animate-none md:text-4xl">
          {group(0)}
          {group(1)}
        </div>
      </div>
    </section>
  );
};

export default Marquee;
