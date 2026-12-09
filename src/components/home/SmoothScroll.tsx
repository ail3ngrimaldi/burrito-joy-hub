import { useEffect } from "react";
import Lenis from "lenis";
import { prefersReducedMotion, setLenis } from "@/lib/scroll";

/**
 * Scroll suave (Lenis) mientras la home está montada.
 * Configurado para acompañar la rueda sin "flotar" demasiado: menos inercia = menos mareo.
 */
const SmoothScroll = () => {
  useEffect(() => {
    if (prefersReducedMotion()) return;

    const lenis = new Lenis({
      lerp: 0.12,
      smoothWheel: true,
      wheelMultiplier: 1,
    });
    setLenis(lenis);

    let frame = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    };
    frame = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(frame);
      lenis.destroy();
      setLenis(null);
    };
  }, []);

  return null;
};

export default SmoothScroll;
