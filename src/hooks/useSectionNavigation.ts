import { useCallback, useEffect, useRef } from 'react';

export function useSectionNavigation() {
  const cancel = useRef<() => void>();

  const navigate = useCallback((id: string, instant = false, restoredTop?: number) => {
    const section = document.getElementById(id);
    if (!section) return;
    cancel.current?.();

    const controller = new AbortController();
    let frame = 0;
    let timer = 0;
    const align = () => {
      if (restoredTop === undefined) {
        section.scrollIntoView({ block: 'start', behavior: 'instant' });
        return;
      }
      // Keep part of the placeholder in view so the section loads even after a deep scroll.
      const rect = section.getBoundingClientRect();
      const top = restoredTop + rect.height > 0 ? restoredTop : window.innerHeight / 2 - rect.height;
      if (Math.abs(rect.top - top) >= 1) {
        window.scrollBy({ top: rect.top - top, behavior: 'instant' });
      }
    };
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
      if (restoredTop !== undefined) {
        observer.observe(section);
        // A browser can restore its old pixel offset after the initial layout.
        // Reconcile that scroll until the first user input or the end of loading.
        window.addEventListener('scroll', align, { passive: true, signal: controller.signal });
      }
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
