import { useRef } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";
import { useI18n } from "@/contexts/I18nContext";

const wrap = (min: number, max: number, v: number) => {
  const range = max - min;
  return ((((v - min) % range) + range) % range) + min;
};

/** Fila de texto infinita cuya velocidad y dirección reaccionan al scroll. */
const VelocityRow = ({
  items,
  baseVelocity,
  className,
}: {
  items: string[];
  baseVelocity: number;
  className?: string;
}) => {
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { damping: 50, stiffness: 400 });
  const velocityFactor = useTransform(smoothVelocity, [0, 1000], [0, 4], { clamp: false });
  const skew = useTransform(smoothVelocity, [-2000, 2000], [8, -8]);
  const x = useTransform(baseX, (v) => `${wrap(-25, 0, v)}%`);
  const direction = useRef(1);

  useAnimationFrame((_, delta) => {
    let moveBy = direction.current * baseVelocity * (delta / 1000);
    const f = velocityFactor.get();
    if (f < 0) direction.current = -1;
    else if (f > 0) direction.current = 1;
    moveBy += direction.current * moveBy * f;
    baseX.set(baseX.get() + moveBy);
  });

  const content = items.map((item, i) => (
    <span key={i} className="flex items-center">
      <span>{item}</span>
      <span className="mx-6 md:mx-10 text-brand-mustard">✦</span>
    </span>
  ));

  return (
    <div className="overflow-hidden whitespace-nowrap flex">
      <motion.div style={{ x, skewX: skew }} className={`flex whitespace-nowrap ${className ?? ""}`}>
        {[0, 1, 2, 3].map((k) => (
          <span key={k} className="flex">
            {content}
          </span>
        ))}
      </motion.div>
    </div>
  );
};

const Marquee = () => {
  const { t } = useI18n();
  const items = [t("marquee.1"), t("marquee.2"), t("marquee.3"), t("marquee.4"), t("marquee.5")];

  return (
    <section aria-hidden className="relative z-10 bg-brand-bordo py-6 md:py-8 -rotate-[1.5deg] -mt-6 -mb-6 shadow-2xl">
      <VelocityRow
        items={items}
        baseVelocity={-2.5}
        className="font-display font-bold uppercase text-brand-cream text-3xl md:text-6xl tracking-tight"
      />
      <VelocityRow
        items={items}
        baseVelocity={2.5}
        className="mt-2 font-serif uppercase text-brand-cream/50 text-2xl md:text-4xl"
      />
    </section>
  );
};

export default Marquee;
