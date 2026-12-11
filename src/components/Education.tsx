import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { ArrowLeft, ArrowRight, GraduationCap } from 'lucide-react';
import { useScrollAnimation } from '../hooks/useScrollAnimation';
import { educationData } from '../data/education';

const getStartYear = (period: string) => Number(period.match(/\d{4}/)?.[0] ?? Number.MAX_SAFE_INTEGER);
const formatPeriod = (period: string) => period.replace(/\s*[-–—]\s*/, '–');
const chronologicalEducation = [...educationData].sort((first, second) => getStartYear(first.period) - getStartYear(second.period));

const Education = () => {
  const [sectionRef, isVisible] = useScrollAnimation();
  const [activeIndex, setActiveIndex] = useState(() => Math.max(chronologicalEducation.length - 1, 0));
  const [isCompact, setIsCompact] = useState(() => window.matchMedia('(max-width: 959px)').matches);
  const timelineScrollRef = useRef<HTMLDivElement>(null);
  const timelineButtonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const activeEntry = chronologicalEducation[activeIndex];
  const entranceState = isVisible ? 'is-visible' : '';

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 959px)');
    const updateLayout = () => setIsCompact(mediaQuery.matches);
    updateLayout();
    mediaQuery.addEventListener('change', updateLayout);
    return () => mediaQuery.removeEventListener('change', updateLayout);
  }, []);

  useEffect(() => {
    const keepActiveTimelineItemVisible = () => {
      if (!isCompact) return;
      const container = timelineScrollRef.current;
      const activeButton = timelineButtonRefs.current[activeIndex];
      if (!container || !activeButton || container.scrollWidth <= container.clientWidth) return;

      const containerRect = container.getBoundingClientRect();
      const buttonRect = activeButton.getBoundingClientRect();
      if (buttonRect.left >= containerRect.left && buttonRect.right <= containerRect.right) return;

      container.scrollTo({
        left: activeButton.offsetLeft + activeButton.offsetWidth / 2 - container.clientWidth / 2,
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      });
    };

    keepActiveTimelineItemVisible();
    window.addEventListener('resize', keepActiveTimelineItemVisible);
    return () => window.removeEventListener('resize', keepActiveTimelineItemVisible);
  }, [activeIndex, isCompact]);

  const handleTimelineKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | null = null;
    const previousKey = isCompact ? 'ArrowLeft' : 'ArrowUp';
    const nextKey = isCompact ? 'ArrowRight' : 'ArrowDown';

    if (event.key === nextKey) nextIndex = Math.min(index + 1, chronologicalEducation.length - 1);
    if (event.key === previousKey) nextIndex = Math.max(index - 1, 0);
    if (event.key === 'Home') nextIndex = 0;
    if (event.key === 'End') nextIndex = chronologicalEducation.length - 1;
    if (nextIndex === null) return;

    event.preventDefault();
    setActiveIndex(nextIndex);
    timelineButtonRefs.current[nextIndex]?.focus();
  };

  const moveSelection = (step: number) => {
    setActiveIndex((currentIndex) => Math.max(0, Math.min(currentIndex + step, chronologicalEducation.length - 1)));
  };

  return (
    <section
      ref={sectionRef}
      aria-labelledby="academic-journey-heading"
      className={`academic-timeline-section mt-16 md:mt-20 ${isVisible ? 'is-visible' : ''}`}
    >
      {chronologicalEducation.length > 0 ? (
        <div className="academic-journey-layout grid grid-cols-1 gap-y-6 max-[640px]:gap-y-4 min-[960px]:grid-cols-[2fr_3fr] min-[960px]:gap-x-16 min-[960px]:gap-y-0">
          <header className={`academic-journey-column academic-journey-intro order-1 min-[960px]:col-start-2 min-[960px]:row-start-1 ${entranceState}`}>
            <p className="mb-3 inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs text-gray-300">
              Academic Background
            </p>
            <h3 id="academic-journey-heading" className="text-3xl font-bold text-white md:text-4xl">
              My Academic Journey
            </h3>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-gray-400 md:text-base">
              The educational foundation behind my professional growth.
            </p>
          </header>

          <div
            className={`academic-journey-column academic-journey-timeline-column order-2 min-w-0 self-center min-[960px]:col-start-1 min-[960px]:row-span-2 min-[960px]:row-start-1 ${entranceState}`}
          >
            <div
              ref={timelineScrollRef}
              className="academic-timeline-scroll -mx-4 overflow-x-auto px-4 pb-2 min-[960px]:mx-0 min-[960px]:overflow-visible min-[960px]:px-0"
            >
              <div
                role="tablist"
                aria-label="Academic timeline"
                aria-orientation={isCompact ? 'horizontal' : 'vertical'}
                className="academic-timeline-track relative flex w-max min-w-full min-[960px]:w-full min-[960px]:min-w-0 min-[960px]:flex-col"
              >
                {chronologicalEducation.map((entry, index) => {
                  const isActive = index === activeIndex;
                  const hasNextEntry = index < chronologicalEducation.length - 1;

                  return (
                    <button
                      key={`${entry.period}-${entry.level}`}
                      ref={(element) => { timelineButtonRefs.current[index] = element; }}
                      id={`education-timeline-tab-${index}`}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-controls="academic-journey-panel"
                      tabIndex={isActive ? 0 : -1}
                      onClick={() => setActiveIndex(index)}
                      onKeyDown={(event) => handleTimelineKeyDown(event, index)}
                      className={`academic-timeline-tab group/timeline relative z-10 flex min-h-16 w-[13rem] shrink-0 items-center gap-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/80 min-[960px]:h-16 min-[960px]:w-full min-[960px]:gap-5 ${
                        isActive ? 'text-white' : 'text-gray-400 hover:text-gray-200'
                      }`}
                    >
                      <span className="academic-timeline-marker relative flex h-16 w-4 shrink-0 items-center justify-center min-[960px]:h-full">
                        {hasNextEntry && (
                          <span
                            aria-hidden="true"
                            className={`academic-timeline-connector hidden min-[960px]:block ${isVisible ? 'is-revealed' : ''}`}
                          />
                        )}
                        <span
                          aria-hidden="true"
                          data-active={isActive}
                          className={`academic-timeline-indicator relative z-10 h-4 w-4 shrink-0 rounded-full border-2 transition-all duration-300 ${isActive ? 'scale-100' : 'scale-90 group-hover/timeline:scale-100'}`}
                        />
                      </span>
                      <span className="min-w-0">
                        <span className={`block text-base leading-snug transition-all duration-300 sm:text-lg ${isActive ? 'font-semibold' : 'font-medium'}`}>
                          {formatPeriod(entry.period)}
                        </span>
                        <span className={`mt-1 block text-sm transition-colors duration-300 ${isActive ? 'font-semibold text-white' : 'font-normal text-gray-400 group-hover/timeline:text-gray-200'}`}>
                          {entry.level}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {activeEntry ? (
            <div className={`academic-journey-column academic-journey-details-column order-3 min-w-0 min-[960px]:col-start-2 min-[960px]:row-start-2 ${entranceState}`}>
              <div
                aria-hidden="true"
                className="academic-journey-divider my-6 border-t border-white/15 max-[959px]:my-0 max-[959px]:mb-6 max-[640px]:mb-4"
              />
              <div
                id="academic-journey-panel"
                role="tabpanel"
                aria-labelledby={`education-timeline-tab-${activeIndex}`}
                aria-live="polite"
                tabIndex={0}
                className="academic-timeline-panel min-h-[18rem] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
              >
                <div key={`${activeEntry.period}-${activeEntry.level}`} className="academic-details-enter">
                  <div className="flex items-start gap-4 sm:gap-5">
                    <GraduationCap aria-hidden="true" className="mt-1 h-6 w-6 shrink-0 text-white sm:h-7 sm:w-7" />
                    <div className="min-w-0 flex-1">
                      <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                        <p className="text-sm font-medium text-gray-300">{formatPeriod(activeEntry.period)}</p>
                        {activeEntry.status && <span className="text-xs text-gray-400">{activeEntry.status}</span>}
                      </div>
                      <h4 className="text-lg font-semibold leading-snug text-white sm:text-xl">
                        {activeEntry.degree}
                      </h4>
                      <p className="mt-1 text-base font-medium text-gray-300">{activeEntry.school}</p>
                      {activeEntry.location && <p className="mt-0.5 text-sm text-gray-400">{activeEntry.location}</p>}
                      {activeEntry.description && (
                        <p className="mt-4 text-sm leading-relaxed text-gray-300 sm:text-base">
                          {activeEntry.description}
                        </p>
                      )}
                      {!!activeEntry.achievements?.length && (
                        <div className="mt-4">
                          <h5 className="text-sm font-medium text-white">Key Achievements</h5>
                          <ul className="mt-2 space-y-1.5">
                            {activeEntry.achievements.map((achievement) => (
                              <li key={achievement} className="flex items-start gap-3 text-sm text-gray-400">
                                <span aria-hidden="true" className="achievement-bullet mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-white" />
                                <span>{achievement}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="academic-timeline-controls mt-7 flex items-center justify-between">
                <span className="academic-timeline-counter min-w-[4.5rem] text-center text-xs font-medium tracking-wider text-gray-400" aria-live="polite">
                  {String(activeIndex + 1).padStart(2, '0')} / {String(chronologicalEducation.length).padStart(2, '0')}
                </span>
                <div className="academic-timeline-control-arrows flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Previous education entry"
                    onClick={() => moveSelection(-1)}
                    disabled={activeIndex === 0}
                    className="academic-timeline-previous site-icon-button h-10 w-10 disabled:cursor-not-allowed"
                  >
                    <ArrowLeft aria-hidden="true" size={18} />
                  </button>
                  <button
                    type="button"
                    aria-label="Next education entry"
                    onClick={() => moveSelection(1)}
                    disabled={activeIndex === chronologicalEducation.length - 1}
                    className="academic-timeline-next site-icon-button h-10 w-10 disabled:cursor-not-allowed"
                  >
                    <ArrowRight aria-hidden="true" size={18} />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <p className={`academic-journey-column academic-journey-details-column order-3 py-8 text-sm text-gray-400 min-[960px]:col-start-2 min-[960px]:row-start-2 ${entranceState}`}>
              Education details are not available yet.
            </p>
          )}
        </div>
      ) : (
        <p className="py-8 text-sm text-gray-400">Education details are not available yet.</p>
      )}
    </section>
  );
};

export default Education;
