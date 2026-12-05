import { useState, useEffect, useRef } from 'react';
import SpotlightCard from './SpotlightCard';
const Education = () => {
const educationRef = useRef(null);
  const [visible, setVisible] = useState(false);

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

    if (educationRef.current) {
      observer.observe(educationRef.current);
    }

    return () => {
      if (educationRef.current) observer.unobserve(educationRef.current);
    };
  }, []);
  const educationData = [
    {
      degree: 'Bachelor of Science in Information Technology',
      school: 'Caraga State University',
      location: 'Cabadbaran City',
      period: '2021-2025',
      status: 'Graduated',
      description: 'Specialized in software development, database management, and information systems.',
      achievements: [
        'Completed thesis on web application development',
      ]
    },
    {
      degree: 'Senior High School (Computer System Services)',
      school: 'National Senior High School',
      location: 'Cabadbaran City',
      period: '2019-2021',
      status: 'Completed',
      description: 'Focused on Computer System Services(CSS) track, gaining hands-on experience in computer hardware, and networking before pursuing further studies in IT.',
      achievements: [
        'With Honor roll student',
      ]
    },
    {
      degree: 'Junior High School',
      school: 'National High School',
      location: 'Cabadbaran City',
      period: '2015-2018',
      status: 'Completed',
      description: 'Built strong foundation in mathematics, science, and early exposure to computer studies.',
      achievements: [
        'Honor roll Student',
        'Participated in Regional Festival of Talents',
      ]
    }
  ];

  return (
    <section 
      id="education" 
      ref={educationRef}
      className={`py-20 px-4 transition-opacity duration-700 ${
        visible ? 'animate-fade-in' : 'animate-fade-out'
      }`}
    >
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <p className="mb-3 inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs text-gray-300">
            Academic Background
          </p>
          <h2 className="text-4xl md:text-5xl font-bold mb-4 text-white">
            Education
          </h2>
          <p className="text-gray-400 max-w-2xl mt-4 mx-auto text-sm md:text-base leading-relaxed">
            My academic journey and the knowledge foundation that drives my passion for technology
          </p>
        </div>

        <div className="space-y-8">
          {educationData.map((edu, index) => (
            <SpotlightCard
              key={index}
              className="site-card group relative p-8"
            >
              <div className="absolute inset-0 bg-white/5 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              
              <div className="relative z-10">
                <div className="flex flex-col md:flex-row md:items-start md:justify-between mb-6">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-white mb-2">{edu.degree}</h3>
                    <p className="text-gray-300 font-medium text-lg">{edu.school}</p>
                    <p className="text-gray-400">{edu.location}</p>
                  </div>
                  <div className="mt-4 md:mt-0 flex flex-col items-start md:items-end gap-2">
                    <span className="inline-block px-3 py-1 bg-white/10 border border-white/20 rounded-full text-sm text-white">
                      {edu.period}
                    </span>
                    <span className="inline-block px-3 py-1 bg-white/20 border border-white/30 rounded-full text-sm text-white">
                      {edu.status}
                    </span>
                  </div>
                </div>
                
                <p className="text-gray-300 mb-6 leading-relaxed">{edu.description}</p>
                
                <div>
                  <h4 className="text-white font-medium mb-3">Key Achievements:</h4>
                  <ul className="space-y-2">
                    {edu.achievements.map((achievement, achievementIndex) => (
                      <li key={achievementIndex} className="flex items-start gap-3 text-gray-400">
                        <div className="achievement-bullet w-1.5 h-1.5 bg-white rounded-full mt-2 flex-shrink-0" />
                        <span>{achievement}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </SpotlightCard>
          ))}
        </div>

 
      </div>
    </section>
  );
};

export default Education;

