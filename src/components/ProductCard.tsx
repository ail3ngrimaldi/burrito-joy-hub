import { useEffect, useState } from "react";
import { motion, useReducedMotion, useTransform } from "framer-motion";
import { ArrowRight, Check, Minus, Plus } from "lucide-react";
import { toast } from "sonner";
import { SALE_SIZE, type Product } from "@/config/site";
import { useCart } from "@/contexts/CartContext";
import { useI18n } from "@/contexts/I18nContext";
import type { ProductStockMap } from "@/hooks/useProductStock";
import { getProductI18n, getProductTag } from "@/i18n/products";
import { formatPrice, getProductStock, saleVariant, shortTag, weightFor } from "@/lib/ordering";
import { useElementProgress } from "./home/motion";

interface ProductCardProps {
  product: Product;
  index: number;
  available: boolean;
  stockMap?: ProductStockMap;
  isLoadingStock: boolean;
}

/**
 * Card de la carta: foto original (sin retocar), número, nombre, precio, descripción,
 * cantidad y un botón "Lo quiero" bien visible. Se vende un solo tamaño.
 * Sin stock no cambia la foto: solo el botón pasa a "Sin stock".
 */
const ProductCard = ({ product, index, available, stockMap, isLoadingStock }: ProductCardProps) => {
  const { t, lang } = useI18n();
  const { addItem, openCart } = useCart();
  const reduceMotion = useReducedMotion();
  const { ref, progress } = useElementProgress();
  // La foto se desliza apenas dentro de su marco mientras se scrollea
  const photoY = useTransform(progress, [0, 1], reduceMotion ? ["0%", "0%"] : ["-5%", "5%"]);

  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const { name, description } = getProductI18n(product.id, lang, product);
  const tagText = product.tag?.enabled ? getProductTag(product.id, lang, product.tag.text) : "";
  const number = String(index + 1).padStart(2, "0");
  const weight = weightFor(product);
  // Mientras carga el stock dejamos sumar igual: el carrito y el pedido vuelven a controlar
  const stock = isLoadingStock ? 99 : getProductStock(product, stockMap);
  const canBuy = available && stock > 0;

  useEffect(() => {
    if (stock > 0 && quantity > stock) setQuantity(stock);
  }, [stock, quantity]);

  const handleWant = () => {
    if (!canBuy) return;
    addItem(
      {
        productId: product.id,
        productName: name,
        size: SALE_SIZE,
        weight,
        price: product.price,
        // Pollo palta va siempre con queso fresco: el stock se descuenta de esa variante
        variant: saleVariant(product)?.id,
      },
      quantity
    );
    toast.success(
      t("products.addedToCart", {
        n: quantity,
        name,
        plural: quantity > 1 ? "s" : "",
      }),
      { duration: 3500, action: { label: t("nav.cart"), onClick: openCart } }
    );
    setAdded(true);
    window.setTimeout(() => {
      setAdded(false);
      setQuantity(1);
    }, 1400);
  };

  return (
    <article className="group">
      {/* Foto */}
      <div ref={ref} className="relative aspect-[5/4] overflow-hidden rounded-[1.75rem] bg-[#ececea]">
        <div className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-[1.03]">
          <motion.img
            src={product.photo ?? product.image}
            alt={`Burrito ${name}`}
            loading="lazy"
            draggable={false}
            style={{ y: photoY }}
            className="absolute inset-x-0 -top-[6%] h-[112%] w-full select-none object-cover"
          />
        </div>

        {available && (
          <span className="absolute left-4 top-4 z-10 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 font-display text-[10px] font-medium uppercase tracking-[0.18em] text-foreground shadow-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-burrito-green" />
            {t("menu.available")}
          </span>
        )}
        {tagText && (
          <span
            className={`absolute right-4 top-4 z-10 max-w-[58%] truncate rounded-full px-3 py-1.5 text-xs font-semibold shadow-sm ${
              product.tag?.color ? `${product.tag.color} text-white` : "bg-brand-orange text-brand-cream"
            }`}
          >
            {shortTag(tagText)}
          </span>
        )}

        <span className="absolute bottom-3 left-5 font-title text-4xl font-semibold leading-none text-brand-orange md:bottom-4 md:left-6 md:text-5xl">
          {number}
        </span>
      </div>

      {/* Texto */}
      <div className="pt-6">
        <div className="flex items-start justify-between gap-4">
          <h3 className="font-title text-2xl font-semibold uppercase leading-none text-foreground md:text-[1.75rem]">
            {name}
          </h3>
          <p className="shrink-0 font-title text-xl font-semibold leading-none text-brand-orange md:text-2xl">
            {formatPrice(product.price)}
          </p>
        </div>
        <p className="mt-3 max-w-xl text-[0.95rem] leading-relaxed text-muted-foreground">{description}</p>

        <ul className="mt-4 flex flex-wrap gap-2">
          {product.nutrition && (
            <>
              <li className="rounded-full bg-background/70 px-3 py-1 text-xs font-medium text-foreground/80">
                {t("menu.protein", { n: product.nutrition.protein })}
              </li>
              <li className="rounded-full bg-background/70 px-3 py-1 text-xs font-medium text-foreground/80">
                {t("menu.kcal", { n: product.nutrition.kcal })}
              </li>
            </>
          )}
          <li className="rounded-full bg-background/70 px-3 py-1 text-xs font-medium text-foreground/80">{weight}</li>
        </ul>

        {/* Cantidad + Lo quiero */}
        <div className="mt-5 flex items-stretch gap-3">
          <div className={`flex items-center rounded-full border border-foreground/15 p-1 ${canBuy ? "" : "opacity-40"}`}>
            <button
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={!canBuy || quantity <= 1}
              className="flex h-11 w-11 items-center justify-center rounded-full text-foreground transition-colors hover:bg-foreground/5 disabled:opacity-30"
              aria-label={`${t("cart.decrease")}: ${name}`}
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-7 text-center font-display text-lg font-semibold tabular-nums" aria-live="polite">
              {quantity}
            </span>
            <button
              onClick={() => setQuantity((q) => Math.min(stock, q + 1))}
              disabled={!canBuy || quantity >= stock}
              className="flex h-11 w-11 items-center justify-center rounded-full text-foreground transition-colors hover:bg-foreground/5 disabled:opacity-30"
              aria-label={`${t("cart.increase")}: ${name}`}
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <button
            onClick={handleWant}
            disabled={!canBuy}
            className={`group/btn flex min-h-[3.5rem] flex-1 items-center justify-center gap-3 rounded-full px-5 font-display text-[13px] font-semibold uppercase tracking-[0.2em] transition-all duration-300 ${
              canBuy
                ? "bg-brand-orange text-brand-cream shadow-[0_16px_32px_-14px_rgba(189,79,3,0.85)] hover:-translate-y-0.5 hover:bg-brand-bordo hover:shadow-[0_18px_34px_-14px_rgba(110,2,4,0.8)]"
                : "cursor-not-allowed border border-foreground/15 text-muted-foreground"
            }`}
          >
            {!canBuy ? (
              t("menu.soldOut")
            ) : added ? (
              <>
                <Check className="h-4 w-4" />
                {t("products.added")}
              </>
            ) : (
              <>
                {t("menu.want")}
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-1" />
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
