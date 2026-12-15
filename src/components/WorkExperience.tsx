import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { ChevronRight } from 'lucide-react';
import { employmentRecords } from '../data/employment';
import { useScrollAnimation } from '../hooks/useScrollAnimation';

const sortedEmployment = [...employmentRecords].sort((first, second) => {
  if (first.isCurrent !== second.isCurrent) return first.isCurrent ? -1 : 1;
  return second.startDate.localeCompare(first.startDate);
});

const defaultEmployment = sortedEmployment.find((entry) => entry.isCurrent) ?? sortedEmployment[0];

const WorkExperience = () => {
  const [sectionRef, isVisible] = useScrollAnimation();
  const [isCompact, setIsCompact] = useState(() => window.matchMedia('(max-width: 1023px)').matches);
  const [activeId, setActiveId] = useState(defaultEmployment?.id ?? '');
  const [detailsHeight, setDetailsHeight] = useState<number | null>(null);
  const selectorRef = useRef<HTMLDivElement>(null);
  const detailsContainerRef = useRef<HTMLDivElement>(null);
  const detailsContentRef = useRef<HTMLElement>(null);
  const previousDetailsHeightRef = useRef<number | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const activeEntry = sortedEmployment.find((entry) => entry.id === activeId);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 1023px)');
    const updateLayout = () => setIsCompact(mediaQuery.matches);
    updateLayout();
    mediaQuery.addEventListener('change', updateLayout);
    return () => mediaQuery.removeEventListener('change', updateLayout);
  }, []);

  useEffect(() => {
    const keepActiveTabVisible = () => {
      if (!isCompact) return;
      const container = selectorRef.current;
      const activeTab = sortedEmployment.findIndex((entry) => entry.id === activeId);
      const element = tabRefs.current[activeTab];
      if (!container || !element || container.scrollWidth <= container.clientWidth) return;

      const containerRect = container.getBoundingClientRect();
      const tabRect = element.getBoundingClientRect();
      if (tabRect.left >= containerRect.left && tabRect.right <= containerRect.right) return;

      const tabLeft = container.scrollLeft + tabRect.left - containerRect.left;
      const centeredScrollLeft = tabLeft - (container.clientWidth - element.offsetWidth) / 2;
      container.scrollTo({
        left: Math.max(0, centeredScrollLeft),
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      });
    };

    keepActiveTabVisible();
    window.addEventListener('resize', keepActiveTabVisible);
    return () => window.removeEventListener('resize', keepActiveTabVisible);
  }, [activeId, isCompact]);

  useLayoutEffect(() => {
    const content = detailsContentRef.current;
    const previousHeight = previousDetailsHeightRef.current;
    if (!content || previousHeight === null) return;

    previousDetailsHeightRef.current = null;
    const nextHeight = content.scrollHeight;
    const frame = window.requestAnimationFrame(() => {
      setDetailsHeight(Math.abs(nextHeight - previousHeight) < 1 ? null : nextHeight);
    });

    return () => window.cancelAnimationFrame(frame);
  }, [activeId]);

  const selectEmployment = (id: string) => {
    if (id === activeId) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      previousDetailsHeightRef.current = null;
      setDetailsHeight(null);
      setActiveId(id);
      return;
    }

    const currentHeight = detailsContainerRef.current?.getBoundingClientRect().height;
    if (currentHeight !== undefined) {
      previousDetailsHeightRef.current = currentHeight;
      setDetailsHeight(currentHeight);
    }
    setActiveId(id);
  };

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | null = null;
    const previousKey = isCompact ? 'ArrowLeft' : 'ArrowUp';
    const nextKey = isCompact ? 'ArrowRight' : 'ArrowDown';

    if (event.key === previousKey) nextIndex = Math.max(index - 1, 0);
    if (event.key === nextKey) nextIndex = Math.min(index + 1, sortedEmployment.length - 1);
    if (event.key === 'Home') nextIndex = 0;
    if (event.key === 'End') nextIndex = sortedEmployment.length - 1;
    if (nextIndex === null) return;

    event.preventDefault();
    const nextEntry = sortedEmployment[nextIndex];
    if (!nextEntry) return;
    selectEmployment(nextEntry.id);
    tabRefs.current[nextIndex]?.focus();
  };

  return (
    <section
      ref={sectionRef}
      aria-labelledby="work-experience-heading"
      className={`content-section work-experience-section transition-all duration-700 ease-out ${isVisible ? 'is-visible' : ''}`}
    >
      <div className="site-container">
        <header className="mb-10 text-center md:mb-12">
          <p className="mb-3 inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs text-gray-300">
            Professional Journey
          </p>
          <h2 id="work-experience-heading" className="text-3xl font-bold text-white md:text-4xl lg:text-5xl">
            Work Experience
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-gray-400 md:text-base">
            The companies, experiences, and challenges that shaped my career.
          </p>
        </header>

        {sortedEmployment.length > 0 ? (
          <div className="grid gap-8 lg:grid-cols-[minmax(0,0.3fr)_minmax(0,0.7fr)] lg:gap-12">
            <div
              ref={selectorRef}
              className={`employment-selector flex lg:sticky lg:top-28 lg:self-start ${isCompact ? 'gap-2 overflow-x-auto pb-3' : 'flex-col'}`}
            >
              <div
                role="tablist"
                aria-label="Companies worked at"
                aria-orientation={isCompact ? 'horizontal' : 'vertical'}
                className={`flex ${isCompact ? 'min-w-max gap-2' : 'flex-col'}`}
              >
                {sortedEmployment.map((entry, index) => {
                  const isActive = entry.id === activeId;
                  const companyLogoClasses = entry.logo
                    ? 'border-gray-200 bg-white p-1'
                    : `text-xs font-semibold tracking-wide ${isActive ? 'border-white/30 bg-white/10 text-white' : 'border-white/15 text-gray-400 group-hover:border-white/30'}`;

                  return (
                    <button
                      key={entry.id}
                      ref={(element) => { tabRefs.current[index] = element; }}
                      id={`employment-tab-${entry.id}`}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-controls="employment-panel"
                      tabIndex={isActive ? 0 : -1}
                      onClick={() => selectEmployment(entry.id)}
                      onKeyDown={(event) => handleTabKeyDown(event, index)}
                      className={`work-experience-tab group relative flex min-h-[4.5rem] w-[min(19rem,82vw)] shrink-0 items-center gap-4 px-4 py-3 text-left transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/80 lg:min-h-[5rem] lg:w-full lg:pr-5 ${
                        isActive
                          ? 'bg-white/10 text-white lg:rounded-r-md'
                          : 'text-gray-400 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`absolute bottom-3 left-0 top-3 w-0.5 transition-colors duration-300 ${isActive ? 'bg-white' : 'bg-transparent group-hover:bg-white/30'}`}
                      />
                      <span aria-hidden="true" className={`employment-company-initials flex h-11 w-24 shrink-0 items-center justify-center overflow-hidden border transition-colors ${companyLogoClasses}`}>
                        {entry.logo ? (
                          <img
                            src={entry.logo}
                            alt=""
                            width={entry.logoWidth}
                            height={entry.logoHeight}
                            className="max-h-full max-w-full object-contain"
                          />
                        ) : (
                          entry.initials
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className={`block whitespace-normal text-sm leading-snug ${isActive ? 'font-semibold' : 'font-medium'}`}>
                          {entry.company}
                        </span>
                        <span className="mt-1 block text-xs text-gray-400">{entry.dateRange}</span>
                      </span>
                      <ChevronRight aria-hidden="true" size={16} className={`hidden shrink-0 transition-transform lg:block ${isActive ? 'translate-x-0 text-white' : '-translate-x-1 text-gray-500 opacity-0 group-hover:translate-x-0 group-hover:opacity-100'}`} />
                    </button>
                  );
                })}
              </div>
            </div>

            {activeEntry ? (
              <div
                ref={detailsContainerRef}
                className="min-w-0 overflow-hidden transition-[height] duration-300 ease-out"
                style={detailsHeight === null ? undefined : { height: `${detailsHeight}px` }}
                onTransitionEnd={(event) => {
                  if (event.target === event.currentTarget && event.propertyName === 'height') {
                    setDetailsHeight(null);
                  }
                }}
              >
                <article
                  key={activeEntry.id}
                  ref={detailsContentRef}
                  id="employment-panel"
                  role="tabpanel"
                  aria-labelledby={`employment-tab-${activeEntry.id}`}
                  aria-live="polite"
                  tabIndex={0}
                  className="employment-details-enter min-w-0"
                >
                  <div className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-2">
                    {activeEntry.isCurrent && (
                      <span className="inline-flex items-center gap-2 text-xs font-medium text-gray-300">
                        <span aria-hidden="true" className="h-2 w-2 rounded-full bg-emerald-400" />
                        Current employer
                      </span>
                    )}
                    <span className="text-sm text-gray-400">{activeEntry.dateRange}</span>
                  </div>

                  <h3 className="text-2xl font-semibold leading-tight text-white md:text-3xl">
                    {activeEntry.position}
                  </h3>
                  <p className="mt-2 text-lg font-medium text-gray-300">{activeEntry.company}</p>
                  <p className="mt-5 max-w-3xl text-sm leading-relaxed text-gray-300 md:text-base">
                    {activeEntry.overview}
                  </p>

                  <div className="my-7 border-t border-white/15" />

                  <div>
                    <h4 className="text-sm font-semibold text-white">Key responsibilities</h4>
                    <ul className="mt-4 space-y-3">
                      {activeEntry.responsibilities.map((responsibility) => (
                        <li key={responsibility} className="flex items-start gap-3 text-sm leading-relaxed text-gray-300">
                          <span aria-hidden="true" className="achievement-bullet mt-[0.55rem] h-1.5 w-1.5 shrink-0 rounded-full bg-white/70" />
                          <span>{responsibility}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="my-7 border-t border-white/15" />

                  <div>
                    <h4 className="text-sm font-semibold text-white">Technologies &amp; tools</h4>
                    <div className="mt-4 space-y-3">
                      {activeEntry.technologyGroups.map((group) => (
                        <div key={group.label} className="sm:grid sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-4">
                          <h5 className="text-xs font-medium text-gray-400">{group.label}</h5>
                          <p className="mt-1 text-sm leading-relaxed text-gray-300 sm:mt-0">{group.items.join(' · ')}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {activeEntry.website && (
                    <a
                      href={activeEntry.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-6 inline-flex text-sm font-medium text-gray-300 underline decoration-white/30 underline-offset-4 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                    >
                      Visit company website
                    </a>
                  )}
                </article>
              </div>
            ) : (
              <p className="py-8 text-sm text-gray-400">Employment history is not available yet.</p>
            )}
          </div>
        ) : (
          <p className="py-8 text-center text-sm text-gray-400">Employment history is not available yet.</p>
        )}
      </div>
    </section>
  );
};

export default WorkExperience;
