import { ArrowUp, Instagram } from "lucide-react";
import { useI18n } from "@/contexts/I18nContext";
import type { TranslationKey } from "@/i18n/translations";
import { siteConfig } from "@/config/site";
import { scrollToId, scrollToTop } from "@/lib/scroll";
import BrandLogo from "./brand/BrandLogo";
import { WhatsAppIcon, whatsappLink } from "./FloatingWhatsApp";
import doodlePerra from "@/assets/brand/doodle-perra.svg";

const LINKS: { id: string; label: TranslationKey }[] = [
  { id: "productos", label: "nav.menu" },
  { id: "pack", label: "nav.pack" },
  { id: "como-funciona", label: "nav.how" },
  { id: "opiniones", label: "nav.reviews" },
  { id: "dulcinea", label: "nav.dulcinea" },
  { id: "faq", label: "nav.faq" },
];

const Footer = () => {
  const { t } = useI18n();

  return (
    <footer className="bg-brand-brown text-brand-cream">
      <div className="mx-auto max-w-[1400px] px-5 pt-20 md:px-8 md:pt-24">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <button onClick={scrollToTop} aria-label={t("footer.backToTop")} className="block">
              <BrandLogo className="h-20 w-auto text-brand-cream md:h-24" />
            </button>
            <p className="eyebrow mt-6 text-brand-cream/70">{t("footer.tagline")}</p>
            <p className="mt-1.5 text-sm text-brand-cream/55">{t("footer.location")}</p>
          </div>

          <nav className="md:col-span-4" aria-label="Footer">
            <ul className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
              {LINKS.map((link) => (
                <li key={link.id}>
                  <button
                    onClick={() => scrollToId(link.id)}
                    className="font-display text-xs uppercase tracking-[0.2em] text-brand-cream/75 transition-colors hover:text-brand-cream"
                  >
                    {t(link.label)}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-start gap-3 md:col-span-3 md:justify-end">
            <a
              href={siteConfig.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-brand-cream/20 transition-colors hover:border-brand-cream hover:bg-brand-cream hover:text-brand-brown"
            >
              <Instagram className="h-[18px] w-[18px]" />
            </a>
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-brand-cream/20 transition-colors hover:border-brand-cream hover:bg-brand-cream hover:text-brand-brown"
            >
              <WhatsAppIcon className="h-[18px] w-[18px]" />
            </a>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-brand-cream/15 py-6 text-xs text-brand-cream/50 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-3">
            <img src={doodlePerra} alt="" aria-hidden className="h-7 w-auto opacity-80" />
            {t("footer.copyright", { year: new Date().getFullYear() })}
          </p>
          <button
            onClick={scrollToTop}
            className="inline-flex items-center gap-1.5 self-start transition-colors hover:text-brand-cream sm:self-auto"
          >
            {t("footer.backToTop")}
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
