export interface EmploymentTechnologyGroup {
  label: string;
  items: string[];
}

export interface EmploymentRecord {
  id: string;
  company: string;
  initials: string;
  logo?: string;
  logoWidth?: number;
  logoHeight?: number;
  position: string;
  startDate: string;
  endDate: string | null;
  dateRange: string;
  isCurrent: boolean;
  overview: string;
  responsibilities: string[];
  technologyGroups: EmploymentTechnologyGroup[];
  website?: string;
}

export const employmentRecords: EmploymentRecord[] = [
  {
    id: 'getmilk',
    company: 'Getmilk',
    initials: 'GM',
    logo: '/imgs/employers/getmilk.svg',
    logoWidth: 871,
    logoHeight: 159,
    position: 'Web Developer',
    startDate: '2025-09',
    endDate: null,
    dateRange: 'September 2025 — Present',
    isCurrent: true,
    overview: 'Working at a web design agency, developing, customizing, and maintaining responsive client websites across healthcare, hospitality, e-commerce, retail, and professional services industries.',
    responsibilities: [
      'Develop, customize, and maintain client websites using WordPress, YOOtheme Pro, and UIkit.',
      'Translate Figma designs into responsive, functional website layouts.',
      'Implement custom website functionality using HTML, CSS, JavaScript, and PHP.',
      'Configure and customize WooCommerce stores, product filtering, shopping experiences, and related functionality.',
      'Implement forms, custom post types, dynamic content, and custom fields.',
      'Troubleshoot website issues and perform responsive testing and quality assurance.',
      'Use AI-assisted development tools to support implementation, debugging, refactoring, and problem-solving while reviewing and understanding the resulting code.',
    ],
    technologyGroups: [
      { label: 'Platforms & commerce', items: ['WordPress', 'YOOtheme Pro', 'UIkit', 'WooCommerce'] },
      { label: 'Languages & frameworks', items: ['HTML', 'CSS', 'JavaScript', 'PHP'] },
      { label: 'WordPress plugins', items: ['Gravity Forms', 'Advanced Custom Fields Pro', 'Custom Post Type UI', 'YITH WooCommerce Ajax Product Filter', 'WooCommerce Side Cart', 'Filter Everything Pro', 'Boxzilla'] },
      { label: 'Workflow & design', items: ['Zoho', 'Figma'] },
    ],
  },
  {
    id: 'aia-philippines',
    company: 'AIA Philippines',
    initials: 'AIA',
    logo: '/imgs/employers/aia.svg',
    logoWidth: 121,
    logoHeight: 46,
    position: 'Web Developer',
    startDate: '2024-08',
    endDate: '2024-11',
    dateRange: 'August 2024 - November 2024',
    isCurrent: false,
    overview: 'Assisted in developing and maintaining the company website, improving user experience and functionality.',
    responsibilities: [
      'Worked with HTML, CSS, JavaScript, and PHP to build dynamic web pages.',
      'Contributed to backend development using Laravel and managed databases.',
      'Tested and debugged applications to ensure optimal performance.',
    ],
    technologyGroups: [
      { label: 'Languages & framework', items: ['HTML', 'CSS', 'JavaScript', 'PHP', 'Laravel'] },
      { label: 'Focus areas', items: ['Website development', 'Database management'] },
    ],
  },
  {
    id: 't-mobelli',
    company: 'T-Mobelli Kitchens & Closets Inc.',
    initials: 'TM',
    logo: '/imgs/employers/t-mobelli-mark.svg',
    logoWidth: 1000,
    logoHeight: 800,
    position: 'Web Developer',
    startDate: '2024-08',
    endDate: '2024-11',
    dateRange: 'August 2024 - November 2024',
    isCurrent: false,
    overview: 'Developed an automated system to streamline product management, including inventory, costing, and purchase order systems.',
    responsibilities: [
      'Implemented the system using native PHP and SQL, with XAMPP for local development.',
      'Created user-friendly interfaces to simplify data entry and improve efficiency for employees.',
      'Collaborated with the team to ensure smooth implementation and functionality.',
    ],
    technologyGroups: [
      { label: 'Languages & database', items: ['Native PHP', 'SQL'] },
      { label: 'Local development', items: ['XAMPP'] },
      { label: 'System areas', items: ['Inventory management', 'Product costing', 'Purchase orders'] },
    ],
  },
];
