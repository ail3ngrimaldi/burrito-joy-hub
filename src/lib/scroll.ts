import type Lenis from "lenis";

let lenisInstance: Lenis | null = null;
let lockCount = 0;

export const setLenis = (lenis: Lenis | null) => {
  lenisInstance = lenis;
};

export const getLenis = () => lenisInstance;

/** Alto del navbar fijo, para que las secciones no queden tapadas. */
const HEADER_OFFSET = 88;

/**
 * Scroll suave hacia una sección por id (usa Lenis si está activo).
 * Al bajar el navbar se esconde, así que solo dejamos margen cuando se sube.
 */
export const scrollToId = (id: string) => {
  const el = document.getElementById(id);
  if (!el) return;
  const targetTop = el.getBoundingClientRect().top + window.scrollY;
  const offset = targetTop > window.scrollY + 1 ? 0 : HEADER_OFFSET;
  if (lenisInstance) {
    lenisInstance.scrollTo(el, { offset: -offset, duration: 1.4 });
  } else {
    window.scrollTo({ top: targetTop - offset, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }
};

export const scrollToTop = () => {
  if (lenisInstance) lenisInstance.scrollTo(0, { duration: 1.4 });
  else window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
};

/**
 * Bloquea el scroll de la página (modales, carrito). Admite varios bloqueos a la vez.
 * Los paneles que sí deben scrollear llevan el atributo data-lenis-prevent.
 */
export const lockScroll = () => {
  lockCount += 1;
  if (lockCount > 1) return;
  if (lenisInstance) lenisInstance.stop();
  document.documentElement.style.overflow = "hidden";
};

export const unlockScroll = () => {
  lockCount = Math.max(0, lockCount - 1);
  if (lockCount > 0) return;
  if (lenisInstance) lenisInstance.start();
  document.documentElement.style.overflow = "";
};

export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
