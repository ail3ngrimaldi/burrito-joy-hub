import { useLayoutEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useI18n } from "@/contexts/I18nContext";
import { useMediaQuery } from "@/hooks/use-media-query";
import { scrollToId } from "@/lib/scroll";
import { LineReveal, ease } from "./home/motion";
import mitadIzquierda from "@/assets/hero/pollo-palta-izquierda.webp";
import mitadDerecha from "@/assets/hero/pollo-palta-derecha.webp";
import doodlePerra from "@/assets/brand/doodle-perra.svg";
import pollo1 from "@/assets/ingredients/pollo-1.webp";
import pollo2 from "@/assets/ingredients/pollo-2.webp";
import pollo3 from "@/assets/ingredients/pollo-3.webp";
import pollo4 from "@/assets/ingredients/pollo-4.webp";
import cebolla1 from "@/assets/ingredients/cebolla-1.webp";
import cebolla2 from "@/assets/ingredients/cebolla-2.webp";
import cebolla3 from "@/assets/ingredients/cebolla-3.webp";
import morron1 from "@/assets/ingredients/morron-1.webp";
import morron2 from "@/assets/ingredients/morron-2.webp";
import morron3 from "@/assets/ingredients/morron-3.webp";
import palta1 from "@/assets/ingredients/palta-1.webp";

/**
 * Ingredientes del pollo palta que "salen" del burrito y quedan de fondo.
 * Posiciones finales en % de la pantalla: d = desktop, m = mobile (null = no se muestra en mobile).
 * w = ancho en vw, r = rotación final, at = cuándo empieza a salir (0–1 del scroll del hero).
 */
type PiecePos = { x: number; y: number; w: number; r: number };
const PIECES: { src: string; at: number; d: PiecePos; m: PiecePos | null }[] = [
  { src: pollo1, at: 0.0, d: { x: 51, y: 27, w: 7, r: -14 }, m: { x: 13, y: 55, w: 14, r: -14 } },
  { src: morron2, at: 0.04, d: { x: 61, y: 21, w: 5.5, r: 22 }, m: { x: 58, y: 54, w: 11, r: 22 } },
  { src: palta1, at: 0.02, d: { x: 72, y: 23, w: 7.5, r: 12 }, m: { x: 36, y: 53, w: 15, r: 12 } },
  { src: cebolla2, at: 0.08, d: { x: 95, y: 28, w: 6.5, r: -28 }, m: { x: 94, y: 53, w: 12, r: -28 } },
  { src: morron1, at: 0.06, d: { x: 97, y: 50, w: 6, r: 30 }, m: { x: 6, y: 74, w: 12, r: 30 } },
  { src: pollo3, at: 0.1, d: { x: 95, y: 77, w: 6.5, r: 10 }, m: { x: 95, y: 84, w: 12, r: 10 } },
  { src: cebolla1, at: 0.05, d: { x: 83, y: 90, w: 7, r: -18 }, m: { x: 11, y: 96, w: 13, r: -18 } },
  { src: pollo2, at: 0.12, d: { x: 68, y: 91, w: 6, r: 16 }, m: { x: 72, y: 97, w: 11, r: 16 } },
  { src: morron3, at: 0.09, d: { x: 55, y: 88, w: 5, r: -20 }, m: { x: 40, y: 98, w: 10, r: -20 } },
  { src: cebolla3, at: 0.14, d: { x: 44, y: 73, w: 5, r: 24 }, m: null },
  { src: pollo4, at: 0.11, d: { x: 46, y: 40, w: 5, r: -8 }, m: null },
];

/** Tamaño del escenario y centro del burrito (en %), medidos en pantalla. */
interface Stage {
  w: number;
  h: number;
  ox: number;
  oy: number;
}

const Piece = ({
  src,
  at,
  pos,
  stage,
  progress,
}: {
  src: string;
  at: number;
  pos: PiecePos;
  stage: Stage;
  progress: MotionValue<number>;
}) => {
  const start = 0.06 + at;
  const end = start + 0.5;

  // Sale desde el centro del burrito hasta su lugar, girando y creciendo
  const x = useTransform(progress, [start, end], [((stage.ox - pos.x) / 100) * stage.w, 0]);
  const y = useTransform(progress, [start, end], [((stage.oy - pos.y) / 100) * stage.h, 0]);
  const scale = useTransform(progress, [start, end], [0.35, 1]);
  const rotate = useTransform(progress, [start, end], [0, pos.r]);
  const opacity = useTransform(progress, [start, start + 0.12], [0, 1]);
  // Una vez afuera, cada pieza se desplaza un poquito distinto (profundidad)
  const drift = useTransform(progress, [end, 1], [0, -10 - at * 90]);

  return (
    <div className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${pos.x}%`, top: `${pos.y}%`, width: `${pos.w}vw` }}>
      <motion.div style={{ x, y, scale, rotate, opacity }}>
        <motion.img
          src={src}
          alt=""
          aria-hidden
          draggable={false}
          style={{ y: drift }}
          className="h-auto w-full select-none drop-shadow-[0_10px_12px_rgba(40,0,0,0.35)]"
        />
      </motion.div>
    </div>
  );
};

/** Sello redondo con texto circular y la perrita del logo. */
const Stamp = ({ text, rotate }: { text: string; rotate: MotionValue<number> }) => (
  <motion.div
    style={{ rotate }}
    className="relative h-24 w-24 rounded-full bg-brand-orange text-brand-cream shadow-[0_12px_30px_-10px_rgba(0,0,0,0.5)] md:h-32 md:w-32"
  >
    <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden>
      <defs>
        <path id="stamp-circle" d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0" />
      </defs>
      <text className="fill-current font-sans text-[8.6px] font-semibold uppercase tracking-[0.18em]">
        <textPath href="#stamp-circle">{text.repeat(2)}</textPath>
      </text>
    </svg>
    <img src={doodlePerra} alt="" aria-hidden className="absolute left-1/2 top-1/2 w-[44%] -translate-x-1/2 -translate-y-1/2" />
  </motion.div>
);

/**
 * Hero: un pollo palta entero que, al bajar, se abre en dos mitades
 * mientras sus ingredientes salen y quedan de fondo. Todo despacio y sin zoom.
 */
const HeroSection = () => {
  const { t } = useI18n();
  const desktop = useMediaQuery("(min-width: 1024px)");
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const burritoRef = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<Stage>({ w: 1440, h: 900, ox: 68, oy: 54 });

  // Medimos dónde quedó el burrito para que los ingredientes salgan exactamente de su centro
  useLayoutEffect(() => {
    const stageEl = stageRef.current;
    const burritoEl = burritoRef.current;
    if (!stageEl || !burritoEl) return;
    const measure = () => {
      const st = stageEl.getBoundingClientRect();
      const b = burritoEl.getBoundingClientRect();
      if (!st.width || !st.height) return;
      setStage({
        w: st.width,
        h: st.height,
        ox: ((b.left + b.width / 2 - st.left) / st.width) * 100,
        oy: ((b.top + b.height / 2 - st.top) / st.height) * 100,
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(stageEl);
    ro.observe(burritoEl);
    return () => ro.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 70, damping: 24, mass: 0.7 });
  const still = useMotionValue(1);
  const p = reduceMotion ? still : smooth;

  // Las dos mitades se separan
  const leftX = useTransform(p, [0, 0.7], ["0%", desktop ? "-11%" : "-9%"]);
  const leftY = useTransform(p, [0, 0.7], ["0%", "-8%"]);
  const leftR = useTransform(p, [0, 0.7], [0, -7]);
  const rightX = useTransform(p, [0, 0.7], ["0%", desktop ? "9%" : "7%"]);
  const rightY = useTransform(p, [0, 0.7], ["0%", "7%"]);
  const rightR = useTransform(p, [0, 0.7], [0, 5]);
  const shadowScale = useTransform(p, [0, 0.7], [1, 1.25]);
  const stampRotate = useTransform(p, [0, 1], [-8, 40]);
  const hintOpacity = useTransform(p, [0, 0.25], [1, 0]);

  const stats = [
    { value: t("hero.stat1.value"), label: t("hero.stat1.label") },
    { value: t("hero.stat2.value"), label: t("hero.stat2.label") },
    { value: t("hero.stat3.value"), label: t("hero.stat3.label") },
  ];

  return (
    <section ref={ref} id="inicio" className="relative h-[150vh] bg-brand-bordo text-brand-cream lg:h-[185vh]">
      <div ref={stageRef} className="sticky top-0 h-[100svh] overflow-hidden">
        {/* Ingredientes (fondo) */}
        <div aria-hidden className="absolute inset-0">
          {PIECES.map((piece, i) => {
            const pos = desktop ? piece.d : piece.m;
            if (!pos) return null;
            return <Piece key={i} src={piece.src} at={piece.at} pos={pos} stage={stage} progress={p} />;
          })}
        </div>

        {/* Burrito en dos mitades */}
        <div
          ref={burritoRef}
          className="absolute bottom-[7%] left-1/2 w-[84vw] max-w-[520px] -translate-x-1/2 lg:bottom-auto lg:left-[68%] lg:top-[54%] lg:w-[min(48vw,820px)] lg:max-w-none lg:-translate-y-1/2"
        >
          {/* Luz suave detrás del burrito */}
          <div
            aria-hidden
            className="pointer-events-none absolute -inset-[35%] -z-10 rounded-full bg-[radial-gradient(closest-side,rgba(189,79,3,0.35),transparent)]"
          />
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.4, delay: 0.3, ease }}
            className="relative"
          >
            <motion.div
              aria-hidden
              style={{ scaleX: shadowScale }}
              className="studio-shadow absolute -bottom-[6%] left-[8%] h-[16%] w-[84%] opacity-80"
            />
            <motion.img
              src={mitadIzquierda}
              alt=""
              aria-hidden
              draggable={false}
              style={{ x: leftX, y: leftY, rotate: leftR }}
              className="relative h-auto w-full select-none"
            />
            <motion.img
              src={mitadDerecha}
              alt="Burrito de pollo palta cortado a la mitad: pollo, morrón, cebolla y palta"
              draggable={false}
              style={{ x: rightX, y: rightY, rotate: rightR }}
              className="absolute inset-0 h-auto w-full select-none"
            />
            <div className="absolute -top-[14%] right-[2%] lg:-top-[10%] lg:right-[6%]">
              <Stamp text={t("hero.badge")} rotate={stampRotate} />
            </div>
          </motion.div>
        </div>

        {/* Texto */}
        <div className="relative z-20 mx-auto flex h-full max-w-[1400px] flex-col px-5 pt-[112px] md:px-8 lg:justify-center lg:pt-24">
          <div className="max-w-[34rem] lg:max-w-[44vw] xl:max-w-[40rem]">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease }}
              className="eyebrow mb-4 flex items-center gap-2 text-brand-cream/75 lg:mb-6"
            >
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-brand-mustard" />
              {t("hero.eyebrow")}
            </motion.p>
            <h1 className="font-display font-extrabold uppercase leading-[0.9] tracking-[-0.02em] text-[clamp(2.4rem,5.1vw,5.2rem)]">
              <LineReveal className="text-brand-cream">{t("hero.title.line1")}</LineReveal>
              <LineReveal delay={0.1} className="text-brand-mustard">
                {t("hero.title.line2")}
              </LineReveal>
            </h1>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.35, ease }}
            >
              <p className="mt-5 max-w-md text-[0.95rem] leading-relaxed text-brand-cream/75 lg:mt-7 lg:text-lg">
                {t("hero.subtitle")}
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 lg:mt-9">
                <button
                  onClick={() => scrollToId("productos")}
                  className="group inline-flex items-center gap-2 rounded-full bg-brand-orange py-3 pl-6 pr-4 text-sm font-semibold text-brand-cream transition-colors hover:bg-brand-cream hover:text-brand-bordo"
                >
                  {t("hero.cta")}
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:rotate-45" />
                </button>
                <button
                  onClick={() => scrollToId("pack")}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-cream/80 underline-offset-4 hover:text-brand-cream hover:underline"
                >
                  {t("hero.cta2")} <ArrowDown className="h-3.5 w-3.5" />
                </button>
              </div>
              <dl className="mt-12 hidden max-w-md grid-cols-3 gap-4 border-t border-brand-cream/15 pt-5 lg:grid">
                {stats.map((s) => (
                  <div key={s.label}>
                    <dt className="sr-only">{s.label}</dt>
                    <dd className="font-display text-xl font-bold tracking-tight lg:text-3xl">{s.value}</dd>
                    <dd className="eyebrow mt-1 text-brand-cream/55">{s.label}</dd>
                  </div>
                ))}
              </dl>
            </motion.div>
          </div>
        </div>

        {/* Línea inferior */}
        <div className="absolute inset-x-0 bottom-0 z-20 hidden lg:block">
          <div className="eyebrow mx-auto flex max-w-[1400px] items-center justify-between px-8 pb-5 pr-24 text-brand-cream/45">
            <span>{t("hero.footer.left")}</span>
            <motion.span style={{ opacity: hintOpacity }} className="flex items-center gap-2 text-brand-cream/70">
              {t("hero.footer.center")} <ArrowDown className="h-3.5 w-3.5" />
            </motion.span>
            <span>{t("hero.footer.right")}</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
