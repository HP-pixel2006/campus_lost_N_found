import { useEffect, useRef } from 'react';
import Lenis from 'lenis';

/** Buttery smooth inertial scrolling for the landing page. */
export default function useLenis(enabled = true) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (!enabled) return;
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    let rafId: number;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    // modals/drawers need native scroll back
    const stop = () => lenis.stop();
    const start = () => lenis.start();
    window.addEventListener('clf:modal-open', stop);
    window.addEventListener('clf:modal-close', start);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
      window.removeEventListener('clf:modal-open', stop);
      window.removeEventListener('clf:modal-close', start);
    };
  }, [enabled]);

  return lenisRef;
}

export function scrollToSection(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
}
