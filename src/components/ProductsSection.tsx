import { useState } from "react";
import ProductCard from "./ProductCard";
import ProductModal from "./ProductModal";
import { products, type Product } from "@/config/site";
import { useProductStock } from "@/hooks/useProductStock";
import { useI18n } from "@/contexts/I18nContext";
import { productHasStock } from "@/lib/ordering";
import SectionHeading from "./home/SectionHeading";
import { Reveal } from "./home/motion";

/** 01 / La carta: los seis gustos, de a dos, con fondo blanco de estudio. */
const ProductsSection = () => {
  const { data: stockMap, isLoading } = useProductStock();
  const { t } = useI18n();
  const [selected, setSelected] = useState<Product | null>(null);
  const [open, setOpen] = useState(false);

  return (
    <section id="productos" className="bg-background py-24 md:py-32">
      <div className="mx-auto max-w-[1400px] px-5 md:px-8">
        <SectionHeading
          eyebrow={t("menu.eyebrow")}
          line1={t("menu.title1")}
          line2={t("menu.title2")}
          aside={<p className="text-[0.95rem] leading-relaxed">{t("menu.aside")}</p>}
        />

        <div className="mt-14 grid gap-x-8 gap-y-16 md:mt-20 md:grid-cols-2 md:gap-y-20">
          {products.map((product, idx) => {
            // Mientras carga el stock mostramos todo disponible para no "parpadear"
            const available = product.available && (isLoading || productHasStock(product.id, stockMap));
            return (
              <Reveal key={product.id} delay={(idx % 2) * 0.12}>
                <ProductCard
                  product={product}
                  index={idx}
                  available={available}
                  onWant={() => {
                    setSelected(product);
                    setOpen(true);
                  }}
                />
              </Reveal>
            );
          })}
        </div>
      </div>

      <ProductModal product={selected} open={open} onOpenChange={setOpen} />
    </section>
  );
};

export default ProductsSection;
