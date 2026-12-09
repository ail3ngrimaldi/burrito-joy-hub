import type { ReactNode } from "react";
import { LineReveal, Reveal } from "./motion";

interface SectionHeadingProps {
  /** Ej: "01 / la carta" */
  eyebrow: string;
  line1: string;
  line2?: string;
  /** light = sobre fondo manteca · dark = sobre fondo bordo */
  tone?: "light" | "dark";
  /** Texto o elemento que acompaña al título a la derecha (desktop) */
  aside?: ReactNode;
  align?: "left" | "center";
  size?: "xl" | "lg";
  as?: "h1" | "h2";
  className?: string;
}

/** Encabezado de sección al estilo Sanoa: número + título en dos líneas (la segunda en color). */
const SectionHeading = ({
  eyebrow,
  line1,
  line2,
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
      <div className={centered ? "max-w-4xl" : "max-w-[60rem]"}>
        <Reveal y={12}>
          <p className={`eyebrow mb-5 flex items-center gap-2 ${centered ? "justify-center" : ""} ${dark ? "text-brand-cream/70" : "text-brand-orange"}`}>
            <span className={`inline-block h-1.5 w-1.5 rounded-full ${dark ? "bg-brand-mustard" : "bg-brand-orange"}`} />
            {eyebrow}
          </p>
        </Reveal>
        <Tag className={size === "xl" ? "heading-xl" : "heading-lg"}>
          <LineReveal className={dark ? "text-brand-cream" : "text-foreground"}>{line1}</LineReveal>
          {line2 && (
            <LineReveal delay={0.08} className={dark ? "text-brand-mustard" : "text-brand-orange"}>
              {line2}
            </LineReveal>
          )}
        </Tag>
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
