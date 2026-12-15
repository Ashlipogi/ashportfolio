import { useState, useEffect, useRef } from 'react';
import { Award, BookOpen } from 'lucide-react';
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
      title: 'Claude Claude Code 101',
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
          <div className="space-y-4 md:space-y-6">
            <div>
              <p className="mb-3 inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs text-gray-300">
                Get to know me
              </p>
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white">
                About Me
              </h2>
            </div>

            <p
              className="text-sm md:text-base text-gray-400 leading-relaxed"
            >
              I am a motivated and detail-oriented IT professional with experience in web development and WordPress website customization. I have hands-on experience using WordPress and YOOtheme Builder to create responsive and user-friendly websites, along with skills in HTML, CSS, and modern development tools. I am a fast learner, adaptable, and committed to problem-solving, continuous learning, and delivering quality work. I aim to contribute my technical skills and creativity to a team while continuing to grow professionally in the IT industry.
            </p>

            <div className="flex flex-wrap gap-3 md:gap-4">
              {['Problem Solver', 'Fast Learner', 'Team Player'].map((skill, index) => (
                <SpotlightCard 
                  key={skill}
                  className="px-3 md:px-4 py-1.5 md:py-2 bg-gradient-to-r from-white/10 to-white/5 border border-white/20 rounded-full hover:from-white/20 hover:to-white/10 hover:border-white/40 transition-all duration-300"
                >
                  <span className="text-white text-sm md:text-base">{skill}</span>
                </SpotlightCard>
              ))}
            </div>
          </div>

          <div className="flex justify-center items-center">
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

        {/* Certifications Section */}
{/* Certifications Section */}
<div className="mt-16 md:mt-20">
  <div className="text-center mb-8 md:mb-12">
    <p className="mb-3 inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs text-gray-300">
      Continuous Learning
    </p>
    <h3 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-4 text-white">
      Certifications & Training
    </h3>
    <p className="text-gray-400 mt-4 max-w-2xl mx-auto text-sm md:text-base">
      Professional certifications and specialized training that demonstrate my commitment to continuous learning and technical excellence.
    </p>
  </div>

  {/* Modified grid to match Work Experience style */}
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
    {certifications.map((cert, index) => (
      <SpotlightCard
        key={index}
        className="site-card group relative p-0"
      >
        {/* Certification Image */}
        {cert.image && (
          <div className="h-48 w-full overflow-hidden rounded-t-xl">
            <img
              src={cert.image}
              alt={cert.title}
              width={cert.imageWidth}
              height={cert.imageHeight}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div className="p-6">
          {/* Title and Organization */}
          <div className="mb-4">
            <h3 className="text-xl font-bold text-white mb-1">{cert.title}</h3>
            <p className="text-gray-300 font-medium">{cert.organization}</p>
          </div>

          {/* Type and Duration */}
          <div className="flex items-center gap-2 text-sm text-gray-400 mb-3">
            <cert.icon className="w-4 h-4" />
            <span>{cert.type}</span>
            {cert.duration && <span>• {cert.duration}</span>}
            
          </div>

          {/* Skills/Topics Covered - Using type as fallback */}
          <div className="flex flex-wrap gap-2 mb-6">
            {[cert.type, cert.extra].filter(Boolean).map((skill, i) => (
              <span 
                key={i} 
                className="px-3 py-1 bg-white/10 rounded-full text-xs text-gray-300"
              >
                {skill}
              </span>
            ))}
          </div>


          {/* Bottom section with period and button */}
          <div className="flex items-center justify-between pt-2 border-t border-white/10">
            <span className="text-xs text-gray-400">
              {cert.period}
            </span>
            {cert.link && (
              <a
                href={cert.link}
                target="_blank"
                rel="noopener noreferrer"
                className="site-button site-button-primary"
              >
                <span>View</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M12 5l7 7-7 7"/>
                </svg>
              </a>
            )}
          </div>
        </div>
      </SpotlightCard>
    ))}
  </div>

</div>
      </div>
    </section>
  );
};

export default About;
