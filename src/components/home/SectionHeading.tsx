import type { ReactNode } from "react";
import { HandUnderline, LineReveal, Reveal } from "./motion";

interface SectionHeadingProps {
  eyebrow: string;
  line1: string;
  line2?: string;
  /** Frase en letra manuscrita debajo del título (subrayada a mano) */
  hand?: string;
  /** light = sobre fondo manteca · dark = sobre fondo bordo o marrón */
  tone?: "light" | "dark";
  /** Texto o elemento que acompaña al título a la derecha (desktop) */
  aside?: ReactNode;
  align?: "left" | "center";
  size?: "xl" | "lg";
  as?: "h1" | "h2";
  className?: string;
}

/**
 * Encabezado de sección: título fino en mayúscula (Le Jour Serif → Italiana)
 * en dos líneas, la segunda en color, con detalles chicos y frases a mano.
 */
const SectionHeading = ({
  eyebrow,
  line1,
  line2,
  hand,
  tone = "light",
  aside,
  align = "left",
  size = "xl",
  as: Tag = "h2",
  className = "",
}: SectionHeadingProps) => {
  const dark = tone === "dark";
  const centered = align === "center";

  return (
    <div
      className={`flex flex-col gap-6 md:gap-10 ${
        centered ? "items-center text-center" : "lg:flex-row lg:items-end lg:justify-between"
      } ${className}`}
    >
      <div className={centered ? "max-w-[78rem]" : "max-w-[64rem]"}>
        <Reveal y={12}>
          <p className={`eyebrow mb-5 ${dark ? "text-brand-mustard" : "text-brand-orange"}`}>{eyebrow}</p>
        </Reveal>
        <Tag className={size === "xl" ? "heading-xl" : "heading-lg"}>
          <LineReveal className={dark ? "text-brand-cream" : "text-foreground"}>{line1}</LineReveal>
          {line2 && (
            <LineReveal delay={0.08} className={dark ? "text-brand-mustard" : "text-brand-orange"}>
              {line2}
            </LineReveal>
          )}
        </Tag>
        {hand && (
          <Reveal delay={0.25} className="relative mt-5 inline-block md:mt-7">
            <span className={`font-hand text-2xl md:text-3xl ${dark ? "text-brand-cream" : "text-brand-orange"}`}>{hand}</span>
            <HandUnderline className="absolute -bottom-2 left-0 h-3 w-full text-brand-mustard" />
          </Reveal>
        )}
      </div>
      {aside && (
        <Reveal delay={0.15} className={`${centered ? "max-w-xl" : "max-w-md lg:max-w-sm lg:shrink-0 lg:pb-2"} ${dark ? "text-brand-cream/75" : "text-muted-foreground"}`}>
          {aside}
        </Reveal>
      )}
    </div>
  );
};

export default SectionHeading;
