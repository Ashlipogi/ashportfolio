export interface EducationEntry {
  level: string;
  degree: string;
  school: string;
  location?: string;
  period: string;
  status?: string;
  description?: string;
  achievements?: string[];
}

export const educationData: EducationEntry[] = [
  {
    level: 'College',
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
    level: 'Senior High School',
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
    level: 'Junior High School',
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
