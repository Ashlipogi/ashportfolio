import { useLayoutEffect, useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import './PortfolioIntro.css';

interface IntroProps {
  lightsOn: boolean;
  onFinish: () => void;
}

export default function PortfolioIntro({ lightsOn, onFinish }: IntroProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const mark = useRef<HTMLImageElement>(null);
  const percentage = useRef<HTMLSpanElement>(null);
  const progress = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const overlay = dialog.current!;
    const logo = mark.current!;
    const target = document.querySelector<HTMLImageElement>('.nav-logo');
    const portrait = document.querySelector<HTMLImageElement>('.hero-portrait');
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!target || !portrait || motion.matches || window.scrollY > 0) {
      onFinish();
      return;
    }

    overlay.showModal();
    // Never keep the page inert if the animation is interrupted or frames are suspended.
    const fallback = window.setTimeout(onFinish, 7000);
    const animations: Animation[] = [];
    let frame = 0;
    let timer = 0;
    let ready = false;
    let disposed = false;

    const animate = (element: Element, frames: Keyframe[], duration: number, delay = 0, easing = 'cubic-bezier(.22,.68,.26,1)') => {
      const effect = element.animate(frames, { duration, delay, easing, fill: element === logo ? 'both' : 'backwards' });
      animations.push(effect);
      return effect;
    };

    function reveal() {
      // Both rectangles use viewport coordinates, including the responsive navigation gutters.
      const from = logo.getBoundingClientRect();
      const to = target.getBoundingClientRect();
      const x = to.left + to.width / 2 - from.left - from.width / 2;
      const y = to.top + to.height / 2 - from.top - from.height / 2;
      const glide = animate(logo, [
        { transform: 'none' },
        { transform: `translate(${x}px,${y}px) scale(${to.width / from.width})` },
      ], 1350, 0, 'cubic-bezier(.38,0,.35,1)');
      animate(target, [{ opacity: 0 }, { opacity: 0 }], 1350);
      overlay.classList.add('is-departing');
      window.addEventListener('resize', onFinish);

      // Animate the SVG text, leaving the outer wordmark's scroll parallax independent.
      const word = document.querySelector('.hero-wordmark text');
      if (word) animate(word, [
        { transform: 'translateY(-165px)', opacity: 0 },
        { transform: 'translateY(0)', opacity: 1 },
      ], 1580, 925);
      animate(portrait, [{ opacity: 0 }, { opacity: 1 }], 1630, 1120);

      const drop = (element: Element, distance: number, delay: number) => animate(element, [
        { transform: `translateY(${distance}px)`, opacity: 0 },
        { transform: 'translateY(0)', opacity: 1 },
      ], 1100, delay);
      const controls = document.querySelectorAll<HTMLButtonElement>('.nav-row button');
      Array.from(controls).filter(button => button.offsetWidth && !button.contains(target))
        .forEach((button, i) => drop(button, -33, 1020 + i * 108));
      const copy = document.querySelectorAll<HTMLElement>('.hero-content');
      Array.from(copy).filter(box => box.offsetWidth).forEach((box, column) => {
        Array.from(box.children).forEach((item, i) => drop(item, 26, 1210 + 140 * column + 135 * i));
      });

      glide.onfinish = () => {
        if (!disposed) overlay.close();
      };
      timer = window.setTimeout(onFinish, 3100);
    }

    const started = performance.now();
    Promise.allSettled([
      logo.decode?.(), portrait.decode?.(),
      document.fonts?.load('700 48px Orbitron'), document.fonts?.load('600 14px "Space Grotesk"'),
    ]).then(() => { ready = true; });

    function count(time: number) {
      const elapsed = Math.max(0, time - started);
      const t = Math.min(elapsed / 2180, 1);
      const complete = t === 1 && (ready || elapsed >= 3500);
      const value = complete ? 100 : Math.floor(97 * (0.48 * t + 0.52 * t * t * (3 - 2 * t)));
      percentage.current!.textContent = value + '%';
      progress.current!.style.transform = `scaleX(${value / 100})`;
      if (complete) timer = window.setTimeout(reveal, 120);
      else frame = requestAnimationFrame(count);
    }

    frame = requestAnimationFrame(count);
    motion.addEventListener('change', onFinish);
    window.addEventListener('hashchange', onFinish);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      window.clearTimeout(fallback);
      window.removeEventListener('resize', onFinish);
      motion.removeEventListener('change', onFinish);
      window.removeEventListener('hashchange', onFinish);
      animations.forEach(animation => animation.cancel());
      overlay.close();
    };
  }, [onFinish]);

  return (
    <dialog ref={dialog} className="portfolio-intro" aria-label="Loading AshDev portfolio" onCancel={onFinish}>
      <div className="intro-surface" />
      <img ref={mark} className="intro-logo" src={lightsOn ? '/imgs/Logo-Black.svg' : '/imgs/Logo-White.svg'}
        width="980" height="626" alt="AshDev" fetchPriority="high" />
      <div className="intro-guides" aria-hidden="true">
        <div className="intro-corners"><i /><i /><i /><i /></div>
        <div className="intro-meter">
          Loading
          <span className="intro-track"><span ref={progress} /></span>
          <span ref={percentage} className="intro-count">0%</span>
        </div>
      </div>
      <button type="button" aria-label="Skip intro" onClick={onFinish}>Skip <ArrowUpRight size={16} /></button>
    </dialog>
  );
}
