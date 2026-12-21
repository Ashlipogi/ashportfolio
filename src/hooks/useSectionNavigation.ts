import { useCallback, useEffect, useRef } from 'react';

export function useSectionNavigation() {
  const cancel = useRef<() => void>();

  const navigate = useCallback((id: string, instant = false) => {
    const section = document.getElementById(id);
    if (!section) return;
    cancel.current?.();

    const controller = new AbortController();
    let frame = 0;
    let timer = 0;
    const align = () => section.scrollIntoView({ block: 'start', behavior: 'instant' });
    const observer = new ResizeObserver(align);
    const stop = () => {
      controller.abort();
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      observer.disconnect();
    };
    cancel.current = stop;
    for (const event of ['wheel', 'touchstart', 'pointerdown', 'keydown', 'hashchange']) {
      window.addEventListener(event, stop, { passive: true, signal: controller.signal });
    }

    function settle() {
      align();
      // Keep the destination aligned if an earlier lazy section finishes loading late.
      for (let prev = section.previousElementSibling; prev; prev = prev.previousElementSibling) {
        observer.observe(prev);
      }
      timer = window.setTimeout(stop, 3000);
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (instant || reduced.matches) {
      settle();
      return;
    }

    const offset = parseFloat(getComputedStyle(section).scrollMarginTop) || 0;
    const start = performance.now();
    const duration = Math.min(1350, 680 + Math.abs(section.getBoundingClientRect().top) * 0.2);
    let progress = 0;
    function step(time: number) {
      const t = Math.max(0, (time - start) / duration);
      if (t >= 1 || reduced.matches) {
        settle();
        return;
      }
      // The distance changes as placeholders expand. Ease over the remaining distance.
      const next = t * t * (3 - 2 * t);
      const distance = section.getBoundingClientRect().top - offset;
      window.scrollBy(0, distance * (next - progress) / (1 - progress));
      progress = next;
      frame = requestAnimationFrame(step);
    }
    frame = requestAnimationFrame(step);
  }, []);

  useEffect(() => () => cancel.current?.(), []);
  return navigate;
}
