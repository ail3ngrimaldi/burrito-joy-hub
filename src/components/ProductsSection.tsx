import { useState } from "react";
import { motion, useReducedMotion, useTransform } from "framer-motion";
import ProductCard from "./ProductCard";
import ProductModal from "./ProductModal";
import { products, type Product, type ProductSize } from "@/config/site";
import { useProductStock } from "@/hooks/useProductStock";
import { useI18n } from "@/contexts/I18nContext";
import { useMediaQuery } from "@/hooks/use-media-query";
import { productHasStock } from "@/lib/ordering";
import { LineReveal, Reveal, ScrollReveal, useElementProgress } from "./home/motion";

interface Choice {
  product: Product;
  size: ProductSize;
  quantity: number;
}

/**
 * La carta: título grande, de a dos cards con la columna derecha escalonada
 * (y con su propio parallax). Las cards aparecen a medida que se scrollea.
 */
const ProductsSection = () => {
  const { data: stockMap, isLoading } = useProductStock();
  const { t } = useI18n();
  const twoColumns = useMediaQuery("(min-width: 768px)");
  const reduce = useReducedMotion();
  const { ref, progress } = useElementProgress<HTMLElement>();
  const rightY = useTransform(progress, [0, 1], reduce || !twoColumns ? [0, 0] : [70, -70]);
  const [choice, setChoice] = useState<Choice | null>(null);
  const [open, setOpen] = useState(false);

  const card = (product: Product, idx: number) => {
    // Mientras carga el stock mostramos todo disponible para no "parpadear"
    const available = product.available && (isLoading || productHasStock(product.id, stockMap));
    return (
      <ScrollReveal key={product.id}>
        <ProductCard
          product={product}
          index={idx}
          available={available}
          stockMap={stockMap}
          isLoadingStock={isLoading}
          onChoose={(p, size, quantity) => {
            setChoice({ product: p, size, quantity });
            setOpen(true);
          }}
        />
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
            <h2 className="font-serif text-[4.6rem] uppercase leading-[0.85] text-foreground md:text-[8rem] lg:text-[9.5rem]">
              <LineReveal>{t("menu.title")}</LineReveal>
            </h2>
          </div>
          <Reveal delay={0.2} className="md:max-w-sm md:pb-3 md:text-right">
            <p className="font-hand text-3xl leading-tight text-brand-orange md:text-4xl">{t("menu.subtitle")}</p>
          </Reveal>
        </div>

        {twoColumns ? (
          // Dos columnas en el orden de la carta (01, 02, 03…, así se recorren bien con teclado):
          // las de la derecha arrancan más abajo y se mueven a otra velocidad
          <div className="grid grid-cols-2 items-start gap-x-8 gap-y-12 pb-24 lg:gap-x-12 lg:gap-y-14 lg:pb-32">
            {products.map((p, i) =>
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
          <div className="flex flex-col gap-12">{products.map((p, i) => card(p, i))}</div>
        )}
      </div>

      <ProductModal
        product={choice?.product ?? null}
        initialSize={choice?.size}
        initialQuantity={choice?.quantity}
        open={open}
        onOpenChange={setOpen}
      />
    </section>
  );
};

export default ProductsSection;
