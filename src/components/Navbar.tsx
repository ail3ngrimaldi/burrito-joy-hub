import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { useI18n } from "@/contexts/I18nContext";
import { scrollToId } from "@/lib/scroll";
import LanguageToggle from "./LanguageToggle";
import logoCream from "@/assets/brand/wordmark-cream.png";
import logoOrange from "@/assets/brand/wordmark-orange.png";

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [onHero, setOnHero] = useState(true);
  const { t } = useI18n();
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setHidden(y > prev && y > 240 && !isMenuOpen);
    const hero = document.getElementById("inicio");
    setOnHero(hero ? hero.getBoundingClientRect().bottom > 72 : y < 80);
  });

  const go = (id: string) => {
    scrollToId(id);
    setIsMenuOpen(false);
  };

  const links = [
    { id: "productos", label: t("nav.menu") },
    { id: "como-funciona", label: t("nav.how") },
    { id: "dulcinea", label: t("nav.dulcinea") },
    { id: "propuesta", label: t("nav.faq") },
  ];

  const dark = onHero && !isMenuOpen;

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: hidden ? -100 : 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-500 ${
        dark ? "bg-transparent" : "bg-background/85 backdrop-blur-md shadow-[0_1px_0_hsl(var(--border))]"
      }`}
    >
      <div className="container mx-auto px-6 md:px-8">
        <div className="max-w-6xl mx-auto flex items-center justify-between h-16 md:h-20">
          <a
            href="/"
            className="relative h-10 md:h-12 w-16 md:w-[4.5rem] hover:rotate-[-6deg] transition-transform duration-300"
            aria-label="Los Burritos de Dulcinea"
          >
            <img
              src={logoCream}
              alt=""
              className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-500 ${dark ? "opacity-100" : "opacity-0"}`}
            />
            <img
              src={logoOrange}
              alt=""
              className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-500 ${dark ? "opacity-0" : "opacity-100"}`}
            />
          </a>

          <nav className="hidden md:flex items-center gap-8">
            {links.map((l) => (
              <button
                key={l.id}
                onClick={() => go(l.id)}
                className={`group relative font-display text-xs uppercase tracking-[0.2em] transition-colors ${
                  dark ? "text-brand-cream/80 hover:text-brand-cream" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {l.label}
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

          <div className={`md:hidden flex items-center gap-3 ${dark ? "text-brand-cream" : "text-foreground"}`}>
            <LanguageToggle />
            <button
              className="p-2"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label={isMenuOpen ? t("nav.closeMenu") : t("nav.openMenu")}
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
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
              className="md:hidden overflow-hidden"
            >
              <nav className="flex flex-col gap-5 py-8 border-t border-border">
                {links.map((l, i) => (
                  <motion.button
                    key={l.id}
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.05 * i + 0.1 }}
                    onClick={() => go(l.id)}
                    className="text-left font-serif text-4xl text-foreground"
                  >
                    {l.label}
                  </motion.button>
                ))}
                <Button variant="hero" size="lg" onClick={() => go("productos")} className="w-full mt-2">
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
