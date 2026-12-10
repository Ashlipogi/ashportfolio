import { memo, useState, useEffect } from 'react';
import AnimatedBackground from '../components/AnimatedBackground';
import Navigation from '../components/Navigation';
import Hero from '../components/Hero';
import About from '../components/About';
import Skills from '../components/Skills';
import Experience from '../components/Experience';
// import Projects from '../components/Projects';
import Education from '../components/Education';
import CustomCursor from '@/components/CustomCursor';
import ContactMe from '../components/ContactMe';

const StaticAnimatedBackground = memo(AnimatedBackground);
const MemoizedHero = memo(Hero);
const MemoizedAbout = memo(About);
const MemoizedSkills = memo(Skills);
const MemoizedExperience = memo(Experience);
const MemoizedEducation = memo(Education);
const MemoizedContactMe = memo(ContactMe);

const Index = () => {
  const [activeSection, setActiveSection] = useState('hero');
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
  const sections = document.querySelectorAll('section[id]');

  const updateActiveSection = () => {
    const activationOffset = 72;
    let activeSection = sections[0] as HTMLElement | undefined;

    sections.forEach((section) => {
      if (section.getBoundingClientRect().top <= activationOffset) {
        activeSection = section as HTMLElement;
      }
    });

    if (activeSection) {
      setActiveSection(activeSection.id);
    }
  };

  updateActiveSection();
  window.addEventListener('scroll', updateActiveSection, { passive: true });

  return () => {
    window.removeEventListener('scroll', updateActiveSection);
  };
}, []);

  return (
    <div className={`relative min-h-screen text-white ${lightsOn ? 'light-theme' : ''}`}>
      <StaticAnimatedBackground lightsOn={lightsOn} />
      {/* <CustomCursor activeSection={activeSection} /> */}
      <Navigation
        activeSection={activeSection}
        lightsOn={lightsOn}
        onToggleLights={() => setLightsOverride(!lightsOn)}
      />
      <main className="relative z-10">
        <MemoizedHero lightsOn={lightsOn} />
        <MemoizedAbout />
        <MemoizedSkills lightsOn={lightsOn} />
        <MemoizedExperience />
        <MemoizedEducation />
        <MemoizedContactMe lightsOn={lightsOn} />
      </main>
    </div>
  );
};

export default Index;
