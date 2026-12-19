import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Dumbbell, Minus, Plus, Share2, Truck, UtensilsCrossed } from "lucide-react";
import { toast } from "sonner";
import { products, SALE_SIZE, type Product } from "@/config/site";
import { useCart } from "@/contexts/CartContext";
import { useI18n } from "@/contexts/I18nContext";
import { useProductStock } from "@/hooks/useProductStock";
import { getProductI18n } from "@/i18n/products";
import type { TranslationKey } from "@/i18n/translations";
import { formatPrice, getProductStock, saleVariant, weightFor, withStockFirst } from "@/lib/ordering";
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

/** Un pase de un burrito de un gusto a otro. */
type Move = { from: string; to: string };

/** Saca de la lista el último pase que cumpla la condición y lo devuelve. */
const takeLast = (moves: Move[], match: (m: Move) => boolean) => {
  for (let i = moves.length - 1; i >= 0; i--) if (match(moves[i])) return moves.splice(i, 1)[0];
  return undefined;
};

/**
 * Armá tu pack: elegís cuántos burritos y los repartís entre tus gustos.
 * El pack siempre queda completo: lo que sacás de un gusto pasa a otro, y lo que sumás sale de otro.
 */
const PackBuilder = () => {
  const { t, lang } = useI18n();
  const { addItem, openCart } = useCart();
  const { data: stockMap, isLoading } = useProductStock();
  const [packSize, setPackSize] = useState(6);
  const [counts, setCounts] = useState<Record<string, number>>({});
  // Gusto que tocó la persona y los pases que hicimos mientras tanto: así + y − sobre un mismo gusto
  // se deshacen entre sí (lo que sacás vuelve de donde vino)
  const streak = useRef<{ id: string; moves: Move[] } | null>(null);
  // Gusto que acaba de recibir o ceder un burrito sin que lo toques: se resalta un instante
  const [flash, setFlash] = useState<{ id: string; n: number } | null>(null);
  const [announcement, setAnnouncement] = useState("");

  // Los gustos con stock arriba. La lista sólo cambia si un gusto se queda sin stock (o vuelve a tener),
  // así cada actualización del stock no reinicia lo que eligió la persona
  const forSale = useMemo(() => products.filter((p) => p.available), []);
  const sorted = isLoading ? forSale : withStockFirst(forSale, stockMap);
  const orderKey = sorted.map((p) => p.id).join(",");
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const items = useMemo(() => sorted, [orderKey]);
  const ids = useMemo(() => items.map((p) => p.id), [items]);
  const byId = useMemo(() => Object.fromEntries(items.map((p) => [p.id, p])) as Record<string, Product>, [items]);

  const stockOf = (id: string) => (isLoading ? 99 : getProductStock(byId[id], stockMap));
  const totalAvailable = ids.reduce((sum, id) => sum + stockOf(id), 0);

  // Al cambiar de pack (o cuando llega el stock) se vuelve a repartir parejo
  useEffect(() => {
    setCounts(distribute(packSize, ids, stockOf));
    streak.current = null;
    setFlash(null);
    setAnnouncement("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [packSize, isLoading, ids]);

  const units = (id: string) => counts[id] ?? 0;
  const hasRoom = (id: string) => units(id) < stockOf(id);
  const filled = ids.reduce((sum, id) => sum + units(id), 0);
  const complete = filled === packSize;
  const chosen = ids.filter((id) => units(id) > 0).map((id) => byId[id]);
  const total = chosen.reduce((sum, p) => sum + counts[p.id] * p.price, 0);
  const protein = chosen.reduce((sum, p) => sum + counts[p.id] * (p.nutrition?.protein ?? 0), 0);
  const proteinIsPartial = chosen.some((p) => !p.nutrition);

  const nameOf = (p: Product) => getProductI18n(p.id, lang, p).name;

  /** El gusto con menos burritos de la lista; en empate, el primero. */
  const fewest = (list: string[]) =>
    list.reduce<string | undefined>((best, k) => (best === undefined || units(k) < units(best) ? k : best), undefined);

  /** Los pases hechos desde que la persona empezó a tocar este gusto. */
  const movesFor = (id: string) => {
    if (streak.current?.id !== id) streak.current = { id, moves: [] };
    return streak.current.moves;
  };

  /** Pasa un burrito de un gusto a otro (el total no cambia) y avisa cuál fue el otro gusto. */
  const transfer = (from: string, to: string, other: string, message: string) => {
    setCounts({ ...counts, [from]: units(from) - 1, [to]: units(to) + 1 });
    setFlash((prev) => ({ id: other, n: (prev?.n ?? 0) + 1 }));
    // El espacio alternado hace que el lector de pantalla repita el aviso aunque el texto sea el mismo
    setAnnouncement((prev) => (prev.endsWith("\u00a0") ? message : `${message}\u00a0`));
  };

  const inc = (id: string) => {
    if (!hasRoom(id)) return;
    if (filled < packSize) {
      // Pack incompleto (no alcanzó el stock para llenarlo): sólo suma
      setCounts({ ...counts, [id]: units(id) + 1 });
      return;
    }
    const moves = movesFor(id);
    // Si recién le sacamos uno a este gusto, vuelve del que lo recibió. Si no, sale del gusto que menos
    // tiene (en empate, el de más abajo), así no se tocan los que venís sumando
    const undo = takeLast(moves, (m) => m.from === id && units(m.to) > 0);
    const donor = undo?.to ?? fewest([...ids].reverse().filter((k) => k !== id && units(k) > 0));
    if (!donor) return;
    if (!undo) moves.push({ from: donor, to: id });
    transfer(donor, id, donor, t("pack.takenFrom", { name: nameOf(byId[donor]) }));
  };

  const dec = (id: string) => {
    if (units(id) === 0) return;
    const moves = movesFor(id);
    // Si recién lo sumamos desde otro gusto, vuelve a ese. Si no, pasa al gusto del pack que menos tiene;
    // si no queda otro en el pack, al primero de la lista con stock
    const undo = takeLast(moves, (m) => m.to === id && hasRoom(m.from));
    const others = ids.filter((k) => k !== id && hasRoom(k));
    const inPack = others.filter((k) => units(k) > 0);
    const receiver = undo?.from ?? fewest(inPack.length > 0 ? inPack : others);
    if (!receiver) return;
    if (!undo) moves.push({ from: id, to: receiver });
    transfer(id, receiver, receiver, t("pack.movedTo", { name: nameOf(byId[receiver]) }));
  };

  const addPack = () => {
    chosen.forEach((p) =>
      addItem(
        {
          productId: p.id,
          productName: nameOf(p),
          size: SALE_SIZE,
          weight: weightFor(p),
          price: p.price,
          // Pollo palta va siempre con queso fresco: el stock se descuenta de esa variante
          variant: saleVariant(p)?.id,
        },
        counts[p.id]
      )
    );
    toast.success(t("pack.added"), { duration: 3500, action: { label: t("nav.cart"), onClick: openCart } });
  };

  const share = async () => {
    const lines = chosen.map((p) => `• ${counts[p.id]}× ${nameOf(p)}`).join("\n");
    const text = `${t("pack.shareText")} ${t("pack.units", { n: packSize })}\n${lines}\n${t("pack.totalLabel")}: ${formatPrice(total)}`;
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
                    <span className="block font-title text-5xl font-semibold leading-none md:text-6xl">{pack.size}</span>
                    <span className={`eyebrow mt-2 block text-[0.6rem] tracking-[0.2em] md:text-[0.65rem] ${selected ? "text-brand-bordo/70" : "text-brand-cream/60"}`}>
                      {t(pack.label)}
                    </span>
                  </button>
                );
              })}
            </div>

            <p className="eyebrow mb-4 mt-10 text-brand-cream/60">{t("pack.step2")}</p>
            <p className="sr-only" aria-live="polite">
              {announcement}
            </p>
            {/* Gustos: dos columnas de tres, los que tienen stock arriba */}
            <ul className="grid grid-cols-2 gap-2.5 md:gap-3">
              {items.map((p) => {
                const stock = stockOf(p.id);
                const count = units(p.id);
                const canTakeFromOthers = ids.some((k) => k !== p.id && units(k) > 0);
                const canGiveToOthers = ids.some((k) => k !== p.id && hasRoom(k));
                const name = nameOf(p);
                return (
                  <li
                    key={p.id}
                    className={`relative flex flex-col gap-3 rounded-2xl border p-3 transition-colors duration-300 md:p-4 ${
                      count > 0 ? "border-brand-cream/35 bg-brand-cream/[0.07]" : "border-brand-cream/15"
                    } ${stock === 0 ? "opacity-50" : ""}`}
                  >
                    {/* Se ilumina cuando le pasamos (o le sacamos) un burrito por otro gusto */}
                    {flash?.id === p.id && (
                      <motion.span
                        key={flash.n}
                        aria-hidden
                        initial={{ opacity: 1 }}
                        animate={{ opacity: 0 }}
                        transition={{ duration: 1.1, ease: "easeOut" }}
                        className="pointer-events-none absolute -inset-px rounded-2xl border-2 border-brand-cream bg-brand-cream/10"
                      />
                    )}
                    {/* En celu: foto arriba y nombre abajo; desde sm: foto a la izquierda */}
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-[auto_1fr] sm:gap-x-3">
                      <img
                        src={p.photo ?? p.image}
                        alt=""
                        loading="lazy"
                        className="h-11 w-11 shrink-0 rounded-xl bg-[#ececea] object-cover md:h-14 md:w-14"
                      />
                      <div className="min-w-0 self-center">
                        <p className="flex items-start gap-1.5 font-display text-[12px] font-bold uppercase leading-tight tracking-tight [overflow-wrap:anywhere] md:text-sm">
                          <span className={`mt-[0.3em] h-2 w-2 shrink-0 rounded-full ring-1 ring-brand-cream/60 ${COLORS[p.id] ?? "bg-brand-orange"}`} />
                          <span>{name}</span>
                        </p>
                        <p className="mt-1 text-[11px] text-brand-cream/60 md:text-xs">
                          {formatPrice(p.price)} {t("modal.each")}
                        </p>
                      </div>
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
                            disabled={count === 0 || !canGiveToOthers}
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
                <p className="font-title text-6xl font-normal leading-none tabular-nums md:text-7xl">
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
                        <span className="font-semibold tabular-nums">{counts[p.id]}×</span> {nameOf(p)}
                      </span>
                      <span className="shrink-0 tabular-nums text-brand-bordo/70">{formatPrice(counts[p.id] * p.price)}</span>
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-6 border-t border-brand-bordo/15 pt-5">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="eyebrow text-brand-bordo/60">{t("pack.totalLabel")}</span>
                  <span className="font-title text-3xl font-semibold tabular-nums">{formatPrice(total)}</span>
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
