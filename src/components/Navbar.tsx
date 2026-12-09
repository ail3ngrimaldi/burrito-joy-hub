import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useI18n } from "@/contexts/I18nContext";
import { useCart } from "@/contexts/CartContext";
import { scrollToId, scrollToTop } from "@/lib/scroll";
import LanguageToggle from "./LanguageToggle";
import BrandLogo from "./brand/BrandLogo";
import TopBar from "./home/TopBar";

const SECTIONS = [
  { id: "productos", key: "nav.menu" },
  { id: "pack", key: "nav.pack" },
  { id: "como-se-prepara", key: "nav.prep" },
  { id: "opiniones", key: "nav.reviews" },
  { id: "dulcinea", key: "nav.dulcinea" },
] as const;

/** Navbar fijo al estilo Sanoa: logo, secciones, idioma y "Tu carrito", con la barra de stock debajo. */
const Navbar = () => {
  const { t } = useI18n();
  const { totalItems, openCart } = useCart();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [active, setActive] = useState<string | null>(null);

  // Marca la sección que está en el centro de la pantalla
  useEffect(() => {
    const els = SECTIONS.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[];
    if (!els.length) return;
    // Fuera de estas secciones (bento, preguntas, cierre) no queda ninguna marcada
    const visible = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) =>
          entry.isIntersecting ? visible.add(entry.target.id) : visible.delete(entry.target.id)
        );
        setActive(SECTIONS.find((s) => visible.has(s.id))?.id ?? null);
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const go = (id: string) => {
    setIsMenuOpen(false);
    // Esperamos a que se cierre el menú mobile antes de scrollear
    window.setTimeout(() => scrollToId(id), isMenuOpen ? 220 : 0);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="bg-brand-bordo text-brand-cream">
        <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-6 px-4 md:px-8">
          <button
            onClick={() => {
              setIsMenuOpen(false);
              scrollToTop();
            }}
            className="shrink-0 transition-transform duration-300 hover:-rotate-3"
            aria-label="Los Burritos de Dulcinea"
          >
            <BrandLogo className="h-9 w-auto text-brand-cream" />
          </button>

          <nav className="hidden lg:flex items-center gap-7" aria-label="Secciones">
            {SECTIONS.map((s) => (
              <button
                key={s.id}
                onClick={() => go(s.id)}
                className={`relative py-1 text-sm transition-colors ${
                  active === s.id ? "text-brand-cream" : "text-brand-cream/70 hover:text-brand-cream"
                }`}
              >
                {t(s.key)}
                <span
                  className={`absolute -bottom-0.5 left-0 h-[2px] w-full origin-left rounded-full bg-brand-mustard transition-transform duration-500 ${
                    active === s.id ? "scale-x-100" : "scale-x-0"
                  }`}
                />
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3 md:gap-5">
            <div className="hidden sm:block">
              <LanguageToggle />
            </div>
            <button
              onClick={openCart}
              className="group flex items-center gap-2 rounded-full border border-brand-cream/30 p-1.5 text-sm font-medium sm:py-2 sm:pl-4 sm:pr-2 transition-colors hover:border-brand-cream hover:bg-brand-cream hover:text-brand-bordo"
              aria-label={`${t("nav.cart")} (${totalItems})`}
            >
              <span className="hidden sm:inline">{t("nav.cart")}</span>
              <span
                className={`flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 text-xs font-semibold tabular-nums transition-colors ${
                  totalItems > 0 ? "bg-brand-orange text-brand-cream" : "bg-brand-cream/15"
                }`}
              >
                {totalItems > 0 ? totalItems : <ShoppingBag className="h-3.5 w-3.5" />}
              </span>
            </button>
            <button
              className="lg:hidden -mr-1 p-2"
              onClick={() => setIsMenuOpen((v) => !v)}
              aria-expanded={isMenuOpen}
              aria-label={isMenuOpen ? t("nav.closeMenu") : t("nav.openMenu")}
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {isMenuOpen && (
            <motion.nav
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="lg:hidden overflow-hidden border-t border-brand-cream/10"
            >
              <div className="flex flex-col gap-1 px-4 py-6">
                {SECTIONS.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => go(s.id)}
                    className="py-2 text-left font-display text-3xl font-extrabold uppercase tracking-tight text-brand-cream"
                  >
                    {t(s.key)}
                  </button>
                ))}
                <div className="mt-4 sm:hidden">
                  <LanguageToggle />
                </div>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
      <TopBar />
    </header>
  );
};

export default Navbar;
