import { useEffect, useMemo, useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ArrowRight, Minus, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { productSizes, customSizeWeights, type Product, type ProductSize } from "@/config/site";
import { useCart } from "@/contexts/CartContext";
import { useI18n } from "@/contexts/I18nContext";
import { useProductStock, getStockForProduct } from "@/hooks/useProductStock";
import { getProductI18n, getProductTag, getVariantLabel } from "@/i18n/products";
import { formatPrice } from "@/lib/ordering";
import { lockScroll, unlockScroll } from "@/lib/scroll";

interface ProductModalProps {
  product: Product | null;
  /** Tamaño y cantidad que ya se eligieron en la card */
  initialSize?: ProductSize;
  initialQuantity?: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Ventana de "Lo quiero" (pollo palta): elegir el queso, ajustar tamaño y cantidad, y sumar al carrito. */
const ProductModal = ({ product, initialSize = "M", initialQuantity = 1, open, onOpenChange }: ProductModalProps) => {
  const { t, lang } = useI18n();
  const { addItem, openCart } = useCart();
  const { data: stockMap, isLoading } = useProductStock();
  const [variant, setVariant] = useState<string | undefined>();
  const [size, setSize] = useState<ProductSize>("M");
  const [quantity, setQuantity] = useState(1);

  const hasVariants = !!product?.variants?.length;
  const sizes: ProductSize[] = product?.singleSize ? ["M"] : ["M", "L"];

  const stockFor = useMemo(
    () => (variantId: string | undefined, s: ProductSize) => {
      if (!product) return 0;
      if (isLoading) return 99;
      const key = hasVariants && variantId ? `${product.id}-${variantId}` : product.id;
      return getStockForProduct(stockMap, key, s);
    },
    [product, hasVariants, isLoading, stockMap]
  );

  // Al abrir: respetamos el tamaño y la cantidad de la card, con un queso que tenga stock
  useEffect(() => {
    if (!open || !product) return;
    const wanted = product.singleSize ? "M" : initialSize;
    const firstVariant =
      product.variants?.find((v) => stockFor(v.id, wanted) > 0)?.id ??
      product.variants?.find((v) => sizes.some((s) => stockFor(v.id, s) > 0))?.id ??
      product.variants?.[0]?.id;
    const nextSize = stockFor(firstVariant, wanted) > 0 ? wanted : sizes.find((s) => stockFor(firstVariant, s) > 0) ?? wanted;
    setVariant(firstVariant);
    setSize(nextSize);
    setQuantity(Math.max(1, Math.min(initialQuantity, stockFor(firstVariant, nextSize) || 1)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, product?.id]);

  // Mientras está abierta, la página de fondo no scrollea
  useEffect(() => {
    if (!open) return;
    lockScroll();
    return () => unlockScroll();
  }, [open]);

  const currentStock = stockFor(variant, size);

  useEffect(() => {
    if (currentStock > 0 && quantity > currentStock) setQuantity(currentStock);
  }, [currentStock, quantity]);

  if (!product) return null;

  const { name, description } = getProductI18n(product.id, lang, product);
  const tagText = product.tag?.enabled ? getProductTag(product.id, lang, product.tag.text) : "";
  const weightFor = (s: ProductSize) => customSizeWeights[product.id]?.[s] ?? productSizes[s].weight;
  const price = product.prices[size];

  const chooseVariant = (id: string) => {
    setVariant(id);
    if (stockFor(id, size) === 0) {
      const other = sizes.find((s) => stockFor(id, s) > 0);
      if (other) setSize(other);
    }
  };

  const handleAdd = () => {
    if (hasVariants && !variant) {
      toast.error(t("products.selectCheese"));
      return;
    }
    if (!isLoading && currentStock < quantity) {
      toast.error(t("products.onlyAvailable", { n: currentStock }));
      return;
    }
    const variantData = product.variants?.find((v) => v.id === variant);
    const variantLabel = variantData ? getVariantLabel(variantData.id, lang, variantData.label) : undefined;

    addItem(
      {
        productId: product.id,
        productName: variantLabel ? `${name} (${variantLabel})` : name,
        size,
        weight: weightFor(size),
        price,
        variant: hasVariants ? variant : undefined,
        variantLabel,
      },
      quantity
    );
    toast.success(
      t("products.addedToCart", {
        n: quantity,
        name,
        size: productSizes[size].label,
        plural: quantity > 1 ? "s" : "",
      }),
      { duration: 3500, action: { label: t("nav.cart"), onClick: openCart } }
    );
    onOpenChange(false);
  };

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-[60] bg-brand-bordo/50 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content
          data-lenis-prevent
          className="fixed left-[50%] top-[50%] z-[60] max-h-[92svh] w-[calc(100%-2rem)] max-w-[460px] translate-x-[-50%] translate-y-[-50%] overflow-y-auto rounded-[1.75rem] bg-background shadow-2xl duration-300 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%]"
        >
          <div className="relative aspect-[3/2] overflow-hidden bg-[#ececea]">
            <img src={product.photo ?? product.image} alt={`Burrito ${name}`} className="h-full w-full object-cover" />
            <DialogPrimitive.Close
              className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-foreground shadow-sm transition-colors hover:bg-white"
              aria-label={t("modal.close")}
            >
              <X className="h-4 w-4" />
            </DialogPrimitive.Close>
          </div>

          <div className="space-y-5 p-6">
            <div>
              <div className="flex items-start justify-between gap-4">
                <DialogPrimitive.Title className="font-display text-2xl font-bold uppercase leading-none tracking-tight text-foreground">
                  {name}
                </DialogPrimitive.Title>
                <p className="shrink-0 font-display text-lg font-bold leading-none text-brand-orange">
                  {formatPrice(price)} <span className="text-xs font-medium text-muted-foreground">{t("modal.each")}</span>
                </p>
              </div>
              <DialogPrimitive.Description className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {description}
              </DialogPrimitive.Description>
              {tagText && (
                <p className="mt-3 inline-flex rounded-full bg-secondary px-3 py-1 text-xs font-medium text-foreground/80">{tagText}</p>
              )}
            </div>

            {hasVariants && (
              <div>
                <p className="eyebrow mb-2 text-muted-foreground">{t("modal.cheese")}</p>
                <div className="flex gap-2">
                  {product.variants!.map((v) => {
                    const disabled = !sizes.some((s) => stockFor(v.id, s) > 0);
                    return (
                      <button
                        key={v.id}
                        onClick={() => chooseVariant(v.id)}
                        disabled={disabled}
                        className={`flex-1 rounded-full border px-3 py-2.5 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                          variant === v.id ? "border-foreground bg-foreground text-background" : "border-border text-foreground hover:border-foreground/60"
                        }`}
                      >
                        {getVariantLabel(v.id, lang, v.label)}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div>
              <p className="eyebrow mb-2 text-muted-foreground">{t("modal.size")}</p>
              <div className={`grid gap-2 ${sizes.length > 1 ? "grid-cols-2" : "grid-cols-1"}`}>
                {sizes.map((s) => {
                  const stock = stockFor(variant, s);
                  const disabled = stock === 0;
                  return (
                    <button
                      key={s}
                      onClick={() => setSize(s)}
                      disabled={disabled}
                      className={`rounded-2xl border px-4 py-3 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${
                        size === s ? "border-foreground bg-card" : "border-border hover:border-foreground/60"
                      }`}
                    >
                      <span className="block text-sm font-semibold text-foreground">{productSizes[s].label}</span>
                      <span className="mt-0.5 block text-xs text-muted-foreground">
                        {disabled ? t("modal.soldOutSize") : `${weightFor(s)} · ${formatPrice(product.prices[s])}`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between rounded-2xl bg-secondary/70 px-4 py-3">
              <div>
                <p className="text-xs text-muted-foreground">
                  {t("modal.qty")}
                  {!isLoading && currentStock > 0 && currentStock <= 5 && (
                    <span className="ml-2 font-medium text-brand-blue">· {t("modal.left", { n: currentStock })}</span>
                  )}
                </p>
                <p className="font-display text-lg font-bold text-foreground">{formatPrice(price * quantity)}</p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-foreground/20 bg-background text-foreground transition-colors hover:border-foreground disabled:opacity-30"
                  aria-label={t("cart.decrease")}
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-6 text-center font-display text-lg font-semibold tabular-nums">{quantity}</span>
                <button
                  onClick={() => setQuantity((q) => Math.min(currentStock, q + 1))}
                  disabled={quantity >= currentStock}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-foreground/20 bg-background text-foreground transition-colors hover:border-foreground disabled:opacity-30"
                  aria-label={t("cart.increase")}
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <button
              onClick={handleAdd}
              disabled={currentStock === 0}
              className="group flex h-14 w-full items-center justify-center gap-3 rounded-full bg-brand-orange font-display text-[13px] font-semibold uppercase tracking-[0.2em] text-brand-cream shadow-[0_16px_32px_-14px_rgba(189,79,3,0.85)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-bordo disabled:opacity-40"
            >
              {currentStock === 0 ? t("menu.soldOut") : t("modal.add")}
              {currentStock > 0 && <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />}
            </button>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
};

export default ProductModal;
