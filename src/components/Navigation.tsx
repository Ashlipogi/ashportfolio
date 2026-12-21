import { useState, useEffect } from 'react';
import { Moon, Sun } from 'lucide-react';

interface NavigationProps {
  onNavigate: (id: string) => void;
  activeSection: string;
  lightsOn: boolean;
  onToggleLights: () => void;
}

const Navigation = ({ activeSection, lightsOn, onToggleLights, onNavigate }: NavigationProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isDesktop, setIsDesktop] = useState(true);

  const navItems = [
    { id: 'hero', label: 'Home' },
    { id: 'about', label: 'About' },
    { id: 'skills', label: 'Skills' },
    { id: 'experience', label: 'Experience' },
    { id: 'projects', label: 'Projects' },
    { id: 'contact', label: 'Contact Me' },
  ];

  const scrollToSection = (sectionId: string) => {
    onNavigate(sectionId);
    setIsOpen(false);
  };

  useEffect(() => {
    // Set whether current screen is desktop
    const checkIsDesktop = () => setIsDesktop(window.innerWidth >= 960);
    checkIsDesktop(); // Initial check
    window.addEventListener('resize', checkIsDesktop);
    
    let scrollFrame = 0;
    const handleScroll = () => {
      if (scrollFrame) return;
      scrollFrame = window.requestAnimationFrame(() => {
        scrollFrame = 0;
        setScrolled(window.scrollY > 50 && isDesktop);
      });
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('resize', checkIsDesktop);
      window.removeEventListener('scroll', handleScroll);
      if (scrollFrame) window.cancelAnimationFrame(scrollFrame);
    };
  }, [isDesktop]);

  const backgroundClass = isDesktop
    ? scrolled
      ? 'bg-black/80 backdrop-blur-lg border-b border-white/10'
      : 'bg-transparent'
    : 'bg-black/80 backdrop-blur-lg border-b border-white/10';

  const lightsToggle = (
    <button
      type="button"
      role="switch"
      aria-label="Lights"
      aria-checked={lightsOn}
      title={lightsOn ? 'Turn lights off' : 'Turn lights on'}
      onClick={onToggleLights}
      className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-3 py-2 text-sm text-gray-300 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
    >
      <Sun aria-hidden="true" size={16} />
      <span className={`relative h-5 w-9 rounded-full transition-colors ${lightsOn ? 'bg-amber-400' : 'bg-gray-600'}`}>
        <span className={`absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white transition-transform ${lightsOn ? 'translate-x-4' : 'translate-x-0'}`} />
      </span>
      <Moon aria-hidden="true" size={16} />
    </button>
  );

  return (
    <nav
      aria-label="Main navigation"
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-500 ${backgroundClass}`}
    >
      <div className="site-container">
        <div className="nav-row flex items-center justify-between h-[87px] min-[960px]:grid min-[960px]:grid-cols-[1fr_auto_1fr]">
          <button className="justify-self-start" type="button" onClick={() => scrollToSection('hero')} aria-label="AshDev home">
            <img
              src={lightsOn ? "/imgs/Logo-Black.svg" : "/imgs/Logo-White.svg"}
              alt="AshDev logo"
              width="980"
              height="626"
              loading="eager"
              fetchPriority="high"
              className="nav-logo h-20 w-auto"
            />
          </button>

          {/* Desktop Navigation */}
          <div className="hidden items-center gap-1 min-[960px]:flex min-[1100px]:gap-3 min-[1200px]:gap-5">
            {navItems.filter(item => item.id !== 'contact').map(item => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => scrollToSection(item.id)}
                  aria-current={isActive ? 'location' : undefined}
                  data-active={isActive}
                  className={`button-label relative whitespace-nowrap px-1 py-2 transition-colors duration-200 min-[1100px]:px-2 min-[1200px]:px-3 ${isActive ? 'text-white' : 'text-gray-400 hover:text-white'}`}
                >
                  {item.label}
                  {isActive && (
                    <div className="nav-active-indicator absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-white" />
                  )}
                </button>
              );
            })}
          </div>
          <div className="hidden items-center justify-self-end gap-2 min-[960px]:flex min-[1100px]:gap-5">
            <button
              onClick={() => scrollToSection('contact')}
              aria-current={activeSection === 'contact' ? 'location' : undefined}
              data-active={activeSection === 'contact'}
              className={`site-button site-button-primary h-10 whitespace-nowrap px-3 min-[1100px]:px-4 ${activeSection === 'contact' ? 'nav-contact-active' : ''}`}
            >
              Contact Me
            </button>
            {lightsToggle}
          </div>

          {/* Mobile Menu Button */}
          <div className="min-[960px]:hidden flex items-center gap-3">
            {lightsToggle}
            <button
              aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={isOpen}
              aria-controls="mobile-navigation"
              className="p-2 text-gray-300 hover:text-white"
              onClick={() => setIsOpen(!isOpen)}
            >
              <div className="space-y-1">
                <div className={`w-5 h-0.5 bg-current transition-transform ${isOpen ? 'rotate-45 translate-y-1.5' : ''}`} />
                <div className={`w-5 h-0.5 bg-current transition-opacity ${isOpen ? 'opacity-0' : ''}`} />
                <div className={`w-5 h-0.5 bg-current transition-transform ${isOpen ? '-rotate-45 -translate-y-1.5' : ''}`} />
              </div>
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div id="mobile-navigation" className="min-[960px]:hidden max-h-[calc(100dvh-88px)] overflow-y-auto py-4 space-y-2">
            {navItems.map((item, index) => (
              <button
                key={item.id}
                style={{ animationDelay: `${index * 75}ms` }}
                onClick={() => scrollToSection(item.id)}
                aria-current={activeSection === item.id ? 'location' : undefined}
                data-active={activeSection === item.id}
                className={`button-label whitespace-nowrap block w-full text-left px-3 py-2 transition-colors duration-300 ${
                  activeSection === item.id
                    ? 'text-white bg-white/10'
                    : 'text-gray-300 hover:text-white hover:bg-white/5'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navigation;
