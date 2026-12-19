import { useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/contexts/I18nContext";
import { useMediaQuery } from "@/hooks/use-media-query";
import { scrollToId } from "@/lib/scroll";
import { ease } from "./home/motion";
import mitadIzquierda from "@/assets/hero/pollo-palta-izquierda.webp";
import mitadDerecha from "@/assets/hero/pollo-palta-derecha.webp";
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
 * Capas de profundidad del parallax: cuanto más "cerca", más grande, más rápido
 * y más desenfocada (como la profundidad de campo de una foto).
 */
const DEPTH = {
  back: { drift: 70, blur: 1.5, pointer: 8, z: "z-0" },
  mid: { drift: 170, blur: 0, pointer: 20, z: "z-[5]" },
  front: { drift: 380, blur: 3, pointer: 40, z: "z-20" },
} as const;
type Depth = keyof typeof DEPTH;

/** Posición final en % de la pantalla, ancho en vw y rotación final. */
type Pos = { x: number; y: number; w: number; r: number };

/**
 * Ingredientes del pollo palta que salen del burrito y quedan alrededor.
 * d = desktop, m = celular (null = no se muestra). at = cuánto se demora en salir.
 */
const PIECES: { src: string; depth: Depth; at: number; d: Pos | null; m: Pos | null }[] = [
  // Fondo
  { src: cebolla3, depth: "back", at: 0.02, d: { x: 10, y: 16, w: 4, r: -20 }, m: { x: 12, y: 14, w: 9, r: -20 } },
  { src: pollo4, depth: "back", at: 0.06, d: { x: 36, y: 12, w: 3.6, r: 18 }, m: { x: 50, y: 11, w: 8, r: 18 } },
  { src: morron3, depth: "back", at: 0.04, d: { x: 66, y: 10, w: 3.4, r: -30 }, m: { x: 86, y: 17, w: 8, r: -30 } },
  { src: cebolla1, depth: "back", at: 0.08, d: { x: 91, y: 70, w: 4.2, r: 24 }, m: { x: 80, y: 79, w: 9, r: 24 } },
  { src: pollo2, depth: "back", at: 0.1, d: { x: 20, y: 87, w: 3.8, r: -12 }, m: { x: 24, y: 90, w: 8, r: -12 } },
  // Medio
  { src: pollo1, depth: "mid", at: 0.06, d: { x: 13, y: 41, w: 6.5, r: -14 }, m: { x: 24, y: 26, w: 14, r: -14 } },
  { src: palta1, depth: "mid", at: 0, d: { x: 84, y: 22, w: 7.5, r: 12 }, m: { x: 76, y: 27, w: 15, r: 12 } },
  { src: morron1, depth: "mid", at: 0.04, d: { x: 89, y: 47, w: 6, r: 30 }, m: { x: 12, y: 75, w: 12, r: 30 } },
  { src: cebolla2, depth: "mid", at: 0.08, d: { x: 45, y: 90, w: 6, r: -24 }, m: { x: 54, y: 83, w: 12, r: -24 } },
  { src: pollo3, depth: "mid", at: 0.1, d: { x: 77, y: 88, w: 6.5, r: 8 }, m: { x: 88, y: 93, w: 13, r: 8 } },
  { src: morron2, depth: "mid", at: 0.12, d: { x: 21, y: 66, w: 5.5, r: 22 }, m: null },
  // Adelante (más grandes y fuera de foco)
  { src: palta1, depth: "front", at: 0.06, d: { x: 5, y: 84, w: 11, r: -18 }, m: { x: 8, y: 99, w: 22, r: -18 } },
  { src: morron2, depth: "front", at: 0.1, d: { x: 95, y: 17, w: 9, r: 40 }, m: { x: 96, y: 8, w: 18, r: 40 } },
  { src: pollo2, depth: "front", at: 0.14, d: { x: 62, y: 104, w: 10, r: 20 }, m: { x: 62, y: 108, w: 20, r: 20 } },
];

/** Centro final del burrito (en % del escenario) y de dónde arranca. */
const BURRITO = {
  desktop: { from: { x: 71, y: 54 }, to: { x: 50, y: 52 }, scale: 1.12 },
  mobile: { from: { x: 50, y: 73 }, to: { x: 50, y: 50 }, scale: 1.1 },
};

const Piece = ({
  src,
  depth,
  at,
  pos,
  origin,
  stage,
  progress,
}: {
  src: string;
  depth: Depth;
  at: number;
  pos: Pos;
  origin: { x: number; y: number };
  stage: { w: number; h: number };
  progress: MotionValue<number>;
}) => {
  const start = 0.2 + at;
  const end = start + 0.38;
  const d = DEPTH[depth];

  // Sale del centro del burrito hasta su lugar, girando y creciendo
  const x = useTransform(progress, [start, end], [((origin.x - pos.x) / 100) * stage.w, 0]);
  const y = useTransform(progress, [start, end], [((origin.y - pos.y) / 100) * stage.h, 0]);
  const scale = useTransform(progress, [start, end], [0.3, 1]);
  const rotate = useTransform(progress, [start, end], [0, pos.r]);
  const opacity = useTransform(progress, [start, start + 0.1], [0, 1]);
  // Parallax: cada capa sigue subiendo a su propia velocidad
  const drift = useTransform(progress, [0.45, 1], [0, -d.drift]);

  return (
    <div
      className="absolute -translate-x-1/2 -translate-y-1/2"
      style={{ left: `${pos.x}%`, top: `${pos.y}%`, width: `${pos.w}vw` }}
    >
      <motion.div style={{ x, y, scale, rotate, opacity }}>
        <motion.img
          src={src}
          alt=""
          aria-hidden
          draggable={false}
          style={{ y: drift, filter: d.blur ? `blur(${d.blur}px)` : undefined }}
          className="h-auto w-full select-none drop-shadow-[0_12px_14px_rgba(70,20,0,0.35)]"
        />
      </motion.div>
    </div>
  );
};

/** Capa que se corre apenas con el mouse (más cuanto más cerca está). */
const PointerLayer = ({
  depth,
  px,
  py,
  children,
}: {
  depth: Depth;
  px: MotionValue<number>;
  py: MotionValue<number>;
  children: ReactNode;
}) => {
  const k = DEPTH[depth].pointer;
  const x = useTransform(px, (v) => v * -k);
  const y = useTransform(py, (v) => v * -k);
  return (
    <motion.div aria-hidden style={{ x, y }} className={`pointer-events-none absolute inset-0 ${DEPTH[depth].z}`}>
      {children}
    </motion.div>
  );
};

/**
 * Inicio: fondo naranja con el título fino de la marca. Al bajar, el texto se va,
 * el pollo palta viaja al centro y se abre en dos, y sus ingredientes salen
 * y quedan flotando en tres capas de profundidad.
 */
const HeroSection = () => {
  const { t } = useI18n();
  const desktop = useMediaQuery("(min-width: 1024px)");
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState({ w: 1440, h: 900 });

  // Medimos el escenario para que los ingredientes salgan justo del centro del burrito
  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      if (r.width && r.height) setStage({ w: r.width, h: r.height });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 70, damping: 24, mass: 0.7 });
  const still = useMotionValue(0);
  const p = reduceMotion ? still : smooth;

  const layout = desktop ? BURRITO.desktop : BURRITO.mobile;

  // Texto: se despide primero
  const textOpacity = useTransform(p, [0, 0.22], [1, 0]);
  const textY = useTransform(p, [0, 0.3], [0, -120]);
  const hintOpacity = useTransform(p, [0, 0.05], [1, 0]);

  // Burrito: viaja al centro, crece un poco y se abre en dos mitades
  const bx = useTransform(p, [0, 0.42], [((layout.from.x - layout.to.x) / 100) * stage.w, 0]);
  const by = useTransform(p, [0, 0.42], [((layout.from.y - layout.to.y) / 100) * stage.h, 0]);
  const bScale = useTransform(p, [0, 0.42], [1, layout.scale]);
  const bDrift = useTransform(p, [0.45, 1], [0, -60]);
  const leftX = useTransform(p, [0.12, 0.62], ["0%", desktop ? "-13%" : "-10%"]);
  const leftY = useTransform(p, [0.12, 0.62], ["0%", "-9%"]);
  const leftR = useTransform(p, [0.12, 0.62], [0, -8]);
  const rightX = useTransform(p, [0.12, 0.62], ["0%", desktop ? "11%" : "8%"]);
  const rightY = useTransform(p, [0.12, 0.62], ["0%", "8%"]);
  const rightR = useTransform(p, [0.12, 0.62], [0, 6]);
  const shadowScale = useTransform(p, [0.12, 0.62], [1, 1.3]);

  // Mouse: las capas se corren apenas (solo desktop)
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const px = useSpring(mx, { stiffness: 60, damping: 20 });
  const py = useSpring(my, { stiffness: 60, damping: 20 });
  const handlePointer = (e: PointerEvent<HTMLDivElement>) => {
    if (!desktop || reduceMotion || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };

  const stats = [
    { value: t("hero.stat1.value"), label: t("hero.stat1.label") },
    { value: t("hero.stat2.value"), label: t("hero.stat2.label") },
    { value: t("hero.stat3.value"), label: t("hero.stat3.label") },
  ];

  const pieces = (depth: Depth) =>
    PIECES.filter((piece) => piece.depth === depth).map((piece, i) => {
      const pos = desktop ? piece.d : piece.m;
      if (!pos) return null;
      return (
        <Piece
          key={`${depth}-${i}`}
          src={piece.src}
          depth={depth}
          at={piece.at}
          pos={pos}
          origin={layout.to}
          stage={stage}
          progress={p}
        />
      );
    });

  return (
    <section ref={ref} id="inicio" className="relative h-[220vh] bg-brand-orange lg:h-[260vh]">
      <div
        ref={stageRef}
        onPointerMove={handlePointer}
        className="grain sticky top-0 h-[100svh] overflow-hidden"
      >
        {/* Ingredientes de fondo y del medio */}
        <PointerLayer depth="back" px={px} py={py}>
          {pieces("back")}
        </PointerLayer>
        <PointerLayer depth="mid" px={px} py={py}>
          {pieces("mid")}
        </PointerLayer>

        {/* Burrito en dos mitades */}
        <div
          className="absolute z-10 w-[86vw] max-w-[460px] -translate-x-1/2 -translate-y-1/2 lg:w-[min(42vw,740px)] lg:max-w-none"
          style={{ left: `${layout.to.x}%`, top: `${layout.to.y}%` }}
        >
          <motion.div style={{ x: bx, y: by, scale: bScale }}>
            <motion.div style={{ y: bDrift }}>
              <motion.div
                initial={{ opacity: 0, y: 50, rotate: -8 }}
                animate={{ opacity: 1, y: 0, rotate: 0 }}
                transition={{ duration: 1.5, delay: 0.35, ease }}
              >
                <motion.div
                  animate={reduceMotion ? undefined : { y: [0, -10, 0] }}
                  transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 1.9 }}
                  className="relative"
                >
                  <motion.div
                    aria-hidden
                    style={{ scaleX: shadowScale }}
                    className="absolute -bottom-[7%] left-[8%] h-[16%] w-[84%] rounded-full bg-[radial-gradient(closest-side,rgba(110,2,4,0.45),transparent)]"
                  />
                  <motion.img
                    src={mitadIzquierda}
                    alt=""
                    aria-hidden
                    draggable={false}
                    style={{ x: leftX, y: leftY, rotate: leftR }}
                    className="relative h-auto w-full select-none drop-shadow-[0_30px_40px_rgba(110,2,4,0.35)]"
                  />
                  <motion.img
                    src={mitadDerecha}
                    alt="Burrito de pollo palta cortado a la mitad: pollo, morrón, cebolla y palta"
                    draggable={false}
                    style={{ x: rightX, y: rightY, rotate: rightR }}
                    className="absolute inset-0 h-auto w-full select-none drop-shadow-[0_30px_40px_rgba(110,2,4,0.35)]"
                  />
                </motion.div>
              </motion.div>
            </motion.div>
          </motion.div>
        </div>

        {/* Ingredientes de adelante, fuera de foco */}
        <PointerLayer depth="front" px={px} py={py}>
          {pieces("front")}
        </PointerLayer>

        {/* Texto */}
        <motion.div
          style={{ opacity: textOpacity, y: textY }}
          className="relative z-30 mx-auto flex h-full max-w-[1400px] flex-col px-5 pt-24 md:px-8 lg:justify-center lg:pt-16"
        >
          <div className="max-w-[36rem] lg:max-w-[40vw] xl:max-w-[38rem]">
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.1, ease }}
              className="eyebrow mb-5 text-brand-cream/85 lg:mb-7"
            >
              {t("hero.eyebrow")}
            </motion.p>
            <h1 className="font-title text-[clamp(2.9rem,5.8vw,5.8rem)] font-semibold uppercase leading-[0.92] tracking-[-0.01em] text-brand-cream">
              {[t("hero.title.line1"), t("hero.title.line2"), t("hero.title.line3")].map((line, i) => (
                <span key={i} className="-mb-[0.06em] -mt-[0.18em] block overflow-hidden pb-[0.06em] pt-[0.18em]">
                  <motion.span
                    className={`block ${i === 2 ? "text-brand-bordo" : ""}`}
                    initial={{ y: "115%" }}
                    animate={{ y: 0 }}
                    transition={{ duration: 1.1, delay: 0.2 + i * 0.13, ease }}
                  >
                    {line}
                  </motion.span>
                </span>
              ))}
            </h1>
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.7, ease }}
            >
              <p className="mt-6 hidden max-w-md text-lg leading-relaxed text-brand-cream/85 md:block lg:mt-8">
                {t("hero.subtitle")}
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3 lg:mt-9">
                <Button variant="cream" size="lg" className="lg:h-14 lg:px-10" onClick={() => scrollToId("productos")}>
                  {t("hero.cta")}
                </Button>
                <Button variant="creamOutline" size="lg" className="lg:h-14 lg:px-10" onClick={() => scrollToId("pack")}>
                  {t("hero.cta2")}
                </Button>
              </div>
              <dl className="mt-8 grid max-w-md grid-cols-3 gap-4 border-t border-brand-cream/30 pt-5 lg:mt-12">
                {stats.map((s) => (
                  <div key={s.label}>
                    <dt className="sr-only">{s.label}</dt>
                    <dd className="whitespace-nowrap font-title text-[1.6rem] font-semibold leading-none text-brand-cream lg:text-[2rem]">{s.value}</dd>
                    <dd className="eyebrow mt-2 text-[0.6rem] tracking-[0.22em] text-brand-cream/75 lg:text-[0.65rem]">{s.label}</dd>
                  </div>
                ))}
              </dl>
            </motion.div>
          </div>
        </motion.div>

        {/* Indicador de scroll */}
        <motion.div
          style={{ opacity: hintOpacity }}
          className="pointer-events-none absolute inset-x-0 bottom-4 z-30 flex flex-col items-center gap-2 lg:bottom-5 lg:gap-3"
        >
          <span className="font-hand text-xl text-brand-cream lg:text-2xl">{t("hero.scroll")}</span>
          <span className="relative h-8 w-px overflow-hidden bg-brand-cream/30 lg:h-10">
            <motion.span
              className="absolute left-0 top-0 h-4 w-px bg-brand-cream"
              animate={{ y: [-16, 40] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            />
          </span>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;
