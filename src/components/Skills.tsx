import { lazy, memo, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import {
  Code,
  Database,
  LayoutGrid,
  Minus,
  Palette,
  Plus,
  Sparkles,
  Wrench,
  type LucideIcon,
} from 'lucide-react';
import { skillCategories, skillTechnologies, type SkillCategoryId } from '@/data/skills';

const IconCloud = lazy(() =>
  import('@/components/ui/interactive-icon-cloud').then((module) => ({
    default: memo(module.IconCloud),
  })),
);

interface SkillsProps {
  lightsOn: boolean;
}

const categoryIcons: Record<SkillCategoryId, LucideIcon> = {
  frontend: Code,
  'backend-databases': Database,
  'cms-ecommerce': LayoutGrid,
  'development-deployment': Wrench,
  'design-productivity': Palette,
  'ai-assisted-development': Sparkles,
};

const firstCategory = skillCategories[0]?.id ?? null;
const slugs = skillTechnologies
  .flatMap((technology) =>
    technology.icon.type === 'simple'
      ? [{ order: technology.cloudOrder, slug: technology.icon.slug }]
      : [],
  )
  .sort((first, second) => first.order - second.order)
  .map(({ slug }) => slug);

const Skills = ({ lightsOn }: SkillsProps) => {
  const skillsRef = useRef<HTMLElement | null>(null);
  const categoryButtonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [visible, setVisible] = useState(false);
  const [expandedCategory, setExpandedCategory] = useState<SkillCategoryId | null>(firstCategory);

  const customCloudIcons = useMemo(
    () =>
      skillTechnologies
        .flatMap((technology) => {
          if (technology.icon.type !== 'image') return [];

          const image = technology.icon.src ??
            (lightsOn ? technology.icon.lightSrc : technology.icon.darkSrc) ??
            technology.icon.lightSrc ??
            technology.icon.darkSrc;

          if (!image) return [];

          return [{
            order: technology.cloudOrder,
            icon: {
              name: technology.name,
              image,
              width: technology.icon.width,
              height: technology.icon.height,
            },
          }];
        })
        .sort((first, second) => first.order - second.order)
        .map(({ icon }) => icon),
    [lightsOn],
  );

  const toggleCategory = (category: SkillCategoryId) => {
    setExpandedCategory((currentCategory) =>
      currentCategory === category ? null : category,
    );
  };

  const handleCategoryKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | null = null;

    if (event.key === 'ArrowDown') nextIndex = (index + 1) % skillCategories.length;
    if (event.key === 'ArrowUp') nextIndex = (index - 1 + skillCategories.length) % skillCategories.length;
    if (event.key === 'Home') nextIndex = 0;
    if (event.key === 'End') nextIndex = skillCategories.length - 1;

    if (nextIndex !== null) {
      event.preventDefault();
      categoryButtonRefs.current[nextIndex]?.focus();
    }
  };

  useEffect(() => {
    const element = skillsRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.3 },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={skillsRef}
      className={`content-section scroll-mt-24 transition-opacity duration-700 ${
        visible ? 'animate-fade-in' : 'animate-fade-out'
      }`}
    >
      <div className="site-container">
        <div className="grid grid-cols-1 items-center gap-8 min-[960px]:grid-cols-2 min-[960px]:gap-12">
          <div className="text-left">
            <p className="mb-3 inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs text-gray-300">
              My Toolkit
            </p>
            <h2 className="text-4xl font-bold text-white md:text-5xl">
              Skills, Tools &amp; Technologies
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-gray-400 md:text-base">
              Here are the technologies and tools I work with to bring ideas to life.
            </p>

            <div className="mt-8">
              <div role="group" aria-label="Technology categories" className="border-b border-white/10">
                {skillCategories.map((category, index) => {
                  const isExpanded = expandedCategory === category.id;
                  const CategoryIcon = categoryIcons[category.id];
                  const categorySkills = skillTechnologies.filter(
                    (technology) => technology.category === category.id,
                  );
                  const buttonId = `skill-category-${category.id}`;
                  const panelId = `skill-category-panel-${category.id}`;

                  return (
                    <div key={category.id} className="border-t border-white/10">
                      <button
                        ref={(element) => {
                          categoryButtonRefs.current[index] = element;
                        }}
                        id={buttonId}
                        type="button"
                        aria-expanded={isExpanded}
                        aria-controls={panelId}
                        onClick={() => toggleCategory(category.id)}
                        onKeyDown={(event) => handleCategoryKeyDown(event, index)}
                        className={`group flex min-h-12 w-full items-center gap-3 py-3 text-left text-sm transition-colors duration-200 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 motion-reduce:transition-none ${
                          isExpanded ? 'text-white' : 'text-gray-300'
                        }`}
                      >
                        <CategoryIcon aria-hidden="true" size={16} strokeWidth={1.8} className="shrink-0 text-gray-400 transition-colors group-hover:text-current" />
                        <span className="min-w-0 flex-1 font-medium">{category.title}</span>
                        <span className="text-xs tabular-nums text-gray-400">
                          {categorySkills.length}
                          <span className="sr-only"> technologies</span>
                        </span>
                        {isExpanded ? (
                          <Minus aria-hidden="true" size={16} strokeWidth={1.8} className="shrink-0 text-gray-400" />
                        ) : (
                          <Plus aria-hidden="true" size={16} strokeWidth={1.8} className="shrink-0 text-gray-400" />
                        )}
                      </button>

                      <div
                        id={panelId}
                        role="region"
                        aria-labelledby={buttonId}
                        aria-hidden={!isExpanded}
                        className={`grid overflow-hidden transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${
                          isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                        }`}
                      >
                        <div className="min-h-0 overflow-hidden">
                          <ul className="flex flex-wrap gap-2 pb-4 pl-7 pr-2 pt-1">
                            {categorySkills.map((technology) => (
                              <li
                                key={technology.id}
                                className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs leading-5 text-gray-300"
                              >
                                {technology.name}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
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
