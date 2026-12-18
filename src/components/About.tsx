import { useState, useEffect, useRef } from 'react';
import { Award, BookOpen, Plus } from 'lucide-react';
import CertificationCard from './CertificationCard';
import { useIsMobile } from '../hooks/use-mobile';
import SpotlightCard from './SpotlightCard';
import { lazy, Suspense } from 'react';
import Education from './Education';

const Stack = lazy(() => import('./Stack'));

const About = () => {
  const aboutRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const isMobile = useIsMobile();

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.1 }
    );

    const element = aboutRef.current;
    if (!element) return;
    observer.observe(element);

    return () => {
      observer.unobserve(element);
    };
  }, []);

  const stackImages = [
    { id: 1, img: "/imgs/stack/1.webp", width: 480, height: 640 },
    { id: 2, img: "/imgs/stack/2.webp", width: 760, height: 570 },
    { id: 3, img: "/imgs/stack/3.webp", width: 480, height: 640 },
    { id: 4, img: "/imgs/stack/4.webp", width: 480, height: 640 },
    { id: 5, img: "/imgs/stack/5.webp", width: 427, height: 640 },
    { id: 6, img: "/imgs/stack/6.webp", width: 760, height: 570 },
    { id: 7, img: "/imgs/stack/7.webp", width: 760, height: 570 },
    { id: 8, img: "/imgs/stack/8.webp", width: 760, height: 362 },
    { id: 9, img: "/imgs/stack/9.webp", width: 760, height: 570 }
    
  ];

  const [certificateCount, setCertificateCount] = useState(3);
  const certifications = [
    {
      title: 'HTML Essentials',
      organization: 'Cisco Networking Academy',
      period: 'Jul 2025',
      type: 'Web Development Certification',
      icon: BookOpen,
      image: '/imgs/cert/HTML Essential Cert.webp',
      imageWidth: 900,
      imageHeight: 610,
      link: 'https://www.credly.com/badges/69f8b5cb-05a2-42df-964b-90ea81e51e05',
    },
    {
      title: 'CSS Essentials',
      organization: 'Cisco Networking Academy',
      period: 'Jul 2025',
      type: 'Web Development Certification',
      icon: BookOpen,
      image: '/imgs/cert/CSS Essentials.webp',
      imageWidth: 900,
      imageHeight: 610,
      link: 'https://www.credly.com/badges/79672d10-24af-4588-a0a9-e533095071d1',
    },
    {
      title: 'JavaScript Essentials 1',
      organization: 'Cisco Networking Academy',
      period: 'Jul 2025',
      type: 'Programming Certification',
      icon: Award,
      image: '/imgs/cert/JavaScript Essential 1 Cert.webp',
      imageWidth: 900,
      imageHeight: 610,
      link: 'https://www.credly.com/badges/aa1dfaea-5b2f-4f19-803a-d3369bbe5660',
    },
    {
      title: 'JavaScript Essentials 2',
      organization: 'Cisco Networking Academy',
      period: 'Jul 2025',
      type: 'Programming Certification',
      icon: Award,
      image: '/imgs/cert/JavaScript Essential 2 Cert.webp',
      imageWidth: 900,
      imageHeight: 610,
      link: 'https://www.credly.com/badges/c6689405-2f10-4bb3-aeed-1a2cbf016d66',
    },
    {
      title: 'Claude Code 101',
      organization: 'Claude Academy',
      period: 'December 15, 2026',
      type: 'AI Certification',
      extra: 'Verified credential',
      icon: Award,
            image: '/imgs/cert/Claude Code 101.png',
      imageWidth: 900,
      imageHeight: 610,
      link: 'https://academy.claude.com/verify/5ea95bb01ea5f4097daebae2d52fea11',
    },
    {
      title: 'Claude Code in Action',
      organization: 'Claude Academy',
      period: 'December 15, 2026',
      type: 'AI Certification',
      extra: 'Verified credential',
      icon: Award,
            image: '/imgs/cert/Claude Code in Action.png',
      imageWidth: 900,
      imageHeight: 610,
      link: 'https://academy.claude.com/verify/c1898af21bb729d779aedbc7e6d20833',
    },
    {
      title: 'Web Development (Full-Stack)',
      organization: 'Sto. Domingo Associates - AIA Philippines',
      duration: '600 hours',
      period: 'Aug - Nov 2025',
      type: 'On-the-Job Training',
      icon: BookOpen,
      image: '/imgs/cert/AIA Cert.webp',
      imageWidth: 900,
      imageHeight: 636,
    },
  ];

  return (
    <section 
      ref={aboutRef}
      className={`content-section min-h-screen scroll-mt-24 transition-opacity duration-700 ${
        visible ? 'animate-fade-in' : 'animate-fade-out'
      }`}
    >
      <div className="site-container">
        <div className="grid min-[960px]:grid-cols-2 gap-8 min-[960px]:gap-12 items-center mb-12 md:mb-16">
          <div className="about-intro scroll-items min-w-0 space-y-5 md:space-y-6">
            <p className="striped-label text-gray-300">
              About Me
            </p>
            <h2 className="about-headline text-white">
              I build websites that <br className="about-break" />
              feel right on <span>every screen.</span>
            </h2>
            <div className="max-w-[65ch] space-y-4 text-base leading-relaxed text-gray-300">
              <p>
                I am a motivated and detail-oriented IT professional with experience in{' '}
                <strong className="text-white">web development</strong> and WordPress website customization.
                I have hands-on experience using <strong className="text-white">WordPress</strong> and{' '}
                <strong className="text-white">YOOtheme Builder</strong> to create responsive and user-friendly websites,
                along with skills in <strong className="text-white">HTML, CSS</strong>, and modern development tools.
              </p>
              <p>
                I am a fast learner, adaptable, and committed to <strong className="text-white">problem-solving</strong>,{' '}
                <strong className="text-white">continuous learning</strong>, and delivering quality work.
                I aim to contribute my technical skills and creativity to a team while continuing to grow professionally in the IT industry.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 sm:gap-3">
              {['Problem Solver', 'Fast Learner', 'Team Player'].map(skill => (
                <SpotlightCard key={skill} className="rounded border border-white/20 bg-white/5 px-2.5 py-2 sm:px-4">
                  <span className="block font-mono text-[0.65rem] font-semibold uppercase tracking-wider text-white sm:text-xs">{skill}</span>
                </SpotlightCard>
              ))}
            </div>
          </div>

          <div className="scroll-art flex justify-center items-center">
            {visible ? (
              <Suspense fallback={<div aria-hidden="true" style={{ width: isMobile ? 300 : 380, height: isMobile ? 260 : 320 }} />}>
                <Stack
                  randomRotation={true}
                  sensitivity={180}
                  sendToBackOnClick={false}
                  cardDimensions={{ width: isMobile ? 300 : 380, height: isMobile ? 260 : 320 }}
                  cardsData={stackImages}
                />
              </Suspense>
            ) : (
              <div aria-hidden="true" style={{ width: isMobile ? 300 : 380, height: isMobile ? 260 : 320 }} />
            )}
          </div>
        </div>

        <Education />

        <section className="mt-16 md:mt-20" aria-labelledby="certifications-heading">
          <div className="scroll-items mb-9 text-center">
            <p className="striped-label mb-3 justify-center text-gray-300">Continuous Learning</p>
            <h3 id="certifications-heading" className="section-headline text-white">
              Certifications <span>&amp; Training</span>
            </h3>
          </div>
          <div className="scroll-cards grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {certifications.slice(0, certificateCount).map(cert => (
              <CertificationCard key={cert.title} {...cert} />
            ))}
          </div>
          {certificateCount < certifications.length && (
            <div className="scroll-panel mt-9 flex justify-center">
              <button type="button" onClick={() => setCertificateCount(count => count + 3)}
                aria-label="Load More certifications"
                className="button-label flex items-center gap-2 rounded-full border border-current px-5 py-2.5 text-white transition-colors hover:bg-zinc-500/15">
                <Plus aria-hidden size={16} /> Load More
              </button>
            </div>
          )}
        </section>
      </div>
    </section>
  );
};

export default About;
