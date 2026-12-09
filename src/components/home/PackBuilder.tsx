import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Dumbbell, Minus, Plus, Share2, Truck, UtensilsCrossed } from "lucide-react";
import { toast } from "sonner";
import { products, productSizes, customSizeWeights, type Product, type ProductSize } from "@/config/site";
import { useCart } from "@/contexts/CartContext";
import { useI18n } from "@/contexts/I18nContext";
import { useProductStock, getStockForProduct } from "@/hooks/useProductStock";
import { getProductI18n, getVariantLabel } from "@/i18n/products";
import type { TranslationKey } from "@/i18n/translations";
import { formatPrice } from "@/lib/ordering";
import SectionHeading from "./SectionHeading";
import { Reveal } from "./motion";

const PACKS: { size: number; label: TranslationKey }[] = [
  { size: 6, label: "pack.opt1" },
  { size: 12, label: "pack.opt2" },
  { size: 20, label: "pack.opt3" },
];

// Un color por gusto para la barra del pack
const ROW_COLORS: Record<string, string> = {
  bondiocheddar: "bg-brand-brown",
  "mexican-chicken-cremalight": "bg-brand-mustard",
  "mexican-chicken-cheddar": "bg-[#E2B556]",
  bolognesa: "bg-brand-orange",
  "the-bear": "bg-[#A0674A]",
  "pollo-honeypinaca": "bg-brand-blue",
  veggie: "bg-burrito-green",
};

interface Row {
  key: string;
  product: Product;
  variant?: string;
  sub?: string;
  name: string;
}

const weightFor = (productId: string, size: ProductSize) =>
  customSizeWeights[productId]?.[size] ?? productSizes[size].weight;

/** Reparte el pack en partes iguales entre los gustos con stock. */
const distribute = (total: number, rows: Row[], stockOf: (key: string) => number) => {
  const counts: Record<string, number> = Object.fromEntries(rows.map((r) => [r.key, 0]));
  let left = total;
  let progressed = true;
  while (left > 0 && progressed) {
    progressed = false;
    for (const r of rows) {
      if (left === 0) break;
      if (counts[r.key] < stockOf(r.key)) {
        counts[r.key] += 1;
        left -= 1;
        progressed = true;
      }
    }
  }
  return counts;
};

/** 02 / Armá tu pack: elegís cuántos burritos y los repartís entre tus gustos. */
const PackBuilder = () => {
  const { t, lang } = useI18n();
  const { addItem, openCart } = useCart();
  const { data: stockMap, isLoading } = useProductStock();
  const [packSize, setPackSize] = useState(6);
  const [size, setSize] = useState<ProductSize>("M");
  const [counts, setCounts] = useState<Record<string, number>>({});

  const rows = useMemo<Row[]>(
    () =>
      products
        .filter((p) => p.available)
        .flatMap((product) => {
          const { name } = getProductI18n(product.id, lang, product);
          if (!product.variants?.length) return [{ key: product.id, product, name }];
          return product.variants.map((v) => ({
            key: `${product.id}-${v.id}`,
            product,
            variant: v.id,
            sub: getVariantLabel(v.id, lang, v.label),
            name,
          }));
        }),
    [lang]
  );

  const stockOf = (key: string) => (isLoading ? 99 : getStockForProduct(stockMap, key, size));
  const totalAvailable = rows.reduce((sum, r) => sum + stockOf(r.key), 0);

  // Al cambiar de pack o de tamaño (o cuando llega el stock) se vuelve a repartir parejo
  useEffect(() => {
    setCounts(distribute(packSize, rows, stockOf));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [packSize, size, isLoading, rows]);

  const filled = rows.reduce((sum, r) => sum + (counts[r.key] ?? 0), 0);
  const complete = filled === packSize;
  const chosen = rows.filter((r) => (counts[r.key] ?? 0) > 0);
  const total = chosen.reduce((sum, r) => sum + counts[r.key] * r.product.prices[size], 0);
  const protein = chosen.reduce((sum, r) => sum + counts[r.key] * (r.product.nutrition?.[size].protein ?? 0), 0);
  const proteinIsPartial = chosen.some((r) => !r.product.nutrition);

  const inc = (key: string) =>
    setCounts((prev) => {
      const next = { ...prev };
      if ((next[key] ?? 0) >= stockOf(key)) return prev;
      const current = rows.reduce((sum, r) => sum + (next[r.key] ?? 0), 0);
      if (current >= packSize) {
        // Pack lleno: el total se mantiene, le sacamos uno al gusto que más tiene
        const donor = rows
          .filter((r) => r.key !== key && (next[r.key] ?? 0) > 0)
          .sort((a, b) => (next[b.key] ?? 0) - (next[a.key] ?? 0))[0];
        if (!donor) return prev;
        next[donor.key] -= 1;
      }
      next[key] = (next[key] ?? 0) + 1;
      return next;
    });

  const dec = (key: string) =>
    setCounts((prev) => ((prev[key] ?? 0) > 0 ? { ...prev, [key]: prev[key] - 1 } : prev));

  const lineName = (r: Row) => (r.sub ? `${r.name} (${r.sub})` : r.name);

  const addPack = () => {
    chosen.forEach((r) =>
      addItem(
        {
          productId: r.product.id,
          productName: lineName(r),
          size,
          weight: weightFor(r.product.id, size),
          price: r.product.prices[size],
          variant: r.variant,
          variantLabel: r.sub,
        },
        counts[r.key]
      )
    );
    toast.success(t("pack.added"), { duration: 3500, action: { label: t("nav.cart"), onClick: openCart } });
  };

  const share = async () => {
    const lines = chosen.map((r) => `• ${counts[r.key]}× ${lineName(r)}`).join("\n");
    const text = `${t("pack.shareText")} ${packSize} · ${productSizes[size].label}\n${lines}\n${t("pack.totalLabel")}: ${formatPrice(total)}`;
    const url = window.location.origin;
    try {
      if (navigator.share) {
        await navigator.share({ text, url });
        return;
      }
      await navigator.clipboard.writeText(`${text}\n${url}`);
      toast.success(t("pack.copied"));
    } catch {
      // Compartir cancelado: no hacemos nada
    }
  };

  // Barra del pack: un casillero por burrito, pintado con el color de cada gusto
  const slots = chosen.flatMap((r) => Array.from({ length: counts[r.key] }, () => ROW_COLORS[r.key] ?? "bg-brand-orange"));

  return (
    <section id="pack" className="bg-brand-bordo py-24 text-brand-cream md:py-32">
      <div className="mx-auto max-w-[1400px] px-5 md:px-8">
        <SectionHeading
          tone="dark"
          eyebrow={t("pack.eyebrow")}
          line1={t("pack.title1")}
          line2={t("pack.title2")}
          aside={<p className="text-[0.95rem] leading-relaxed">{t("pack.aside")}</p>}
        />

        <div className="mt-14 grid gap-10 md:mt-20 lg:grid-cols-12 lg:gap-14">
          {/* Paso 1 y 2 */}
          <Reveal className="lg:col-span-7">
            <p className="eyebrow mb-4 text-brand-cream/60">{t("pack.step1")}</p>
            <div className="grid grid-cols-3 gap-2 md:gap-3">
              {PACKS.map((pack) => {
                const selected = pack.size === packSize;
                const disabled = !isLoading && totalAvailable < pack.size;
                return (
                  <button
                    key={pack.size}
                    onClick={() => setPackSize(pack.size)}
                    disabled={disabled}
                    aria-pressed={selected}
                    aria-label={t("pack.units", { n: pack.size })}
                    className={`rounded-2xl border px-3 py-4 text-left transition-colors duration-300 disabled:cursor-not-allowed disabled:opacity-35 md:px-5 md:py-5 ${
                      selected
                        ? "border-brand-cream bg-brand-cream text-brand-bordo"
                        : "border-brand-cream/20 hover:border-brand-cream/50"
                    }`}
                  >
                    <span className="block font-display text-3xl font-extrabold leading-none md:text-5xl">{pack.size}</span>
                    <span className={`mt-2 block text-xs md:text-sm ${selected ? "text-brand-bordo/70" : "text-brand-cream/60"}`}>
                      {t(pack.label)}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 inline-flex rounded-full border border-brand-cream/15 p-1">
              {(["M", "L"] as ProductSize[]).map((s) => (
                <button
                  key={s}
                  onClick={() => setSize(s)}
                  aria-pressed={size === s}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors duration-300 md:px-5 md:text-sm ${
                    size === s ? "bg-brand-cream text-brand-bordo" : "text-brand-cream/70 hover:text-brand-cream"
                  }`}
                >
                  {productSizes[s].label} <span className="font-normal opacity-60">· {productSizes[s].weight}</span>
                </button>
              ))}
            </div>

            <p className="eyebrow mb-1 mt-10 text-brand-cream/60">{t("pack.step2")}</p>
            <ul className="divide-y divide-brand-cream/10 border-b border-brand-cream/10">
              {rows.map((r) => {
                const stock = stockOf(r.key);
                const count = counts[r.key] ?? 0;
                const canTakeFromOthers = rows.some((o) => o.key !== r.key && (counts[o.key] ?? 0) > 0);
                return (
                  <li key={r.key} className={`flex items-center gap-3 py-3.5 md:gap-4 ${stock === 0 ? "opacity-45" : ""}`}>
                    <div className="studio-bg relative h-12 w-12 shrink-0 overflow-hidden rounded-full md:h-14 md:w-14">
                      <img src={r.product.image} alt="" loading="lazy" className="absolute inset-0 m-auto w-[86%]" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-2 truncate font-display text-sm font-bold uppercase tracking-tight md:text-base">
                        <span className={`h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-brand-cream/60 ${ROW_COLORS[r.key] ?? "bg-brand-orange"}`} />
                        <span className="truncate">{r.name}</span>
                      </p>
                      <p className="mt-0.5 truncate text-xs text-brand-cream/60">
                        {r.sub ? `${r.sub} · ` : ""}
                        {formatPrice(r.product.prices[size])} {t("modal.each")}
                      </p>
                    </div>
                    {stock === 0 ? (
                      <span className="shrink-0 rounded-full border border-brand-cream/20 px-3 py-1 text-xs text-brand-cream/70">
                        {t("pack.noStock")}
                      </span>
                    ) : (
                      <div className="flex shrink-0 items-center gap-2 md:gap-3">
                        <button
                          onClick={() => dec(r.key)}
                          disabled={count === 0}
                          aria-label={`${t("cart.decrease")}: ${lineName(r)}`}
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-brand-cream/25 transition-colors hover:border-brand-cream hover:bg-brand-cream hover:text-brand-bordo disabled:pointer-events-none disabled:opacity-30"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <motion.span
                          key={count}
                          initial={{ opacity: 0, y: -6 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.25 }}
                          className="w-5 text-center font-display text-lg font-bold tabular-nums"
                        >
                          {count}
                        </motion.span>
                        <button
                          onClick={() => inc(r.key)}
                          disabled={count >= stock || (complete && !canTakeFromOthers)}
                          aria-label={`${t("cart.increase")}: ${lineName(r)}`}
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-brand-cream/25 transition-colors hover:border-brand-cream hover:bg-brand-cream hover:text-brand-bordo disabled:pointer-events-none disabled:opacity-30"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </Reveal>

          {/* Paso 3: resumen */}
          <Reveal delay={0.1} className="lg:col-span-5">
            <div className="rounded-[1.75rem] bg-brand-cream p-6 text-brand-bordo md:p-8 lg:sticky lg:top-32">
              <p className="eyebrow text-brand-bordo/60">{t("pack.step3")}</p>
              <div className="mt-3 flex items-end justify-between gap-4">
                <p className="font-display text-5xl font-extrabold leading-none tabular-nums md:text-6xl">
                  {filled}
                  <span className="text-brand-bordo/30">/{packSize}</span>
                </p>
                <p className={`pb-1 text-right text-sm font-medium ${complete ? "text-burrito-green" : "text-brand-bordo/70"}`}>
                  {complete ? t("pack.complete") : t("pack.remaining", { n: packSize - filled })}
                </p>
              </div>

              <div className="mt-5 flex gap-1" aria-hidden>
                {Array.from({ length: packSize }, (_, i) => (
                  <span
                    key={i}
                    className={`h-2.5 flex-1 rounded-full transition-colors duration-500 ${slots[i] ?? "bg-brand-bordo/10"}`}
                  />
                ))}
              </div>

              {chosen.length > 0 && (
                <ul className="mt-6 space-y-2 text-sm">
                  {chosen.map((r) => (
                    <li key={r.key} className="flex items-baseline justify-between gap-3">
                      <span className="min-w-0 truncate">
                        <span className="font-semibold tabular-nums">{counts[r.key]}×</span> {lineName(r)}
                      </span>
                      <span className="shrink-0 tabular-nums text-brand-bordo/70">
                        {formatPrice(counts[r.key] * r.product.prices[size])}
                      </span>
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-6 border-t border-brand-bordo/15 pt-5">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="eyebrow text-brand-bordo/60">{t("pack.totalLabel")}</span>
                  <span className="font-display text-3xl font-extrabold tabular-nums">{formatPrice(total)}</span>
                </div>
                <ul className="mt-4 space-y-2 text-sm text-brand-bordo/80">
                  {protein > 0 && (
                    <li className="flex items-center gap-2.5">
                      <Dumbbell className="h-4 w-4 shrink-0" />
                      {t("pack.protein", { n: `${proteinIsPartial ? "+" : ""}${protein.toLocaleString("es-AR")}` })}
                    </li>
                  )}
                  <li className="flex items-center gap-2.5">
                    <UtensilsCrossed className="h-4 w-4 shrink-0" />
                    {t("pack.meals", { n: filled })}
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Truck className="h-4 w-4 shrink-0" />
                    {t("pack.shipping")}
                  </li>
                </ul>
              </div>

              <button
                onClick={addPack}
                disabled={!complete}
                className="group mt-7 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-brand-bordo text-sm font-semibold text-brand-cream transition-colors hover:bg-brand-orange disabled:cursor-not-allowed disabled:opacity-40"
              >
                {t("pack.add")}
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </button>
              <button
                onClick={share}
                disabled={chosen.length === 0}
                className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-full border border-brand-bordo/20 text-sm font-medium transition-colors hover:border-brand-bordo disabled:opacity-40"
              >
                <Share2 className="h-4 w-4" />
                {t("pack.share")}
              </button>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
};

export default PackBuilder;
