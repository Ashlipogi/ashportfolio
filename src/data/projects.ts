export type ProjectCategory = 'Client Project' | 'Academic Project' | 'Self Learning';
export type ClientProjectGalleryKey = 'aia' | 'tmobelli';

export interface ProjectRecord {
  projectId: number;
  title: string;
  subtitle?: string;
  company?: string;
  category: ProjectCategory;
  summary: string;
  cardHighlights: string[];
  description: string;
  achievements: string[];
  technologies: string[];
  galleryKey?: ClientProjectGalleryKey;
  period?: string;
}

export interface SelfLearningWebsite {
  title: string;
  featured?: boolean;
  portfolioYear: string;
  subtitle: string;
  summary: string;
  cardHighlights: string[];
  description: string;
  highlights: string[];
  image: string;
  url: string;
  technologies: string[];
}

export const projectRecords: ProjectRecord[] = [
  {
    projectId: 3,
    title: 'SDA Management System',
    company: 'AIA Philippines',
    period: '2024',
    category: 'Client Project',
    summary: 'I helped develop and maintain a portal for AIA Philippines where staff can manage member profiles, publish agency news, and share upcoming events.',
    cardHighlights: ['Built dynamic pages with PHP', 'Tested and debugged Laravel features'],
    description: 'Assisted in developing and maintaining the company website, improving user experience and functionality.',
    achievements: [
      'Worked with HTML, CSS, JavaScript, and PHP to build dynamic web pages',
      'Contributed to backend development using Laravel and managed databases',
      'Tested and debugged applications to ensure optimal performance',
    ],
    technologies: ['HTML', 'CSS', 'JavaScript', 'PHP', 'Laravel'],
    galleryKey: 'aia',
  },
  {
    projectId: 4,
    title: 'Purchase Order Management System (POMS)',
    company: 'T-Mobelli Kitchens & Closets Inc.',
    period: '2024',
    category: 'Client Project',
    summary: 'I built a purchasing system for T-Mobelli that brings supplier records, inventory, and purchase orders together so staff can check costs before placing an order.',
    cardHighlights: ['Tracked stock and product costs', 'Simplified data entry for employees'],
    description: 'Developed an automated system to streamline product management, including inventory, costing, and purchase order systems.',
    achievements: [
      'Implemented the system using native PHP and SQL, with XAMPP for local development',
      'Created user-friendly interfaces to simplify data entry and improve efficiency for employees',
      'Collaborated with the team to ensure smooth implementation and functionality',
    ],
    technologies: ['Native PHP', 'SQL', 'XAMPP'],
    galleryKey: 'tmobelli',
  },
  {
    projectId: 0,
    title: 'Capstone Project - Integrated Management System',
    subtitle: 'Item Inventory, Transfer & Returns Management',
    category: 'Academic Project',
    period: '2024 - 2025',
    summary: 'For my capstone, I built a system that lets staff follow an item from inventory through transfers and returns, with printable records for each transfer.',
    cardHighlights: ['Added role-based access and approvals', 'Tracked item condition on return'],
    description: 'A comprehensive management system that integrates three core modules: Item Inventory Management, Item Transfer System, and Returned Items Management. This project demonstrates full-stack development capabilities using React, Inertia.js, and modern web technologies.',
    achievements: [
      'Developed integrated dashboard with real-time statistics and analytics',
      'Implemented comprehensive user authentication and role-based access control',
      'Created robust inventory tracking with category management and supplier integration',
      'Built item transfer system with approval workflows and tracking',
      'Designed returned items management with condition tracking and reporting',
      'Integrated print functionality for reports and transfer documents',
      'Implemented advanced search, filtering, and pagination features',
    ],
    technologies: ['React.js', 'Inertia.js', 'Laravel Framework', 'MySQL Database', 'Tailwind CSS', 'PHP'],
  },
  {
    projectId: 2,
    title: 'Inventory Management System',
    subtitle: 'Inventory, Sales & Stock Control Platform',
    category: 'Self Learning',
    period: '2024 - 2025',
    summary: 'I built a dashboard that connects daily sales with incoming and outgoing stock so users can see how each transaction affects inventory value and profit.',
    cardHighlights: ['Flags low-stock items', 'Shows revenue and profit by sale'],
    description: 'An inventory and sales platform for managing item costs, selling prices, stock levels, and day-to-day transactions. Its dashboard highlights inventory value, profit, low-stock items, sales, and pull-in/pull-out activity, with dedicated workflows for each operation.',
    achievements: [
      'Built a dashboard for inventory value, selling value, profit, low-stock alerts, and recent activity',
      'Created item management with categories, flexible units, cost and selling prices, and stock totals',
      'Added sales workflows with quantity, price, revenue, and profit summaries',
      'Implemented pull-in and pull-out workflows with stock validation and transaction history',
      'Added search, pagination, monthly trends, and top-item analytics',
      'Included profile management and system branding settings',
    ],
    technologies: ['React.js', 'TypeScript', 'Laravel Framework', 'MySQL Database', 'Tailwind CSS', 'PHP', 'JavaScript'],
  },
];

export const selfLearningWebsites: SelfLearningWebsite[] = [
  {
    title: 'Fintrack',
    featured: true,
    portfolioYear: '2026',
    subtitle: 'Personal Finance & Bill Tracker',
    summary: 'I built Fintrack to show how much is left after bills. Users can track income and spending, set monthly budgets, and schedule email reminders for unpaid bills.',
    cardHighlights: ['Reschedule one bill without moving the rest', 'Try the demo without signing in'],
    description: 'Fintrack brings accounts, transactions, budgets, and bill schedules into one dashboard. Users can choose how early to get an email reminder for each bill. If the bill is still unpaid on its due date, Fintrack sends a follow-up. The public demo shows how paying a sample bill changes the amount left for the month.',
    highlights: [
      'Built a ledger for income, expenses, and transfers between accounts',
      'Added recurring bills with flexible due dates and optional email reminders',
      'Grouped reminders into one daily email and skipped bills already marked as paid',
      'Created a guided walkthrough with fictional transactions',
    ],
    image: '/imgs/fintrack.webp',
    url: 'https://fintrack-ledger-ph.vercel.app/about',
    technologies: ['Laravel', 'React', 'TypeScript', 'Inertia.js', 'PostgreSQL', 'Tailwind CSS'],
  },
  {
    title: 'Lorem Ipsum Tavern',
    portfolioYear: '2026',
    subtitle: 'Figma-to-Code • Responsive Astro Site',
    summary: 'I turned a Figma design into a five-page Astro website where visitors can browse the menu, check upcoming events, and find activities for kids.',
    cardHighlights: ['Created menu and events pages', 'Adapted navigation for mobile screens'],
    description: 'Translated a Figma design into a responsive, multi-page Astro website for Lorem Ipsum Tavern, carrying the visual layouts into reusable site components.',
    highlights: [
      'Built pages for Home, Menu, What’s On, Kids Corner, and Contact',
      'Adapted navigation, imagery, and layouts for mobile, tablet, and desktop',
      'Structured the site with reusable Astro layouts and page components',
    ],
    image: '/imgs/lorem-ipsum-tavern.webp',
    url: 'https://lorem-ipsum-tavern.vercel.app/',
    technologies: ['Astro', 'Figma-to-Code', 'Responsive Design'],
  },
  {
    title: 'Lorem Ipsum Property Care',
    portfolioYear: '2026',
    subtitle: 'Figma-to-Code • Responsive Astro Site',
    summary: 'I built a website for Lorem Ipsum Property Care that pairs each service with photos of the work and gives visitors a contact form for inquiries.',
    cardHighlights: ['Optimized photos for each screen size', 'Built a testimonial carousel'],
    description: 'Built a five-page property care website from a Figma design, with responsive photo layouts, service listings, and a contact form.',
    highlights: [
      'Created reusable Astro components for page banners, navigation, and testimonials',
      'Optimized photos for different screen sizes with Astro’s image tools',
      'Built an animated mobile menu and a testimonial carousel',
    ],
    image: '/imgs/lorem-ipsum-property-care.webp',
    url: 'https://lorem-ipsum-property-care.vercel.app/',
    technologies: ['Astro', 'Figma-to-Code', 'Responsive Design'],
  },
  {
    title: 'Reusable Astro Portfolio',
    portfolioYear: '2026',
    subtitle: 'Astro Portfolio Template • Responsive Design',
    summary: 'I created an Astro portfolio template that developers can personalize with their own experience, projects, and certificates. The demo uses sample profile content.',
    cardHighlights: ['Built reusable project sections', 'Added responsive navigation'],
    description: 'Explored a reusable Astro portfolio layout with sections for a profile, experience, projects, certificates, and contact information. The live demo uses placeholder profile content.',
    highlights: [
      'Organized content into reusable portfolio sections',
      'Included responsive navigation and project showcases',
      'Built with Astro and a clean, editorial visual style',
    ],
    image: '/imgs/reusable-astro-portfolio.webp',
    url: 'https://reusable-astro-portfolio.vercel.app/',
    technologies: ['Astro', 'Portfolio Design', 'Responsive Design'],
  },
];
