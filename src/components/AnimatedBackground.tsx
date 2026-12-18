import { useEffect, useRef } from 'react';

export default function AnimatedBackground() {
  const background = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = background.current;
    if (!layer) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;

    const paint = () => {
      frame = 0;
      // Use distance scrolled so loading more cards never shifts the lights.
      const distance = window.scrollY / Math.max(window.innerHeight, 1);
      const amount = window.innerWidth < 960 ? 0.45 : 1;
      layer.style.setProperty('--cool-offset', `${-22 * amount * Math.sin(distance * 1.35)}vh`);
      layer.style.setProperty('--warm-offset', `${-29 * amount * Math.sin(distance * 0.83)}vh`);
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };

    const stop = () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(frame);
      frame = 0;
    };

    const syncMotion = () => {
      stop();
      if (reduced.matches) {
        layer.style.removeProperty('--cool-offset');
        layer.style.removeProperty('--warm-offset');
        return;
      }
      paint();
      window.addEventListener('scroll', schedule, { passive: true });
      window.addEventListener('resize', schedule);
    };

    syncMotion();
    reduced.addEventListener('change', syncMotion);
    return () => {
      stop();
      reduced.removeEventListener('change', syncMotion);
    };
  }, []);

  return <div ref={background} className="portfolio-background" aria-hidden="true" />;
}
