import { lazy, Suspense, useState, useEffect, useMemo, useRef } from 'react';

const IconCloud = lazy(() => import('@/components/ui/interactive-icon-cloud').then((module) => ({ default: module.IconCloud })));

const slugs = [
  'javascript',
  'php',
  'python',
  'laravel',
  'react',
  'bootstrap',
  'mysql',
  'git',
  'nodedotjs',
  'tailwindcss',
  'html5',
  'css3',
  'uikit',
  'astro',
  'wordpress',
  'xampp',
  'canva',
  'openai',
  'gmail',
  'googledrive',
  'github',
  'supabase',
  'anydesk',
  'vercel',
  'cpanel',
  'filezilla',
];

interface SkillsProps {
  lightsOn: boolean;
}

const Skills = ({ lightsOn }: SkillsProps) => {
  const skillsRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const customCloudIcons = useMemo(
    () => [
      {
        name: 'Visual Studio Code',
        image: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/vscode/vscode-original.svg',
      },
      {
        name: 'YOOtheme Pro',
        image: lightsOn ? '/imgs/yootheme-logo-dark.svg' : '/imgs/yootheme-logo-white.svg',
        width: 42,
        height: 9,
      },
      { name: 'Microsoft Office', image: '/imgs/microsoft-office3327-removebg-preview.png' },
      {
        name: 'Laravel Cloud',
        image: lightsOn
          ? '/imgs/laravel-cloud-dark.png'
          : '/imgs/image-removebg-preview (2).png',
      },
    ],
    [lightsOn],
  );

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.3 }
    );

    const element = skillsRef.current;
    if (!element) return;
    observer.observe(element);

    return () => {
      observer.unobserve(element);
    };
  }, []);

  return (
    <section 
      id="skills" 
      ref={skillsRef}
      className={`content-section scroll-mt-24 transition-opacity duration-700 ${
        visible ? 'animate-fade-in' : 'animate-fade-out'
      }`}
    >
      <div className="site-container">
        <div className="grid grid-cols-1 items-center gap-8 min-[960px]:grid-cols-2 min-[960px]:gap-12">
          <div className="text-center min-[960px]:text-left">
            <p className="mb-3 inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs text-gray-300">
              My Toolkit
            </p>
            <h2 className="text-4xl font-bold text-white md:text-5xl">
              Skills, Tools &amp; Technologies
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-gray-400 md:text-base min-[960px]:mx-0">
              Here are the technologies and tools I work with to bring ideas to life.
            </p>
          </div>
          <div className="relative h-[26rem] w-full md:h-[32rem]">
            {visible && (
              <Suspense fallback={null}>
                <IconCloud
                  iconSlugs={slugs}
                  customIcons={customCloudIcons}
                  lightsOn={lightsOn}
                />
              </Suspense>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Skills;
