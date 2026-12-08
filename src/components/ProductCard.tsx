import { useState, useEffect, useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ShoppingCart, Check, Plus, Minus, ImageOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/CartContext";
import { toast } from "sonner";
import { productSizes, customSizeWeights, type ProductSize, type ProductVariant } from "@/config/site";
import { type ProductStockMap, getStockForProduct } from "@/hooks/useProductStock";
import { useI18n } from "@/contexts/I18nContext";
import { getProductI18n, getProductTag, getVariantLabel } from "@/i18n/products";
import notFoundImage from "@/assets/not_found.png";

interface ProductPrices {
  M: number;
  L: number;
}

interface ProductCardProps {
  id: string;
  name: string;
  description: string;
  image: string;
  available: boolean;
  prices: ProductPrices;
  stockMap?: ProductStockMap;
  isLoadingStock?: boolean;
  onClick?: () => void;
  singleSize?: boolean;
  nutrition?: {
    M: { kcal: number; protein: number };
    L: { kcal: number; protein: number };
  };
  tag?: {
    enabled: boolean;
    text: string;
    color?: string;
  };
  variants?: ProductVariant[];
  /** Índice en la grilla: define el color de fondo de la imagen */
  index?: number;
}

const cardColors = [
  "bg-brand-orange",
  "bg-brand-mustard",
  "bg-brand-bordo",
  "bg-brand-brown",
  "bg-brand-blue",
  "bg-brand-orange",
];

const ProductCard = ({
  id,
  name,
  description,
  image,
  available,
  prices,
  stockMap,
  isLoadingStock,
  nutrition,
  tag,
  variants,
  singleSize,
  index = 0,
}: ProductCardProps) => {
  const imageRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: imageRef, offset: ["start end", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], [50, -50]);
  const imgRotate = useTransform(scrollYProgress, [0, 1], [index % 2 ? 8 : -8, index % 2 ? -6 : 6]);
  const nameX = useTransform(scrollYProgress, [0, 1], ["8%", "-18%"]);
  const { t, lang } = useI18n();
  const localized = getProductI18n(id, lang, { name, description });
  const [selectedSize, setSelectedSize] = useState<ProductSize>("M");
  const [selectedVariant, setSelectedVariant] = useState<string | undefined>(undefined);
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const { addItem } = useCart();

  const hasVariants = variants && variants.length > 0;
  const stockProductId = hasVariants && selectedVariant ? `${id}-${selectedVariant}` : id;

  const sizeWeight = customSizeWeights[id]?.[selectedSize] ?? productSizes[selectedSize].weight;
  const selectedSizeData = { ...productSizes[selectedSize], weight: sizeWeight };
  const currentPrice = prices[selectedSize];
  const currentStock = getStockForProduct(stockMap, stockProductId, selectedSize);
  const maxQuantity = isLoadingStock ? 99 : currentStock;

  useEffect(() => {
    if (!isLoadingStock && quantity > currentStock && currentStock > 0) {
      setQuantity(currentStock);
    }
  }, [currentStock, isLoadingStock, quantity]);

  const handleQuantityChange = (delta: number) => {
    const newQty = quantity + delta;
    if (newQty >= 1 && newQty <= maxQuantity) {
      setQuantity(newQty);
    }
  };

  const handleAddToCart = () => {
    if (hasVariants && !selectedVariant) {
      toast.error(t("products.selectCheese"));
      return;
    }

    if (!isLoadingStock && currentStock < quantity) {
      toast.error(t("products.onlyAvailable", { n: currentStock }));
      return;
    }

    const variantData = hasVariants ? variants.find((v) => v.id === selectedVariant) : undefined;
    const variantLabelLocalized = variantData
      ? getVariantLabel(variantData.id, lang, variantData.label)
      : undefined;

    addItem(
      {
        productId: id,
        productName: variantLabelLocalized ? `${localized.name} (${variantLabelLocalized})` : localized.name,
        size: selectedSize,
        weight: selectedSizeData.weight,
        price: currentPrice,
        variant: selectedVariant,
        variantLabel: variantLabelLocalized,
      },
      quantity
    );

    setIsAdding(true);
    toast.success(
      t("products.addedToCart", {
        n: quantity,
        name: localized.name,
        size: selectedSizeData.label,
      }),
      { duration: 2000 }
    );

    setTimeout(() => {
      setIsAdding(false);
      setQuantity(1);
    }, 1000);
  };

  const sizes: ProductSize[] = singleSize ? ["M"] : ["M", "L"];
  const getSizeStock = (size: ProductSize) => getStockForProduct(stockMap, stockProductId, size);
  const getSizeWeight = (size: ProductSize) => customSizeWeights[id]?.[size] ?? productSizes[size].weight;

  const tagText = tag?.enabled ? getProductTag(id, lang, tag.text) : "";

  return (
    <div
      className={`group relative bg-card rounded-[2rem] overflow-hidden shadow-[0_30px_70px_-40px_hsl(var(--brand-brown)/0.6)] transition-all duration-500 ${
        available ? "hover:-translate-y-1.5 hover:shadow-[0_40px_80px_-40px_hsl(var(--brand-brown)/0.8)]" : "opacity-60"
      }`}
    >
      {/* Image */}
      <div
        ref={imageRef}
        className={`grain relative aspect-[5/4] overflow-hidden ${cardColors[index % cardColors.length]}`}
      >
        {/* Nombre gigante de fondo que se desliza con el scroll */}
        <motion.span
          aria-hidden
          style={{ x: nameX }}
          className="pointer-events-none absolute inset-x-0 bottom-3 whitespace-nowrap font-serif uppercase text-[5.5rem] md:text-[7rem] leading-none text-brand-cream/15 select-none"
        >
          {localized.name}
        </motion.span>
        {tag?.enabled && (
          <div className="absolute top-4 left-4 z-10">
            <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[10px] uppercase tracking-wider font-display font-bold ${tag.color || 'bg-brand-cream text-brand-bordo'} ${tag.color ? 'text-white' : ''} shadow-md`}>
              {tagText}
            </span>
          </div>
        )}
        {image === notFoundImage ? (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2">
            <ImageOff className="w-10 h-10 text-brand-cream/50" />
            <span className="text-brand-cream/70 text-xs">{t("products.imageUnavailable")}</span>
          </div>
        ) : (
          <motion.div style={{ y: imgY, rotate: imgRotate }} className="absolute inset-0 flex items-center justify-center p-8 md:p-10">
            <img
              src={image}
              alt={`Burrito ${localized.name}`}
              loading="lazy"
              className={`max-h-full w-auto max-w-[88%] object-contain drop-shadow-[0_25px_30px_rgba(0,0,0,0.35)] transition-transform duration-700 ease-out group-hover:scale-110 group-hover:-rotate-6 ${
                available ? "" : "grayscale"
              }`}
            />
          </motion.div>
        )}
        {!available && (
          <div className="absolute inset-0 bg-background/60 flex items-center justify-center">
            <span className="rounded-full bg-card px-4 py-2 text-xs uppercase tracking-widest text-muted-foreground font-display font-medium">
              {t("products.outOfStock")}
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-6 md:p-8">
        <div className="flex items-start justify-between gap-4 mb-3">
          <h3 className="font-display text-xl md:text-2xl font-bold uppercase tracking-tight text-foreground">
            {localized.name}
          </h3>
         {available ? (
          <p className="font-display text-xl md:text-2xl font-bold text-primary whitespace-nowrap">
            ${currentPrice.toLocaleString("es-AR")}
          </p>
          ) : singleSize ? (
          <p className="font-display text-sm font-bold text-muted-foreground">
            ${prices.M.toLocaleString("es-AR")}
          </p>
          ) : (
          <p className="font-display text-sm font-bold text-muted-foreground">
            ${prices.M.toLocaleString("es-AR")} — ${prices.L.toLocaleString("es-AR")}
          </p>
          )}
        </div>
        <p className="text-muted-foreground text-sm leading-relaxed mb-4">
          {localized.description}
        </p>

        {nutrition && (
        <div className="flex gap-2 mb-4">
          <span className="text-xs px-3 py-1 rounded-full bg-secondary text-foreground/80 font-medium">
            {t("products.kcal", { n: nutrition[selectedSize].kcal })}
          </span>
          <span className="text-xs px-3 py-1 rounded-full bg-secondary text-foreground/80 font-medium">
            {t("products.protein", { n: nutrition[selectedSize].protein })}
          </span>
        </div>
        )}

        {available && (
          <>
            {/* Variant selector (e.g. cheese type) */}
            {hasVariants && (
              <div className="mb-4">
                <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wider">{t("products.chooseCheese")}</p>
                <div className="flex gap-2">
                  {variants.map((variant) => (
                    <button
                      key={variant.id}
                      onClick={() => {
                        setSelectedVariant(variant.id);
                        setQuantity(1);
                      }}
                      className={`flex-1 rounded-full py-2.5 text-xs uppercase tracking-wider font-display font-medium transition-all border ${
                        selectedVariant === variant.id
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border text-foreground hover:border-foreground"
                      }`}
                    >
                      {getVariantLabel(variant.id, lang, variant.label)}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Size selector */}
            <div className="flex gap-2 mb-4">
              {sizes.map((size) => {
                const sizeStock = getSizeStock(size);
                const isOutOfStock = !isLoadingStock && sizeStock === 0 && (!hasVariants || selectedVariant);

                return (
                  <button
                    key={size}
                    onClick={() => !isOutOfStock && setSelectedSize(size)}
                    disabled={!!isOutOfStock}
                    className={`flex-1 rounded-full py-2.5 text-xs uppercase tracking-wider font-display font-medium transition-all border ${
                      isOutOfStock
                        ? "border-border text-muted-foreground/40 cursor-not-allowed"
                        : selectedSize === size
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border text-foreground hover:border-foreground"
                    }`}
                  >
                    {productSizes[size].label} · {isOutOfStock ? t("products.sold.out") : getSizeWeight(size)}
                  </button>
                );
              })}
            </div>

            {/* Quantity + Add */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => handleQuantityChange(-1)}
                  disabled={quantity <= 1}
                  className="w-9 h-9 rounded-full border border-border flex items-center justify-center text-foreground hover:bg-primary hover:border-primary hover:text-primary-foreground transition-colors disabled:opacity-30"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <span className="w-6 text-center text-sm font-medium">{quantity}</span>
                <button
                  onClick={() => handleQuantityChange(1)}
                  disabled={quantity >= maxQuantity}
                  className="w-9 h-9 rounded-full border border-border flex items-center justify-center text-foreground hover:bg-primary hover:border-primary hover:text-primary-foreground transition-colors disabled:opacity-30"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>

              <Button
                onClick={handleAddToCart}
                disabled={isAdding || (hasVariants && !selectedVariant)}
                variant="hero"
                size="default"
                className="px-6"
              >
                {isAdding ? (
                  <>
                    <Check className="w-3 h-3" />
                    {t("products.added")}
                  </>
                ) : (
                  <>
                    <ShoppingCart className="w-3 h-3" />
                    {t("products.add")}
                  </>
                )}
              </Button>
            </div>

            {/* Low stock warning */}
            {!isLoadingStock && (!hasVariants || selectedVariant) && currentStock > 0 && currentStock <= 5 && (
              <p className="text-xs text-accent font-medium mt-3">
                {t("products.lowStock", { n: currentStock })}
              </p>
            )}
          </>
        )}

        {!available && (
          <p className="text-xs uppercase tracking-widest text-muted-foreground text-center py-2">
            {t("products.inProduction")}
          </p>
        )}
      </div>
    </div>
  );
};

export default ProductCard;
