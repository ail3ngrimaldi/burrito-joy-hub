import { useMemo } from "react";
import { motion, useReducedMotion, useTransform } from "framer-motion";
import ProductCard from "./ProductCard";
import { products, type Product } from "@/config/site";
import { useProductStock } from "@/hooks/useProductStock";
import { useI18n } from "@/contexts/I18nContext";
import { useMediaQuery } from "@/hooks/use-media-query";
import { productHasStock, withStockFirst } from "@/lib/ordering";
import { LineReveal, Reveal, ScrollReveal, useElementProgress } from "./home/motion";

/**
 * La carta: título grande, de a dos cards con la columna derecha escalonada
 * (y con su propio parallax). Las cards aparecen a medida que se scrollea.
 * Los gustos con stock van siempre arriba.
 */
const ProductsSection = () => {
  const { data: stockMap, isLoading } = useProductStock();
  const { t } = useI18n();
  const twoColumns = useMediaQuery("(min-width: 768px)");
  const reduce = useReducedMotion();
  const { ref, progress } = useElementProgress<HTMLElement>();
  const rightY = useTransform(progress, [0, 1], reduce || !twoColumns ? [0, 0] : [70, -70]);
  // Mientras carga el stock, el orden de la carta; después, los que tienen stock primero
  const ordered = useMemo(() => (isLoading ? products : withStockFirst(products, stockMap)), [isLoading, stockMap]);

  const card = (product: Product, idx: number) => {
    // Mientras carga el stock mostramos todo disponible para no "parpadear"
    const available = product.available && (isLoading || productHasStock(product, stockMap));
    return (
      <ScrollReveal key={product.id}>
        <ProductCard product={product} index={idx} available={available} stockMap={stockMap} isLoadingStock={isLoading} />
      </ScrollReveal>
    );
  };

  return (
    <section
      ref={ref}
      id="productos"
      className="relative z-10 -mt-12 rounded-t-[3rem] bg-secondary pb-24 pt-20 md:-mt-14 md:rounded-t-[5rem] md:pb-36 md:pt-28"
    >
      <div className="mx-auto max-w-[1400px] px-5 md:px-8">
        <div className="mb-12 flex flex-col gap-5 md:mb-16 md:flex-row md:items-end md:justify-between md:gap-10">
          <div>
            <Reveal y={12}>
              <p className="eyebrow mb-4 text-brand-orange">{t("menu.eyebrow")}</p>
            </Reveal>
            <h2 className="font-title text-[4.2rem] font-semibold uppercase leading-[0.85] tracking-[-0.01em] text-foreground md:text-[7rem] lg:text-[8.5rem]">
              <LineReveal>{t("menu.title")}</LineReveal>
            </h2>
          </div>
          <Reveal delay={0.2} className="md:max-w-sm md:pb-3 md:text-right">
            <p className="text-balance font-hand text-3xl leading-tight text-brand-orange md:text-4xl">{t("menu.subtitle")}</p>
          </Reveal>
        </div>

        {twoColumns ? (
          // Dos columnas en orden (01, 02, 03…, así se recorren bien con teclado):
          // las de la derecha arrancan más abajo y se mueven a otra velocidad
          <div className="grid grid-cols-2 items-start gap-x-8 gap-y-12 pb-24 lg:gap-x-12 lg:gap-y-14 lg:pb-32">
            {ordered.map((p, i) =>
              i % 2 === 0 ? (
                card(p, i)
              ) : (
                <div key={p.id} className="translate-y-24 lg:translate-y-32">
                  <motion.div style={{ y: rightY }}>{card(p, i)}</motion.div>
                </div>
              )
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-12">{ordered.map((p, i) => card(p, i))}</div>
        )}
      </div>
    </section>
  );
};

export default ProductsSection;
