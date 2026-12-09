import { motion, useReducedMotion, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";
import type { Product } from "@/config/site";
import { productSizes, customSizeWeights } from "@/config/site";
import { useI18n } from "@/contexts/I18nContext";
import { getProductI18n, getProductTag } from "@/i18n/products";
import { formatPrice, shortTag } from "@/lib/ordering";
import { useElementProgress } from "./home/motion";

interface ProductCardProps {
  product: Product;
  index: number;
  available: boolean;
  onWant: () => void;
}

/**
 * Card de la carta al estilo Sanoa: foto sobre fondo blanco de estudio,
 * nombre, precio, descripción, datos y botón "Lo quiero" (o "Sin stock").
 */
const ProductCard = ({ product, index, available, onWant }: ProductCardProps) => {
  const { t, lang } = useI18n();
  const reduceMotion = useReducedMotion();
  const { ref, progress } = useElementProgress();
  // El burrito flota apenas dentro del estudio mientras se scrollea
  const imgY = useTransform(progress, [0, 1], reduceMotion ? [0, 0] : [26, -26]);
  const imgRotate = useTransform(progress, [0, 1], reduceMotion ? [0, 0] : index % 2 ? [3, -3] : [-3, 3]);
  const shadowScale = useTransform(progress, [0, 0.5, 1], [0.92, 1, 0.92]);

  const { name, description } = getProductI18n(product.id, lang, product);
  const tagText = product.tag?.enabled ? getProductTag(product.id, lang, product.tag.text) : "";
  const weight = customSizeWeights[product.id]?.M ?? productSizes.M.weight;
  const nutrition = product.nutrition?.M;
  const number = String(index + 1).padStart(2, "0");

  return (
    <article className="group">
      <div ref={ref} className="studio-bg relative aspect-[4/3] overflow-hidden rounded-[1.75rem]">
        {available && (
          <span className="absolute left-4 top-4 z-10 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-xs font-medium text-foreground shadow-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-burrito-green" />
            {t("menu.available")}
          </span>
        )}
        {tagText && (
          <span
            className={`absolute right-4 top-4 z-10 max-w-[60%] truncate rounded-full px-3 py-1.5 text-xs font-semibold shadow-sm ${
              product.tag?.color ? `${product.tag.color} text-white` : "bg-brand-orange text-brand-cream"
            }`}
          >
            {shortTag(tagText)}
          </span>
        )}

        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div style={{ y: imgY, rotate: imgRotate }} className="relative w-[80%]">
            <motion.div
              aria-hidden
              style={{ scaleX: shadowScale }}
              className="studio-shadow absolute -bottom-[7%] left-[10%] h-[18%] w-[80%]"
            />
            <img
              src={product.image}
              alt={`Burrito ${name}`}
              loading="lazy"
              className="relative h-auto w-full transition-transform duration-700 ease-out group-hover:-rotate-2 group-hover:scale-[1.04]"
            />
          </motion.div>
        </div>

        <span className="absolute bottom-3 left-5 font-display text-4xl font-extrabold tracking-tight text-brand-orange md:bottom-4 md:left-6 md:text-5xl">
          {number}
        </span>
      </div>

      <div className="pt-6">
        <div className="flex items-start justify-between gap-4">
          <h3 className="font-display text-2xl font-extrabold uppercase leading-none tracking-tight text-foreground md:text-[1.75rem]">
            {name}
          </h3>
          <div className="text-right">
            <p className="font-display text-xl font-bold leading-none text-foreground md:text-2xl">{formatPrice(product.prices.M)}</p>
            {!product.singleSize && (
              <p className="mt-1.5 text-xs text-muted-foreground">
                XL {formatPrice(product.prices.L)}
              </p>
            )}
          </div>
        </div>
        <p className="mt-3 max-w-xl text-[0.95rem] leading-relaxed text-muted-foreground">{description}</p>

        <ul className="mt-4 flex flex-wrap gap-2">
          {nutrition && (
            <>
              <li className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-foreground/80">
                {t("menu.protein", { n: nutrition.protein })}
              </li>
              <li className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-foreground/80">
                {t("menu.kcal", { n: nutrition.kcal })}
              </li>
            </>
          )}
          <li className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-foreground/80">{weight}</li>
        </ul>

        <button
          onClick={onWant}
          disabled={!available}
          className="group/btn mt-5 flex w-full items-center justify-between border-t border-border pt-4 text-left disabled:cursor-not-allowed"
        >
          <span className={`text-sm font-semibold ${available ? "text-foreground" : "text-muted-foreground"}`}>
            {available ? t("menu.want") : t("menu.soldOut")}
          </span>
          {available && (
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-foreground/20 text-foreground transition-colors duration-300 group-hover/btn:border-brand-orange group-hover/btn:bg-brand-orange group-hover/btn:text-brand-cream">
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover/btn:-rotate-45" />
            </span>
          )}
        </button>
      </div>
    </article>
  );
};

export default ProductCard;
