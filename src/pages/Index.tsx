import { lazy, memo, useState, useEffect, useRef } from 'react';
import AnimatedBackground from '../components/AnimatedBackground';
import DeferredRegion from '../components/DeferredRegion';
import Navigation from '../components/Navigation';
import Hero from '../components/Hero';
import PortfolioIntro from '../components/PortfolioIntro';
import { useSectionNavigation } from '../hooks/useSectionNavigation';

const About = lazy(() => import('../components/About'));
const Skills = lazy(() => import('../components/Skills'));
const WorkExperience = lazy(() => import('../components/WorkExperience'));
const SelectedProjects = lazy(() => import('../components/SelectedProjects'));
const ContactMe = lazy(() => import('../components/ContactMe'));

const MemoizedHero = memo(Hero);
const MemoizedAbout = memo(About);
const MemoizedSkills = memo(Skills);
const MemoizedContactMe = memo(ContactMe);
const MemoizedWorkExperience = memo(WorkExperience);
const MemoizedSelectedProjects = memo(SelectedProjects);

const NAV_SECTION_ACTIVATION_OFFSET = 120;
const NAV_SECTION_IDS = ['hero', 'about', 'skills', 'experience', 'projects', 'contact'];

const Index = ({ onIntroFinish }: { onIntroFinish?: () => void }) => {
  const navigate = useSectionNavigation();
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
    const sections = NAV_SECTION_IDS
      .map((id) => document.getElementById(id))
      .filter((section): section is HTMLElement => section instanceof HTMLElement);

    const anchor = sections.find(section => section.id === window.location.hash.slice(1));
    if (anchor) navigate(anchor.id, true);

    const observer = new IntersectionObserver((entries) => {
      const visibleSections = entries.filter((entry) => entry.isIntersecting);
      if (visibleSections.length === 0) return;

      const nextSection = visibleSections.reduce((closest, entry) =>
        Math.abs(entry.boundingClientRect.top - NAV_SECTION_ACTIVATION_OFFSET) <
        Math.abs(closest.boundingClientRect.top - NAV_SECTION_ACTIVATION_OFFSET)
          ? entry
          : closest,
      );
      const nextId = (nextSection.target as HTMLElement).id;

      if (activeSectionRef.current !== nextId) {
        activeSectionRef.current = nextId;
        setActiveSection(nextId);
      }
    }, {
      rootMargin: `-${NAV_SECTION_ACTIVATION_OFFSET}px 0px -70% 0px`,
      threshold: 0,
    });

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [navigate]);

  return (
    <div className={`relative min-h-screen text-white ${lightsOn ? 'light-theme' : ''}`}>
      <AnimatedBackground />
      {onIntroFinish && <PortfolioIntro lightsOn={lightsOn} onFinish={onIntroFinish} />}
      {/* <CustomCursor activeSection={activeSection} /> */}
      <a
        href="#main-content"
        className="fixed left-4 top-4 z-[2000] -translate-y-[200%] rounded-md bg-white px-4 py-2 font-medium text-black shadow-lg focus:translate-y-0 focus:outline-none focus:ring-2 focus:ring-blue-600"
      >
        Skip to main content
      </a>
      <Navigation
        onNavigate={navigate}
        activeSection={activeSection}
        lightsOn={lightsOn}
        onToggleLights={() => setLightsOverride(!lightsOn)}
      />
      <main id="main-content" tabIndex={-1} className="relative z-10 focus:outline-none">
        <MemoizedHero lightsOn={lightsOn} onNavigate={navigate} />
        <DeferredRegion id="about" minHeight="100vh">
          <MemoizedAbout />
        </DeferredRegion>
        <DeferredRegion id="skills" minHeight="44rem">
          <MemoizedSkills lightsOn={lightsOn} />
        </DeferredRegion>
        <section id="experience" className="scroll-mt-24">
          <DeferredRegion minHeight="52rem">
            <MemoizedWorkExperience />
          </DeferredRegion>
        </section>
        <section id="projects" className="scroll-mt-24">
          <DeferredRegion minHeight="72rem">
            <MemoizedSelectedProjects />
          </DeferredRegion>
        </section>
        <DeferredRegion id="contact" minHeight="100vh">
          <MemoizedContactMe lightsOn={lightsOn} />
        </DeferredRegion>
      </main>
    </div>
  );
};

export default Index;
