import { useState, useEffect, useRef } from 'react';
import { Github, Linkedin } from 'lucide-react';

interface HeroProps {
  lightsOn: boolean;
  onNavigate: (id: string) => void;
}

const names = ['John Ashley\nVillanueva'];
const titles = ['Web\nDeveloper', 'WordPress\nDeveloper', 'Front-End\nDeveloper', 'YOOtheme Pro\nSpecialist'];

function useTypedHeading(words: string[], active: boolean, firstDelay: number) {
  const [text, setText] = useState(words[0]);

  useEffect(() => {
    if (!active) {
      setText(words[0]);
      return;
    }

    let index = 0;
    let length = words[0].length;
    let deleting = true;
    const tick = () => {
      const word = words[index];
      length += deleting ? -1 : 1;
      setText(word.slice(0, length));
      let delay = deleting ? 75 : 135;

      if (length === 0) {
        deleting = false;
        index = (index + 1) % words.length;
        delay = 450;
      } else if (length === word.length) {
        deleting = true;
        delay = words.length === 1 ? 8000 : 4000;
      }
      timer = window.setTimeout(tick, delay);
    };

    let timer = window.setTimeout(tick, firstDelay);
    return () => window.clearTimeout(timer);
  }, [active, firstDelay, words]);

  return text;
}

const Hero = ({ lightsOn, onNavigate }: HeroProps) => {
  const heroRef = useRef<HTMLElement>(null);
  const [animateHeadings, setAnimateHeadings] = useState(false);
  const nameText = useTypedHeading(names, animateHeadings, 14000);
  const text = useTypedHeading(titles, animateHeadings, 9500);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    const sync = () => setAnimateHeadings(visible && !motion.matches);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }, { threshold: 0.3 });

    observer.observe(heroRef.current!);
    motion.addEventListener('change', sync);
    return () => {
      observer.disconnect();
      motion.removeEventListener('change', sync);
    };
  }, []);

  const [specialty, role] = text.split('\n');
  const workLabel = (
    <p className="hero-intro-text striped-label relative z-10 text-gray-300 max-[359px]:text-[0.65rem]">
      Currently working at Getmilk
    </p>
  );

  const roleHeading = (
    <div className="hero-role text-white">
      {specialty}
      {role !== undefined && <><br /><span className="outlined-role">{role}</span></>}
      <span aria-hidden className="animate-cursor-blink">|</span>
    </div>
  );

  const [firstName, lastName] = nameText.split('\n');
  const nameHeading = (
    <h1 className="hero-name text-white" aria-label="John Ashley Villanueva">
      {firstName}
      {lastName !== undefined && <><br /><span className="outlined-name">{lastName}</span></>}
      <span aria-hidden className="animate-cursor-blink">|</span>
    </h1>
  );

  return (
<section

  id="hero"
  ref={heroRef}
  className="hero-section scroll-mt-24 min-h-screen flex items-center justify-center relative max-[959px]:h-[800px] max-[959px]:min-h-0 max-[640px]:h-[900px] max-[959px]:overflow-hidden"
>

  <div className="site-container relative z-20">
    <svg aria-hidden="true" className="hero-wordmark text-white" viewBox="0 0 1000 160">
      <text x="0" y="137" textLength="1000" lengthAdjust="spacingAndGlyphs" fill="currentColor">
        PORTFOLIO
      </text>
    </svg>
    <img
      className="hero-portrait"
      src={lightsOn ? "/imgs/Ashley-White-Color.optimized.webp" : "/imgs/Ashley-Black-Color.optimized.webp"}
      alt="John Ashley Villanueva"
      width="1122"
      height="1402"
      fetchPriority="high"
    />

        {/* Desktop Layout */}
        <div className="hidden min-[960px]:block">
          {/* Left Side Content */}
  <div className="absolute left-[var(--site-gutter)] bottom-[9%] z-20 max-w-md">
            <div className="hero-content text-left space-y-3">

              {workLabel}
              
              <div>
                <p className="hero-intro-text text-lg text-gray-400 mb-1">Hey there! I'm</p>
              {nameHeading}

              </div>
              
              {/* CHANGED: new tagline */}
              <p className="text-gray-400 text-sm leading-relaxed max-w-xs">
                Building responsive, client-focused websites with <strong className="text-white">WordPress</strong>,{' '}
                <strong className="text-white">YOOtheme Pro</strong>, and clean code.
              </p>
            </div>
          </div>

          {/* Right Side Content */}
          <div className="absolute right-[var(--site-gutter)] bottom-[9%] z-20 w-full max-w-sm">
            <div className="hero-content text-right space-y-3">

              <div className="space-y-1">
                {roleHeading}
                {/* CHANGED: new description */}
                <div className="space-y-1 text-sm text-gray-400">
                  <p>Web Developer at <strong className="text-white">Getmilk</strong></p>
                  <p>BS in <strong className="text-white">Information Technology</strong></p>
                </div>
              </div>
              
              <div className="flex justify-end gap-3">
                <button 
                  onClick={() => onNavigate('projects')}
                  className="site-button site-button-primary h-12 px-6 shadow-lg shadow-black/20"
                >
                  View My Work
                </button>
                <a
                  href="/Villanueva, John Ashley D. CV2.pdf"
                  download
                  className="site-button site-button-secondary h-12 px-6"
                >
                  Download CV
                </a>
              </div>
              
<div className="flex items-center justify-end gap-3 mt-4">
  <a
    href="https://github.com/Ashlipogi"
    target="_blank"
    rel="noopener noreferrer"
    className="site-icon-button"
    aria-label="GitHub"
  >
    <Github className="h-5 w-5" />
  </a>

  <a
    href="https://www.linkedin.com/in/john-ashley-villanueva-29b607265"
    target="_blank"
    rel="noopener noreferrer"
    className="site-icon-button"
    aria-label="LinkedIn"
  >
    <Linkedin className="h-5 w-5" />
  </a>
</div>

            </div>
          </div>
        </div>

        {/* Mobile Layout */}
        <div className="hero-content relative z-10 isolate min-[960px]:hidden min-h-[760px] max-[640px]:min-h-[900px] flex flex-col items-center justify-end text-center space-y-3 pb-12 pt-28">
          {/* Status Badge */}
          {workLabel}
          
          {/* Name and Introduction */}
          <div className="relative z-10 space-y-1">
            <div>
              <p className="hero-intro-text text-sm text-gray-400 mb-1">Hey there! I'm</p>
            {nameHeading}

            </div>
            
            {/* Animated Title */}
            {roleHeading}
            
            {/* CHANGED: new description */}
            <div className="space-y-1 px-4 text-sm text-gray-400">
              <p>Web Developer at <strong className="text-white">Getmilk</strong></p>
              <p>BS in <strong className="text-white">Information Technology</strong></p>
            </div>
          </div>
          
          {/* Action Buttons */}
          <div className="relative z-10 flex justify-center gap-3 max-[640px]:w-full max-[640px]:flex-col">
            <button 
              onClick={() => onNavigate('projects')}
              className="site-button site-button-primary h-12 px-6 shadow-lg shadow-black/20 max-[640px]:w-full"
            >
              View My Work
            </button>
            <a
              href="/Villanueva, John Ashley D. CV2.pdf"
              download
              className="site-button site-button-secondary h-12 px-6 max-[640px]:w-full"
            >
              Download CV
            </a>
          </div>
          
<div className="relative z-10 flex items-center justify-center gap-3 mt-5">
  <a
    href="https://github.com/Ashlipogi"
    target="_blank"
    rel="noopener noreferrer"
    className="site-icon-button"
    aria-label="GitHub"
  >
    <Github className="h-5 w-5" />
  </a>

  <a
    href="https://www.linkedin.com/in/john-ashley-villanueva-29b607265"
    target="_blank"
    rel="noopener noreferrer"
    className="site-icon-button"
    aria-label="LinkedIn"
  >
    <Linkedin className="h-5 w-5" />
  </a>
</div>
        </div>
      </div>

    </section>
  );
};

export default Hero;
