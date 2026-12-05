import { useState, useEffect, useRef } from 'react';
import { Code, Github, Linkedin } from 'lucide-react';
import { useIsMobile } from '../hooks/use-mobile';
import Aurora from './Aura';

const HERO_AURORA_COLOR_STOPS = ["#000000", "#888888", "#333333"];

const Hero = () => {
  const [nameText, setNameText] = useState('');
  const [text, setText] = useState('');
  const isMobile = useIsMobile();
    const heroRef = useRef(null);
  const heroInViewRef = useRef(false);
   const [visible, setVisible] = useState(false);
useEffect(() => {
  const names = ["John Ashley\nVillanueva"];
  let nameIndex = 0;
  let charIndex = 0;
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

  typeName();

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
  let charIndex = 0;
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

  type();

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

    if (heroRef.current) {
      observer.observe(heroRef.current);
    }

    return () => {
      if (heroRef.current) observer.unobserve(heroRef.current);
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
  className={`min-h-screen flex items-center justify-center relative px-4 transition-opacity duration-700 ${
    isMobile ? 'pt-20 pb-16' : ''
  } ${visible ? 'opacity-100' : 'opacity-0'}`}
  style={{
    transform: 'translate3d(0,0,0)', // Force hardware acceleration
    backfaceVisibility: 'hidden' // Another performance optimization
  }}
>
<div className="hidden lg:block absolute inset-0 w-full h-full z-0">
  <Aurora
    colorStops={HERO_AURORA_COLOR_STOPS}
    blend={0.3}  // Reduced blend for more subtle transitions
    amplitude={0.8}  // Reduced amplitude for less intense effect
    speed={0.3}
  />
</div>

      <div className="max-w-6xl mx-auto w-full relative z-20">
        
        {/* Desktop Layout */}
        <div className="hidden lg:block">
          {/* Left Side Content */}
  <div className="absolute left-0 bottom-28 z-20 max-w-md">
            <div className={`text-left space-y-3 transition-all duration-700 ${visible ? 'animate-fade-in-left' : 'animate-fade-out-left'}`}>

              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs">
                {/* CHANGED: blue dot + new badge text */}
                <span className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></span>
                <span className="text-gray-300">Currently working at Getmilk</span>
              </div>
              
              <div>
                <h3 className="text-lg text-gray-400 mb-1">Hey there! I'm</h3>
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
        src="/imgs/black2.png" 
        alt="John Ashley Villanueva - Software Engineer"
        className="w-[425px] h-[560px] object-cover object-[center_top] ml-2" 

      />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,#000_0%,transparent_10%)]" />
    </div>
    
    {/* Floating accent dots */}
    <div className="absolute -top-4 -right-4 w-3 h-3 bg-white rounded-full animate-pulse shadow-lg shadow-white/50"></div>
    <div className="absolute -bottom-6 -left-6 w-2 h-2 bg-white/70 rounded-full animate-pulse delay-700"></div>
  </div>
</div>
          {/* Right Side Content */}
          <div className="absolute right-0 bottom-28 z-20 w-full max-w-sm">
            <div className={`text-right space-y-3 transition-all duration-700 ${visible ? 'animate-fade-in-right' : 'animate-fade-out-right'}`}>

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
              
              <div className="flex flex-col items-stretch gap-3">
                <button 
                  onClick={() => scrollToSection('experience')}
                  className="site-button site-button-primary h-12 w-full px-6 shadow-lg shadow-black/20"
                >
                  View My Work
                </button>
                <a
                  href="/Villanueva, John Ashley D. CV2.pdf"
                  download
                  className="site-button site-button-secondary h-12 w-full px-6"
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
        <div className="lg:hidden min-h-[calc(110svh-5rem)] flex flex-col items-center justify-end text-center space-y-3 pb-12 animate-fade-in md:justify-start md:pt-20">
          {/* Status Badge */}
          <div className="inline-flex -mb-10 md:mb-0 items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs">
            {/* CHANGED: blue dot + new badge text */}
            <span className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></span>
            <span className="text-gray-300">Currently working at Getmilk</span>
          </div>
          
          {/* Photo with Background Effects */}
          <div className="relative flex justify-center items-center">
            {/* Background circles */}
            <div className="absolute w-64 h-64 rounded-full bg-gradient-to-br from-white/5 to-transparent border border-white/10 animate-pulse mt-10"></div>
            <div className="absolute w-56 h-56 rounded-full border-2 border-white/20 animate-glow-pulse mt-10"></div>
            
            {/* Photo container */}
  <div className="relative z-10 -mb-20">
    <div className="relative overflow-hidden rounded-b-full mb-[110px]">
      <img 
        src="/imgs/black2.png" 
        alt="John Ashley Villanueva - Software Engineer"
        className="w-[245px] h-[330px] object-cover object-[center_top] ml-2" 

      />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,#000_0%,transparent_10%)]" />
    </div>

          
              
              {/* Floating accent dots */}
              <div className="absolute -top-2 -right-2 w-2 h-2 bg-white rounded-full animate-pulse shadow-lg shadow-white/50"></div>
              <div className="absolute -bottom-4 -left-4 w-1.5 h-1.5 bg-white/70 rounded-full animate-pulse delay-700"></div>
            </div>
          </div>
          
          {/* Name and Introduction */}
          <div className="space-y-1">
            <div>
              <h3 className="text-sm text-gray-400 mb-1">Hey there! I'm</h3>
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
          <div className="flex w-full max-w-sm flex-col gap-3 px-4">
            <button 
              onClick={() => scrollToSection('experience')}
              className="site-button site-button-primary h-12 w-full px-6 shadow-lg shadow-black/20"
            >
              View My Work
            </button>
            <a
              href="/Villanueva, John Ashley D. CV2.pdf"
              download
              className="site-button site-button-secondary h-12 w-full px-6"
            >
              Download CV
            </a>
          </div>
          
<div className="flex items-center justify-center gap-3 mt-5">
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