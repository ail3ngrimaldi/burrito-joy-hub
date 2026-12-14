import { useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/contexts/I18nContext";
import type { TranslationKey } from "@/i18n/translations";
import { scrollToId, scrollToTop } from "@/lib/scroll";
import LanguageToggle from "./LanguageToggle";
import BrandLogo from "./brand/BrandLogo";

const LINKS: { id: string; key: TranslationKey }[] = [
  { id: "productos", key: "nav.menu" },
  { id: "pack", key: "nav.pack" },
  { id: "como-funciona", key: "nav.how" },
  { id: "dulcinea", key: "nav.dulcinea" },
  { id: "faq", key: "nav.faq" },
];

/**
 * Navbar: transparente sobre el inicio y con fondo al bajar.
 * Se esconde cuando bajás y vuelve a aparecer cuando subís. El carrito es el botón flotante.
 */
const Navbar = () => {
  const { t } = useI18n();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [onHero, setOnHero] = useState(true);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setHidden(y > prev && y > 240 && !isMenuOpen);
    const hero = document.getElementById("inicio");
    setOnHero(hero ? hero.getBoundingClientRect().bottom > 72 : y < 80);
  });

  const go = (id: string) => {
    setIsMenuOpen(false);
    // Esperamos a que se cierre el menú mobile antes de scrollear
    window.setTimeout(() => scrollToId(id), isMenuOpen ? 220 : 0);
  };

  const dark = onHero && !isMenuOpen;

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: hidden ? -100 : 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${
        dark ? "bg-transparent" : "bg-background/90 shadow-[0_1px_0_hsl(var(--border))] backdrop-blur-md"
      }`}
    >
      <div className="mx-auto max-w-[1400px] px-5 md:px-8">
        <div className="flex h-16 items-center justify-between md:h-20">
          <button
            onClick={() => {
              setIsMenuOpen(false);
              scrollToTop();
            }}
            className={`shrink-0 transition-[color,transform] duration-500 hover:-rotate-6 ${dark ? "text-brand-cream" : "text-brand-orange"}`}
            aria-label="Los Burritos de Dulcinea"
          >
            <BrandLogo className="h-9 w-auto md:h-11" />
          </button>

          <nav className="hidden items-center gap-7 lg:flex xl:gap-9" aria-label="Secciones">
            {LINKS.map((l) => (
              <button
                key={l.id}
                onClick={() => go(l.id)}
                className={`group relative font-display text-xs uppercase tracking-[0.2em] transition-colors ${
                  dark ? "text-brand-cream/80 hover:text-brand-cream" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t(l.key)}
                <span className="absolute -bottom-1 left-0 h-px w-full origin-left scale-x-0 bg-current transition-transform duration-300 group-hover:scale-x-100" />
              </button>
            ))}
            <div className={dark ? "text-brand-cream" : ""}>
              <LanguageToggle />
            </div>
            <Button variant={dark ? "cream" : "hero"} size="sm" onClick={() => go("productos")}>
              {t("nav.order")}
            </Button>
          </nav>

          <div className={`flex items-center gap-3 lg:hidden ${dark ? "text-brand-cream" : "text-foreground"}`}>
            <LanguageToggle />
            <button
              className="-mr-1 p-2"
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
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden lg:hidden"
            >
              <nav className="flex flex-col gap-4 border-t border-border py-8">
                {LINKS.map((l, i) => (
                  <motion.button
                    key={l.id}
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.05 * i + 0.1 }}
                    onClick={() => go(l.id)}
                    className="text-left font-title text-4xl font-semibold uppercase text-foreground"
                  >
                    {t(l.key)}
                  </motion.button>
                ))}
                <Button variant="hero" size="lg" onClick={() => go("productos")} className="mt-3 w-full">
                  {t("nav.orderNow")}
                </Button>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.header>
  );
};

export default Navbar;
