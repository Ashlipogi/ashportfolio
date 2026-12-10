import { lazy, memo, Suspense, useState, useEffect, useRef } from 'react';
import AnimatedBackground from '../components/AnimatedBackground';
import Navigation from '../components/Navigation';
import Hero from '../components/Hero';
import About from '../components/About';
import Skills from '../components/Skills';
// import Projects from '../components/Projects';
import Education from '../components/Education';
import ContactMe from '../components/ContactMe';

const StaticAnimatedBackground = memo(AnimatedBackground);
const MemoizedHero = memo(Hero);
const MemoizedAbout = memo(About);
const MemoizedSkills = memo(Skills);
const MemoizedEducation = memo(Education);
const MemoizedContactMe = memo(ContactMe);
const Experience = lazy(() => import('../components/Experience'));

const DeferredExperience = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setShouldLoad(true);
        observer.unobserve(section);
      }
    }, { rootMargin: '800px 0px' });

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="experience" ref={sectionRef}>
      {shouldLoad && (
        <Suspense fallback={null}>
          <Experience />
        </Suspense>
      )}
    </section>
  );
};
const MemoizedDeferredExperience = memo(DeferredExperience);

const Index = () => {
  const [activeSection, setActiveSection] = useState('hero');
  const activeSectionRef = useRef(activeSection);
  const [systemPrefersDark, setSystemPrefersDark] = useState(
    () => window.matchMedia('(prefers-color-scheme: dark)').matches
  );
  const [lightsOverride, setLightsOverride] = useState<boolean | null>(() => {
    const savedPreference = window.localStorage.getItem('portfolio-lights-preference');
    return savedPreference === 'on' ? true : savedPreference === 'off' ? false : null;
  });
  const lightsOn = lightsOverride ?? !systemPrefersDark;

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleSystemThemeChange = (event: MediaQueryListEvent) => {
      setSystemPrefersDark(event.matches);
    };

    mediaQuery.addEventListener('change', handleSystemThemeChange);
    return () => mediaQuery.removeEventListener('change', handleSystemThemeChange);
  }, []);

  useEffect(() => {
    if (lightsOverride === null) {
      window.localStorage.removeItem('portfolio-lights-preference');
      return;
    }

    window.localStorage.setItem('portfolio-lights-preference', lightsOverride ? 'on' : 'off');
  }, [lightsOverride]);

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>('section[id]'));
    let animationFrame = 0;

    const updateActiveSection = () => {
      if (animationFrame) return;
      animationFrame = window.requestAnimationFrame(() => {
        animationFrame = 0;
        let nextSection = sections[0];
        for (const section of sections) {
          if (section.getBoundingClientRect().top <= 72) nextSection = section;
        }
        if (nextSection && activeSectionRef.current !== nextSection.id) {
          activeSectionRef.current = nextSection.id;
          setActiveSection(nextSection.id);
        }
      });
    };

    updateActiveSection();
    window.addEventListener('scroll', updateActiveSection, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateActiveSection);
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
    };
  }, []);

  return (
    <div className={`relative min-h-screen text-white ${lightsOn ? 'light-theme' : ''}`}>
      <StaticAnimatedBackground lightsOn={lightsOn} />
      {/* <CustomCursor activeSection={activeSection} /> */}
      <a
        href="#main-content"
        className="fixed left-4 top-4 z-[2000] -translate-y-[200%] rounded-md bg-white px-4 py-2 font-medium text-black shadow-lg focus:translate-y-0 focus:outline-none focus:ring-2 focus:ring-blue-600"
      >
        Skip to main content
      </a>
      <Navigation
        activeSection={activeSection}
        lightsOn={lightsOn}
        onToggleLights={() => setLightsOverride(!lightsOn)}
      />
      <main id="main-content" tabIndex={-1} className="relative z-10 focus:outline-none">
        <MemoizedHero lightsOn={lightsOn} />
        <MemoizedAbout />
        <MemoizedSkills lightsOn={lightsOn} />
        <MemoizedDeferredExperience />
        <MemoizedEducation />
        <MemoizedContactMe lightsOn={lightsOn} />
      </main>
    </div>
  );
};

export default Index;
