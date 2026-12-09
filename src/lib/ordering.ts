import { products } from "@/config/site";
import type { ProductStockMap } from "@/hooks/useProductStock";

// Argentina no usa horario de verano: UTC-3 todo el año
const AR_OFFSET_MS = -3 * 60 * 60 * 1000;
const CUTOFF_WEEKDAY = 4; // jueves
const CUTOFF_HOUR = 18; // 18 h

/**
 * Próximo cierre de pedidos (jueves 18 h, hora de Argentina) y la fecha de entrega (viernes siguiente).
 */
export const getNextCutoff = (now: Date = new Date()) => {
  // "Reloj de pared" de Argentina usando los getters UTC
  const nowAr = new Date(now.getTime() + AR_OFFSET_MS);
  const daysUntil = (CUTOFF_WEEKDAY - nowAr.getUTCDay() + 7) % 7;
  const cutoffAr = new Date(
    Date.UTC(nowAr.getUTCFullYear(), nowAr.getUTCMonth(), nowAr.getUTCDate() + daysUntil, CUTOFF_HOUR, 0, 0)
  );
  if (cutoffAr.getTime() <= nowAr.getTime()) {
    cutoffAr.setUTCDate(cutoffAr.getUTCDate() + 7);
  }
  const deliveryAr = new Date(cutoffAr.getTime() + 24 * 60 * 60 * 1000);
  const pad = (n: number) => String(n).padStart(2, "0");

  return {
    cutoff: new Date(cutoffAr.getTime() - AR_OFFSET_MS),
    deliveryLabel: `${pad(deliveryAr.getUTCDate())}/${pad(deliveryAr.getUTCMonth() + 1)}`,
  };
};

/** Divide una cantidad de milisegundos en días, horas, minutos y segundos. */
export const splitDuration = (ms: number) => {
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    d: Math.floor(total / 86400),
    h: Math.floor((total % 86400) / 3600),
    m: Math.floor((total % 3600) / 60),
    s: total % 60,
  };
};

/** Claves de stock de un producto (los que tienen variantes guardan el stock por variante). */
export const stockKeysFor = (productId: string) => {
  const product = products.find((p) => p.id === productId);
  if (product?.variants?.length) return product.variants.map((v) => `${productId}-${v.id}`);
  return [productId];
};

/** Total de burritos disponibles de la carta actual (todas las variantes y tamaños). */
export const getTotalStock = (stockMap: ProductStockMap | undefined) => {
  if (!stockMap) return 0;
  return products.reduce((sum, product) => {
    if (!product.available) return sum;
    return (
      sum +
      stockKeysFor(product.id).reduce((acc, key) => {
        const sizes = stockMap[key];
        if (!sizes) return acc;
        return acc + Object.values(sizes).reduce<number>((a, q) => a + Math.max(0, q ?? 0), 0);
      }, 0)
    );
  }, 0);
};

export const formatPrice = (n: number) => `$${n.toLocaleString("es-AR")}`;

/** ¿Queda stock de este producto en algún tamaño/variante? */
export const productHasStock = (productId: string, stockMap: ProductStockMap | undefined) =>
  stockKeysFor(productId).some((key) => {
    const sizes = stockMap?.[key];
    return !!sizes && Object.values(sizes).some((q) => (q ?? 0) > 0);
  });

/** Versión corta de un tag promocional para mostrar como etiqueta ("✨ Nueva receta: …" → "✨ Nueva receta"). */
export const shortTag = (text: string) => text.split(":")[0].replace(/!+$/, "").trim();
