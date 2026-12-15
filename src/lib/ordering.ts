import { SALE_SIZE, burritoWeight, customWeights, type Product } from "@/config/site";
import { getStockForProduct, type ProductStockMap } from "@/hooks/useProductStock";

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

/** Variantes que se venden hoy (las discontinuadas quedan solo para leer pedidos viejos en el panel). */
export const activeVariants = (product: Product) => (product.variants ?? []).filter((v) => !v.discontinued);

/** Variante con la que se vende el gusto: pollo palta va siempre con queso fresco. */
export const saleVariant = (product: Product) => activeVariants(product)[0];

/** Clave del stock: los gustos con variante lo guardan por variante (ej: "mexican-chicken-cheddar"). */
export const stockKeyFor = (product: Product) => {
  const variant = saleVariant(product);
  return variant ? `${product.id}-${variant.id}` : product.id;
};

/** Burritos a la venta de un gusto (se vende un solo tamaño). */
export const getProductStock = (product: Product, stockMap: ProductStockMap | undefined) =>
  getStockForProduct(stockMap, stockKeyFor(product), SALE_SIZE);

/** ¿Queda stock de este gusto? */
export const productHasStock = (product: Product, stockMap: ProductStockMap | undefined) =>
  getProductStock(product, stockMap) > 0;

/** Los gustos que se pueden comprar van primero; dentro de cada grupo se respeta el orden de la carta. */
export const withStockFirst = (list: Product[], stockMap: ProductStockMap | undefined) => {
  const forSale = (p: Product) => (p.available && productHasStock(p, stockMap) ? 1 : 0);
  return [...list].sort((a, b) => forSale(b) - forSale(a));
};

/** Peso del burrito (algún gusto puede tener uno propio). */
export const weightFor = (product: Product) => customWeights[product.id] ?? burritoWeight;

export const formatPrice = (n: number) => `$${n.toLocaleString("es-AR")}`;

/** Versión corta de un tag promocional para mostrar como etiqueta ("✨ Nueva receta: …" → "✨ Nueva receta"). */
export const shortTag = (text: string) => text.split(":")[0].replace(/!+$/, "").trim();
