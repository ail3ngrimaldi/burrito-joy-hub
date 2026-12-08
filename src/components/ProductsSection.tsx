import ProductCard from "./ProductCard";
import { products } from "@/config/site";
import { useProductStock, hasAnyStock } from "@/hooks/useProductStock";
import { useI18n } from "@/contexts/I18nContext";
import { motion, useTransform } from "framer-motion";
import { useIsMobile } from "@/hooks/use-mobile";
import { Reveal, SplitTitle, useElementProgress } from "./home/motion";

const ProductsSection = () => {
  const { data: stockMap, isLoading } = useProductStock();
  const { t } = useI18n();
  const isMobile = useIsMobile();
  const { ref, progress } = useElementProgress();
  // La columna derecha se mueve distinto que la izquierda (efecto escalonado)
  const offsetY = useTransform(progress, [0, 1], [120, -120]);

  return (
    <section ref={ref} id="productos" className="relative bg-secondary py-28 md:py-40 rounded-t-[3rem] md:rounded-t-[5rem] -mt-12">
      <div className="container mx-auto px-6 md:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-16 md:mb-24">
            <div>
              <Reveal>
                <p className="font-display text-xs uppercase tracking-[0.35em] text-primary mb-4">{t("menu.eyebrow")}</p>
              </Reveal>
              <SplitTitle
                text={t("menu.title")}
                className="font-serif uppercase text-7xl md:text-[9rem] leading-[0.85] text-foreground"
              />
            </div>
            <Reveal delay={0.2} className="md:max-w-xs md:text-right">
              <p className="font-hand text-3xl md:text-4xl text-brand-orange leading-tight">{t("menu.subtitle")}</p>
            </Reveal>
          </div>

          {/* Cards de a dos */}
          <div className="grid md:grid-cols-2 gap-x-8 gap-y-10 md:gap-y-16">
            {products.map((product, idx) => {
              const hasStock = product.variants
                ? product.variants.some((v) => hasAnyStock(stockMap, `${product.id}-${v.id}`))
                : hasAnyStock(stockMap, product.id);
              const isAvailable = product.available && (isLoading || hasStock);
              const isRight = idx % 2 === 1;

              return (
                <motion.div key={product.id} style={isRight && !isMobile ? { y: offsetY } : undefined} className={isRight ? "md:mt-24" : ""}>
                  <Reveal delay={isRight ? 0.12 : 0} y={70}>
                    <ProductCard
                      {...product}
                      index={idx}
                      available={isAvailable}
                      stockMap={stockMap}
                      isLoadingStock={isLoading}
                    />
                  </Reveal>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProductsSection;
