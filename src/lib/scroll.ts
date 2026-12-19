import type Lenis from "lenis";

let lenisInstance: Lenis | null = null;
let lockCount = 0;

export const setLenis = (lenis: Lenis | null) => {
  lenisInstance = lenis;
};

export const getLenis = () => lenisInstance;

/**
 * Alto de la barra del navbar (siempre visible), para que las secciones no queden tapadas.
 * Se mide la barra y no el header entero, que crece mientras el menú del celu está abierto.
 */
const headerOffset = () => document.querySelector("[data-nav-bar]")?.getBoundingClientRect().height ?? 80;

/** Scroll suave hacia una sección por id (usa Lenis si está activo): la sección arranca justo debajo del navbar. */
export const scrollToId = (id: string) => {
  const el = document.getElementById(id);
  if (!el) return;
  const targetTop = el.getBoundingClientRect().top + window.scrollY;
  const offset = headerOffset();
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
