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
  { size: 24, label: "pack.opt3" },
];

// Un color por gusto para la barra del pack
const COLORS: Record<string, string> = {
  bondiocheddar: "bg-brand-brown",
  "mexican-chicken": "bg-brand-mustard",
  bolognesa: "bg-brand-orange",
  "the-bear": "bg-[#A0674A]",
  "pollo-honeypinaca": "bg-brand-blue",
  veggie: "bg-burrito-green",
};

const weightFor = (productId: string, size: ProductSize) =>
  customSizeWeights[productId]?.[size] ?? productSizes[size].weight;

/** "Queso cremoso" → "cremoso" · "Creamy cheese" → "creamy" (para el selector chiquito del pack) */
const shortCheese = (label: string) => label.replace(/^queso\s+/i, "").replace(/\s+cheese$/i, "");

/** Reparte el pack en partes iguales entre los gustos con stock. */
const distribute = (total: number, ids: string[], stockOf: (id: string) => number) => {
  const counts: Record<string, number> = Object.fromEntries(ids.map((id) => [id, 0]));
  let left = total;
  let progressed = true;
  while (left > 0 && progressed) {
    progressed = false;
    for (const id of ids) {
      if (left === 0) break;
      if (counts[id] < stockOf(id)) {
        counts[id] += 1;
        left -= 1;
        progressed = true;
      }
    }
  }
  return counts;
};

/** Armá tu pack: elegís cuántos burritos y los repartís entre tus gustos. */
const PackBuilder = () => {
  const { t, lang } = useI18n();
  const { addItem, openCart } = useCart();
  const { data: stockMap, isLoading } = useProductStock();
  const [packSize, setPackSize] = useState(6);
  const [size, setSize] = useState<ProductSize>("M");
  const [counts, setCounts] = useState<Record<string, number>>({});
  // Queso elegido para cada gusto con variantes (pollo palta)
  const [variants, setVariants] = useState<Record<string, string>>({});

  const items = useMemo(() => products.filter((p) => p.available), []);
  const ids = useMemo(() => items.map((p) => p.id), [items]);
  const byId = useMemo(() => Object.fromEntries(items.map((p) => [p.id, p])) as Record<string, Product>, [items]);

  const stockOfKey = (key: string) => (isLoading ? 99 : getStockForProduct(stockMap, key, size));
  // Queso que vale para el pack: el elegido si tiene stock en este tamaño; si no, el primero que tenga
  const variantFor = (p: Product): string | undefined => {
    if (!p.variants?.length) return undefined;
    const preferred = variants[p.id];
    if (preferred && stockOfKey(`${p.id}-${preferred}`) > 0) return preferred;
    return p.variants.find((v) => stockOfKey(`${p.id}-${v.id}`) > 0)?.id ?? preferred ?? p.variants[0].id;
  };
  const stockKey = (p: Product, variantId = variantFor(p)) => (p.variants?.length ? `${p.id}-${variantId}` : p.id);
  const stockOf = (id: string) => stockOfKey(stockKey(byId[id]));
  const totalAvailable = ids.reduce((sum, id) => sum + stockOf(id), 0);

  // Al cambiar de pack o de tamaño (o cuando llega el stock) se vuelve a repartir parejo
  useEffect(() => {
    setCounts(distribute(packSize, ids, stockOf));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [packSize, size, isLoading, ids]);

  const filled = ids.reduce((sum, id) => sum + (counts[id] ?? 0), 0);
  const complete = filled === packSize;
  const chosen = ids.filter((id) => (counts[id] ?? 0) > 0).map((id) => byId[id]);
  const total = chosen.reduce((sum, p) => sum + counts[p.id] * p.prices[size], 0);
  const protein = chosen.reduce((sum, p) => sum + counts[p.id] * (p.nutrition?.[size].protein ?? 0), 0);
  const proteinIsPartial = chosen.some((p) => !p.nutrition);

  const inc = (id: string) =>
    setCounts((prev) => {
      const next = { ...prev };
      if ((next[id] ?? 0) >= stockOf(id)) return prev;
      const current = ids.reduce((sum, k) => sum + (next[k] ?? 0), 0);
      if (current >= packSize) {
        // Pack lleno: el total se mantiene, le sacamos uno al gusto que más tiene
        const donor = ids
          .filter((k) => k !== id && (next[k] ?? 0) > 0)
          .sort((a, b) => (next[b] ?? 0) - (next[a] ?? 0))[0];
        if (!donor) return prev;
        next[donor] -= 1;
      }
      next[id] = (next[id] ?? 0) + 1;
      return next;
    });

  const dec = (id: string) => setCounts((prev) => ((prev[id] ?? 0) > 0 ? { ...prev, [id]: prev[id] - 1 } : prev));

  // Cambiar de queso: si el nuevo tiene menos stock, ajustamos la cantidad
  const chooseVariant = (p: Product, variantId: string) => {
    setVariants((prev) => ({ ...prev, [p.id]: variantId }));
    const max = stockOfKey(stockKey(p, variantId));
    setCounts((prev) => ((prev[p.id] ?? 0) > max ? { ...prev, [p.id]: max } : prev));
  };

  const nameOf = (p: Product) => getProductI18n(p.id, lang, p).name;
  const variantLabelOf = (p: Product) => {
    const v = p.variants?.find((x) => x.id === variantFor(p));
    return v ? getVariantLabel(v.id, lang, v.label) : undefined;
  };
  const lineName = (p: Product) => {
    const sub = variantLabelOf(p);
    return sub ? `${nameOf(p)} (${sub})` : nameOf(p);
  };

  const addPack = () => {
    chosen.forEach((p) =>
      addItem(
        {
          productId: p.id,
          productName: lineName(p),
          size,
          weight: weightFor(p.id, size),
          price: p.prices[size],
          variant: variantFor(p),
          variantLabel: variantLabelOf(p),
        },
        counts[p.id]
      )
    );
    toast.success(t("pack.added"), { duration: 3500, action: { label: t("nav.cart"), onClick: openCart } });
  };

  const share = async () => {
    const lines = chosen.map((p) => `• ${counts[p.id]}× ${lineName(p)}`).join("\n");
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
  const slots = chosen.flatMap((p) => Array.from({ length: counts[p.id] }, () => COLORS[p.id] ?? "bg-brand-orange"));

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

        <div className="mt-12 grid gap-10 md:mt-16 lg:grid-cols-12 lg:gap-14">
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
                      selected ? "border-brand-cream bg-brand-cream text-brand-bordo" : "border-brand-cream/20 hover:border-brand-cream/50"
                    }`}
                  >
                    <span className="block font-serif text-5xl leading-none md:text-6xl">{pack.size}</span>
                    <span className={`eyebrow mt-2 block text-[0.6rem] tracking-[0.2em] md:text-[0.65rem] ${selected ? "text-brand-bordo/70" : "text-brand-cream/60"}`}>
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
                  className={`rounded-full px-4 py-2 font-display text-[11px] font-medium uppercase tracking-[0.16em] transition-colors duration-300 md:px-5 ${
                    size === s ? "bg-brand-cream text-brand-bordo" : "text-brand-cream/70 hover:text-brand-cream"
                  }`}
                >
                  {productSizes[s].label} <span className="opacity-60">· {productSizes[s].weight}</span>
                </button>
              ))}
            </div>

            <p className="eyebrow mb-4 mt-10 text-brand-cream/60">{t("pack.step2")}</p>
            {/* Gustos: dos columnas de tres */}
            <ul className="grid grid-cols-2 gap-2.5 md:gap-3">
              {items.map((p) => {
                const stock = stockOf(p.id);
                const count = counts[p.id] ?? 0;
                const canTakeFromOthers = ids.some((k) => k !== p.id && (counts[k] ?? 0) > 0);
                const name = nameOf(p);
                return (
                  <li
                    key={p.id}
                    className={`flex flex-col gap-3 rounded-2xl border p-3 transition-colors duration-300 md:p-4 ${
                      count > 0 ? "border-brand-cream/35 bg-brand-cream/[0.07]" : "border-brand-cream/15"
                    } ${stock === 0 ? "opacity-50" : ""}`}
                  >
                    {/* En celu: foto arriba y nombre abajo; desde sm: foto a la izquierda */}
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-[auto_1fr] sm:gap-x-3">
                      <img
                        src={p.photo ?? p.image}
                        alt=""
                        loading="lazy"
                        className={`h-11 w-11 shrink-0 rounded-xl bg-[#ececea] object-cover md:h-14 md:w-14 ${
                          p.variants?.length ? "sm:row-span-2" : ""
                        }`}
                      />
                      <div className="min-w-0 self-center">
                        <p className="flex items-start gap-1.5 font-display text-[12px] font-bold uppercase leading-tight tracking-tight [overflow-wrap:anywhere] md:text-sm">
                          <span className={`mt-[0.3em] h-2 w-2 shrink-0 rounded-full ring-1 ring-brand-cream/60 ${COLORS[p.id] ?? "bg-brand-orange"}`} />
                          <span>{name}</span>
                        </p>
                        <p className="mt-1 text-[11px] text-brand-cream/60 md:text-xs">
                          {formatPrice(p.prices[size])} {t("modal.each")}
                        </p>
                      </div>

                      {p.variants?.length ? (
                        <div className="grid grid-cols-2 gap-1 rounded-full border border-brand-cream/15 p-0.5 sm:col-start-2" role="radiogroup" aria-label={t("modal.cheese")}>
                          {p.variants.map((v) => {
                            const vStock = stockOfKey(stockKey(p, v.id));
                            const selected = variantFor(p) === v.id;
                            return (
                              <button
                                key={v.id}
                                role="radio"
                                aria-checked={selected}
                                disabled={vStock === 0}
                                onClick={() => chooseVariant(p, v.id)}
                                className={`truncate rounded-full px-2 py-1 text-[11px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-35 ${
                                  selected ? "bg-brand-cream text-brand-bordo" : "text-brand-cream/75 hover:text-brand-cream"
                                }`}
                              >
                                {shortCheese(getVariantLabel(v.id, lang, v.label))}
                              </button>
                            );
                          })}
                        </div>
                      ) : null}
                    </div>

                    <div className="mt-auto flex items-center justify-between">
                      {stock === 0 ? (
                        <span className="w-full rounded-full border border-brand-cream/20 py-1.5 text-center text-xs text-brand-cream/70">
                          {t("pack.noStock")}
                        </span>
                      ) : (
                        <>
                          <button
                            onClick={() => dec(p.id)}
                            disabled={count === 0}
                            aria-label={`${t("cart.decrease")}: ${name}`}
                            className="flex h-8 w-8 items-center justify-center rounded-full border border-brand-cream/25 transition-colors hover:border-brand-cream hover:bg-brand-cream hover:text-brand-bordo disabled:pointer-events-none disabled:opacity-30 md:h-9 md:w-9"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <motion.span
                            key={count}
                            initial={{ opacity: 0, y: -6 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.25 }}
                            className="w-8 text-center font-display text-xl font-semibold leading-none tabular-nums md:text-2xl"
                          >
                            {count}
                          </motion.span>
                          <button
                            onClick={() => inc(p.id)}
                            disabled={count >= stock || (complete && !canTakeFromOthers)}
                            aria-label={`${t("cart.increase")}: ${name}`}
                            className="flex h-8 w-8 items-center justify-center rounded-full border border-brand-cream/25 transition-colors hover:border-brand-cream hover:bg-brand-cream hover:text-brand-bordo disabled:pointer-events-none disabled:opacity-30 md:h-9 md:w-9"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </Reveal>

          {/* Paso 3: resumen */}
          <Reveal delay={0.1} className="lg:col-span-5">
            <div className="rounded-[1.75rem] bg-brand-cream p-6 text-brand-bordo md:p-8 lg:sticky lg:top-28">
              <p className="eyebrow text-brand-bordo/60">{t("pack.step3")}</p>
              <div className="mt-3 flex items-end justify-between gap-4">
                <p className="font-display text-6xl font-light leading-none tracking-tight tabular-nums md:text-7xl">
                  {filled}
                  <span className="text-brand-bordo/30">/{packSize}</span>
                </p>
                <p className={`pb-1 text-right text-sm font-medium ${complete ? "text-burrito-green" : "text-brand-bordo/70"}`}>
                  {complete ? t("pack.complete") : t("pack.remaining", { n: packSize - filled })}
                </p>
              </div>

              <div className="mt-5 flex gap-0.5" aria-hidden>
                {Array.from({ length: packSize }, (_, i) => (
                  <span key={i} className={`h-2.5 flex-1 rounded-full transition-colors duration-500 ${slots[i] ?? "bg-brand-bordo/10"}`} />
                ))}
              </div>

              {chosen.length > 0 && (
                <ul className="mt-6 space-y-2 text-sm">
                  {chosen.map((p) => (
                    <li key={p.id} className="flex items-baseline justify-between gap-3">
                      <span className="min-w-0 truncate">
                        <span className="font-semibold tabular-nums">{counts[p.id]}×</span> {lineName(p)}
                      </span>
                      <span className="shrink-0 tabular-nums text-brand-bordo/70">{formatPrice(counts[p.id] * p.prices[size])}</span>
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-6 border-t border-brand-bordo/15 pt-5">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="eyebrow text-brand-bordo/60">{t("pack.totalLabel")}</span>
                  <span className="font-display text-3xl font-bold tabular-nums">{formatPrice(total)}</span>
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
                className="group mt-7 flex h-14 w-full items-center justify-center gap-3 rounded-full bg-brand-orange font-display text-[13px] font-semibold uppercase tracking-[0.2em] text-brand-cream shadow-[0_16px_32px_-14px_rgba(189,79,3,0.85)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-bordo disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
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
