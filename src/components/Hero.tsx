import { lazy, Suspense, useState, useEffect, useRef } from 'react';
import { Github, Linkedin } from 'lucide-react';

const Aurora = lazy(() => import('./Aura'));

const HERO_AURORA_COLOR_STOPS = ["#000000", "#888888", "#333333"];

interface HeroProps {
  lightsOn: boolean;
}

const Hero = ({ lightsOn }: HeroProps) => {
  const [nameText, setNameText] = useState('John Ashley\nVillanueva');
  const [text, setText] = useState('Web Developer');
  const heroRef = useRef<HTMLElement>(null);
  const heroInViewRef = useRef(false);
  const [visible, setVisible] = useState(false);
  const [auroraReady, setAuroraReady] = useState(false);

  useEffect(() => {
    if (!visible || auroraReady) return;
    const timer = window.setTimeout(() => setAuroraReady(true), 4_000);
    return () => window.clearTimeout(timer);
  }, [auroraReady, visible]);

useEffect(() => {
  const names = ["John Ashley\nVillanueva"];
  let nameIndex = 0;
  let charIndex = names[0].length;
  let isDeleting = false;
  let timer: ReturnType<typeof setTimeout>;

  const typeName = () => {
    if (!heroInViewRef.current) {
      timer = setTimeout(typeName, 500);
      return;
    }

    const currentName = names[nameIndex];
    if (isDeleting) {
      charIndex = Math.max(0, charIndex - 1);
      setNameText(currentName.slice(0, charIndex));
    } else {
      charIndex = Math.min(currentName.length, charIndex + 1);
      setNameText(currentName.slice(0, charIndex));
    }

    if (!isDeleting && charIndex === currentName.length) {
      timer = setTimeout(() => {
        isDeleting = true;
        typeName();
      }, 1000);
      return;
    }

    if (isDeleting && charIndex === 0) {
      isDeleting = false;
      nameIndex = (nameIndex + 1) % names.length;
      timer = setTimeout(typeName, 500);
      return;
    }

    timer = setTimeout(typeName, isDeleting ? 50 : 100);
  };

  timer = setTimeout(typeName, 6_000);

  return () => clearTimeout(timer);
}, []);

useEffect(() => {
const titles = [
  "Web Developer",
  "WordPress Developer",
  "Front-End Developer",
  "YOOtheme Pro\nSpecialist"
];

  let titleIndex = 0;
  let charIndex = titles[0].length;
  let isDeleting = false;
  let timer: ReturnType<typeof setTimeout>;

  const type = () => {
    if (!heroInViewRef.current) {
      timer = setTimeout(type, 500);
      return;
    }

    const currentTitle = titles[titleIndex];
    if (isDeleting) {
      charIndex = Math.max(0, charIndex - 1);
      setText(currentTitle.slice(0, charIndex));
    } else {
      charIndex = Math.min(currentTitle.length, charIndex + 1);
      setText(currentTitle.slice(0, charIndex));
    }

    if (!isDeleting && charIndex === currentTitle.length) {
      timer = setTimeout(() => {
        isDeleting = true;
        type();
      }, 1000);
      return;
    }

    if (isDeleting && charIndex === 0) {
      isDeleting = false;
      titleIndex = (titleIndex + 1) % titles.length;
      timer = setTimeout(type, 500);
      return;
    }

    timer = setTimeout(type, isDeleting ? 50 : 100);
  };

  timer = setTimeout(type, 6_000);

  return () => clearTimeout(timer);
}, []);
 useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        heroInViewRef.current = entry.isIntersecting;
        if (entry.isIntersecting) setVisible(true);
      },
      { threshold: 0.3 }
    );

    const element = heroRef.current;
    if (!element) return;
    observer.observe(element);

    return () => {
      observer.unobserve(element);
    };
  }, []);
const scrollToSection = (sectionId: string) => {
  const element = document.getElementById(sectionId);
  if (element) {
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    element.scrollIntoView({ behavior: isIOS ? 'auto' : 'smooth' });
  }
};

  return (
<section

  id="hero"
  ref={heroRef}
  className="hero-section scroll-mt-24 min-h-screen flex items-center justify-center relative max-[959px]:h-[800px] max-[959px]:min-h-0 max-[640px]:h-[900px] max-[959px]:overflow-hidden"
>
<div className="absolute inset-0 w-full h-full z-0">
  {auroraReady && (
    <Suspense fallback={null}>
      <Aurora
        colorStops={HERO_AURORA_COLOR_STOPS}
        blend={0.3}
        amplitude={0.8}
        speed={0.3}
      />
    </Suspense>
  )}
</div>
<div className="pointer-events-none absolute bottom-0 left-1/2 z-0 hidden w-[min(100vw,660px)] max-w-full -translate-x-1/2 max-[959px]:block max-[500px]:w-[min(200vw,800px)] max-[640px]:w-[min(150vw,750px)] max-[640px]:max-w-none">
  <img
    src={lightsOn ? "/imgs/Ashley-White-Color.optimized.webp" : "/imgs/Ashley-Black-Color.optimized.webp"}
    alt=""
    aria-hidden="true"
    width="1122"
    height="1402"
    loading="eager"
    fetchPriority="high"
    className="block h-auto w-full"
  />
</div>
<div aria-hidden="true" className="hero-section-gradient pointer-events-none absolute inset-0 z-10 hidden max-[959px]:block" />

  <div className="site-container relative z-20">
        
        {/* Desktop Layout */}
        <div className="hidden min-[960px]:block">
          {/* Left Side Content */}
  <div className="absolute left-[var(--site-gutter)] bottom-28 z-20 max-w-md">
            <div className={`text-left space-y-3 transition-transform duration-700 ${visible ? 'translate-x-0' : '-translate-x-4'}`}>

              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs">
                {/* CHANGED: blue dot + new badge text */}
                <span className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></span>
                <span className="text-gray-300">Currently working at Getmilk</span>
              </div>
              
              <div>
                <p className="text-lg text-gray-400 mb-1">Hey there! I'm</p>
              <h1 className="text-3xl md:text-5xl font-bold text-white leading-tight min-h-[3.5rem] whitespace-pre-line">
                <span>{nameText}</span>
                <span className="animate-cursor-blink">|</span>
              </h1>

              </div>
              
              {/* CHANGED: new tagline */}
              <p className="text-gray-400 text-sm leading-relaxed max-w-xs">
                Building responsive, client-focused websites with WordPress, YOOtheme Pro, and clean code.
              </p>
            </div>
          </div>

          {/* Center Photo with Shape Background */}
<div className="flex justify-center items-center relative">
  {/* Large circular background shape */}
  <div className="absolute w-80 h-80 md:w-[450px] md:h-[450px] rounded-full bg-gradient-to-br from-white/5 to-transparent border border-white/10 animate-glow-pulse"></div>
  
  {/* Secondary circular accent */}
  <div className="absolute w-80 h-80 md:w-96 md:h-96 rounded-full border-2 border-white/20 animate-glow-pulse"></div>
  
  {/* Photo container - Now with a cropped bottom */}
  <div className="relative z-10">
    <div className="relative overflow-hidden rounded-b-full mb-[100px]">
      <img 
        src={lightsOn ? "/imgs/Ashley-White-Color.optimized.webp" : "/imgs/Ashley-Black-Color.optimized.webp"}
        alt="John Ashley Villanueva - Software Engineer"
        width="1122"
        height="1402"
        loading="eager"
        fetchPriority="high"
        className="w-[425px] h-[560px] object-cover object-[center_top] ml-2" 

      />
      <div
        className={`pointer-events-none absolute inset-0 ${
          lightsOn
            ? 'bg-[linear-gradient(to_top,#fff_0%,transparent_10%)]'
            : 'bg-[linear-gradient(to_top,#000_0%,transparent_10%)]'
        }`}
      />
    </div>
    
    {/* Floating accent dots */}
    <div className="absolute -top-4 -right-4 w-3 h-3 bg-white rounded-full animate-pulse shadow-lg shadow-white/50"></div>
    <div className="absolute -bottom-6 -left-6 w-2 h-2 bg-white/70 rounded-full animate-pulse delay-700"></div>
  </div>
</div>
          {/* Right Side Content */}
          <div className="absolute right-[var(--site-gutter)] bottom-28 z-20 w-full max-w-sm">
            <div className={`text-right space-y-3 transition-transform duration-700 ${visible ? 'translate-x-0' : 'translate-x-4'}`}>

              <div className="space-y-1">
                <div className="text-2xl md:text-4xl text-white font-bold min-h-[3.5rem] leading-tight whitespace-pre-line">
                  <span>{text}</span>
                  <span className="animate-cursor-blink">|</span>
                </div>
                {/* CHANGED: new description */}
                <div className="space-y-1 text-sm text-gray-400">
                  <p>Web Developer at Getmilk</p>
                  <p>BS in Information Technology</p>
                </div>
              </div>
              
              <div className="flex justify-end gap-3">
                <button 
                  onClick={() => scrollToSection('projects')}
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
        <div className="relative isolate min-[960px]:hidden min-h-[760px] max-[640px]:min-h-[900px] flex flex-col items-center justify-end text-center space-y-3 pb-12 pt-28">
          {/* Status Badge */}
          <div className="relative z-10 inline-flex mb-0 items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs">
            {/* CHANGED: blue dot + new badge text */}
            <span className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></span>
            <span className="text-gray-300">Currently working at Getmilk</span>
          </div>
          
          {/* Name and Introduction */}
          <div className="relative z-10 space-y-1">
            <div>
              <p className="text-sm text-gray-400 mb-1">Hey there! I'm</p>
            <h1 className="text-2xl font-bold text-white leading-tight min-h-[2.5rem] whitespace-pre-line">
              <span>{nameText}</span>
              <span className="animate-cursor-blink">|</span>
            </h1>

            </div>
            
            {/* Animated Title */}
            <div className="text-xl text-white font-bold min-h-[2.5rem] leading-tight whitespace-pre-line">
              <span>{text}</span>
              <span className="animate-cursor-blink">|</span>
            </div>
            
            {/* CHANGED: new description */}
            <div className="space-y-1 px-4 text-sm text-gray-400">
              <p>Web Developer at Getmilk</p>
              <p>BS in Information Technology</p>
            </div>
          </div>
          
          {/* Action Buttons */}
          <div className="relative z-10 flex justify-center gap-3 max-[640px]:w-full max-[640px]:flex-col">
            <button 
              onClick={() => scrollToSection('projects')}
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
