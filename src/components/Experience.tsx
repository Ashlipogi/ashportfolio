import { useState,useRef,useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, ArrowLeft, ArrowRight } from 'lucide-react';
import SpotlightCard from './SpotlightCard';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
const Experience = () => {
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [modalType, setModalType] = useState<'work' | 'major' | null>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const modalOpenerRef = useRef<HTMLElement | null>(null);
  const experienceRef = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.1, rootMargin: '50px 0px -50px 0px' }
    );

    const element = experienceRef.current;
    if (!element) return;
    observer.observe(element);

    return () => {
      observer.unobserve(element);
    };
  }, []);

  // --- Work Experience Data ---
  // ... keep existing code (experiences array, majorProjects array, projects object, allMajorProjectImages array)
  const experiences = [

    {
      title: 'Web Developer',
      company: 'AIA Philippines',
      period: 'August 2024 - November 2024',
      description: 'Assisted in developing and maintaining the company website, improving user experience and functionality.',
      highlights: [
        'Website development',
        'HTML, CSS & JavaScript',
        'Laravel backend',
        'Database management'
      ],
      achievements: [
        'Worked with HTML, CSS, JavaScript, and PHP to build dynamic web pages',
        'Contributed to backend development using Laravel and managed databases',
        'Tested and debugged applications to ensure optimal performance'
      ],
      hasProject: true,
      projectKey: 'aia'
    },
    {
      title: 'Web Developer',
      company: 'T-Mobelli Kitchens & Closets Inc.',
      period: 'August 2024 - November 2024',
      description: 'Developed an automated system to streamline product management, including inventory, costing, and purchase order systems.',
      highlights: [
        'Inventory management',
        'Product costing',
        'Purchase orders',
        'Laravel system'
      ],
      achievements: [
        'Utilized the Laravel framework to build and deploy the system locally for internal use',
        'Created user-friendly interfaces to simplify data entry and improve efficiency for employees',
        'Collaborated with the team to ensure smooth implementation and functionality'
      ],
      hasProject: true,
      projectKey: 'tmobelli'
    }
  ];

  
  const majorProjects = [
    {
      title: 'Capstone Project - Integrated Management System',
      subtitle: 'Item Inventory, Transfer & Returns Management',
      period: '2024 - 2025',
      description:
        'A comprehensive management system that integrates three core modules: Item Inventory Management, Item Transfer System, and Returned Items Management. This project demonstrates full-stack development capabilities using React, Inertia.js, and modern web technologies.',
      achievements: [
        'Developed integrated dashboard with real-time statistics and analytics',
        'Implemented comprehensive user authentication and role-based access control',
        'Created robust inventory tracking with category management and supplier integration',
        'Built item transfer system with approval workflows and tracking',
        'Designed returned items management with condition tracking and reporting',
        'Integrated print functionality for reports and transfer documents',
        'Implemented advanced search, filtering, and pagination features'
      ],
      technologies: [
        'React.js',
        'Inertia.js',
        'Laravel Framework',
        'MySQL Database',
        'Tailwind CSS',
        'PHP',
      ],
      hasProject: true,
      projectId: 0
    },
    {
      title: 'Inventory Management System',
      subtitle: 'Inventory, Sales & Stock Control Platform',
      period: '2024 - 2025',
      description:
        'An inventory and sales platform for managing item costs, selling prices, stock levels, and day-to-day transactions. Its dashboard highlights inventory value, profit, low-stock items, sales, and pull-in/pull-out activity, with dedicated workflows for each operation.',
      achievements: [
        'Built a dashboard for inventory value, selling value, profit, low-stock alerts, and recent activity',
        'Created item management with categories, flexible units, cost and selling prices, and stock totals',
        'Added sales workflows with quantity, price, revenue, and profit summaries',
        'Implemented pull-in and pull-out workflows with stock validation and transaction history',
        'Added search, pagination, monthly trends, and top-item analytics',
        'Included profile management and system branding settings'
      ],
      technologies: [
        'React.js',
        'TypeScript',
        'Laravel Framework',
        'MySQL Database',
        'Tailwind CSS',
        'PHP',
        'JavaScript'
      ],
      hasProject: true,
      projectId: 2
    }
    
  ];

  // --- Project Images (Work Experience) ---
  const projects = {
    aia: {
      title: 'AIA Philippines',
      subtitle: 'SDA Management System',
      images: [
        {
          category: 'Authentication & Homepage',
          images: [
            { 
              src: '/imgs/aia/Screenshot 2025-06-26 142054.webp',
              title: 'Login Portal', 
              description: 'Secure authentication system with SDA branding and user credentials' 
            },
            { 
              src: '/imgs/aia/Screenshot 2025-06-26 142005.webp',
              title: 'Homepage Welcome', 
              description: 'Main landing page showcasing the online community and agency performance' 
            }
          ]
        },
        {
          category: 'News & Media Management',
          images: [
            { 
              src: '/imgs/aia/Screenshot 2025-06-26 142937.webp',
              title: 'News & Media Section', 
              description: 'Content management for news, events, and triumphs with filtering options' 
            },
            { 
              src: '/imgs/aia/Screenshot 2025-06-26 143239.webp',
              title: 'Timeline View', 
              description: 'Historical timeline showing company milestones and achievements from 2005-2018' 
            },
            { 
              src: '/imgs/aia/Screenshot 2025-06-26 142900.png', 
              title: 'Add News Modal', 
              description: 'Interface for adding new news items with embed code functionality' 
            },
            { 
              src: '/imgs/aia/Screenshot 2025-06-26 142912.webp',
              title: 'News Management', 
              description: 'News, events, and triumphs management with success notifications' 
            },
            { 
              src: '/imgs/aia/Screenshot 2025-06-26 142920.webp',
              title: 'Edit News Modal', 
              description: 'News editing interface with Facebook embed integration' 
            }
          ]
        },
        {
          category: 'Member Management System',
          images: [
            { 
              src: '/imgs/aia/Screenshot 2025-06-26 142318.png', 
              title: 'Branch Managers Dashboard', 
              description: 'Overview of Makati branch managers with profile management and action buttons' 
            },
            { 
              src: '/imgs/aia/Screenshot 2025-06-26 142558.png', 
              title: 'Members Overview', 
              description: 'Complete view of branch managers and employees with profile cards and management tools' 
            },
            { 
              src: '/imgs/aia/Screenshot 2025-06-26 142626.png', 
              title: 'Add New Employee', 
              description: 'Employee registration form with manager selection, education background, and skills tracking' 
            },
            { 
              src: '/imgs/aia/Screenshot 2025-06-26 142324.png', 
              title: 'Edit Branch Manager', 
              description: 'Manager profile editing interface with detailed information and file upload capabilities' 
            },
            { 
              src: '/imgs/aia/Screenshot 2025-06-26 142615.png', 
              title: 'Add Branch Manager', 
              description: 'New manager registration form with education background and skills management' 
            },
            { 
              src: '/imgs/aia/Screenshot 2025-06-26 143005.png', 
              title: 'Makati Branch View', 
              description: 'Branch-specific view showing managers and employee hierarchy' 
            },
            { 
              src: '/imgs/aia/Screenshot 2025-06-26 143201.png', 
              title: 'Employee Background Modal', 
              description: 'Detailed employee background information display with education and skills' 
            },
            { 
              src: '/imgs/aia/Screenshot 2025-06-26 142636.png', 
              title: 'Edit Employee Profile', 
              description: 'Comprehensive employee editing form with rich text editors for background and skills' 
            },
            { 
              src: '/imgs/aia/Screenshot 2025-06-26 143146.png', 
              title: 'Manager Background Modal', 
              description: 'Manager background information display showing education and key skills' 
            }
          ]
        },
        {
          category: 'Customer Inquiries',
          images: [
            { 
              src: '/imgs/aia/Screenshot 2025-06-26 142702.png', 
              title: 'Customer Inquiries Dashboard', 
              description: 'Management interface for tracking customer inquiries with detailed fields' 
            }
          ]
        },
        {
          category: 'Contact & Location Services',
          images: [
            { 
              src: '/imgs/aia/Screenshot 2025-06-26 143301.webp',
              title: 'Contact & Branch Locations', 
              description: 'Contact form and branch location finder with integrated mapping for SDA offices' 
            }   
          ]
        }
      ]
    },
    tmobelli: {
      title: 'T-Mobelli Kitchens & Closets Inc.',
      subtitle: 'Purchase Order Management System (POMS)',
      images: [
        {
          category: 'Dashboard & Overview',
          images: [
            { src: '/imgs/pos/Screenshot 2025-06-24 111103.png', title: 'Main Dashboard', description: 'Overview of total vendors, items, and purchase orders with statistics' }
          ]
        },
        {
          category: 'Vendor Management',
          images: [
            { src: '/imgs/pos/Screenshot 2025-06-24 111121.png', title: 'Vendors List', description: 'Complete vendor management with contact information and actions' },
            { src: '/imgs/pos/Screenshot 2025-06-24 111245.png', title: 'Register New Vendor', description: 'Form to add new vendors with contact details' },
            { src: '/imgs/pos/Screenshot 2025-06-24 111143.png', title: 'Vendor Actions', description: 'Edit, view, and delete vendor options' }
          ]
        },
        {
          category: 'Item Management', 
          images: [
            { src: '/imgs/pos/Screenshot 2025-06-24 111133.png', title: 'Items List', description: 'Product catalog with descriptions and pagination' },
            { src: '/imgs/pos/Screenshot 2025-06-24 111229.png', title: 'Create New Item', description: 'Form to add new items to the inventory' }
          ]
        },
        {
          category: 'Purchase Orders',
          images: [
            { src: '/imgs/pos/Screenshot 2025-06-24 111152.png', title: 'Purchase Orders List', description: 'Track all purchase orders with vendor details and amounts' },
            { src: '/imgs/pos/Screenshot 2025-06-24 111219.png', title: 'New Purchase Order', description: 'Create new purchase orders with item selection' }
          ]
        },
        {
          category: 'System Settings',
          images: [
            { src: '/imgs/pos/Screenshot 2025-06-24 111205.png', title: 'System Configuration', description: 'System information and logo management settings' }
          ]
        }
      ]
    }
  };

  // --- Project Images (Major Projects) ---
  const allMajorProjectImages = [
    // Capstone Project Images
    {
      projectId: 0,
            categories: [
        {
          category: 'Authentication & Login',
          images: [
            { src: '/imgs/inv/Screenshot 2025-06-24 211513.webp', title: 'Login Page', description: 'Secure login interface with remember me functionality and password recovery' }
          ]
        },
        {
          category: 'Dashboard & Analytics',
          images: [
            { src: '/imgs/inv/Screenshot 2025-06-24 211652.png', title: 'Main Dashboard', description: 'Comprehensive overview with statistics for categories, suppliers, items, borrowed items, overdue items, and transferred items' }
          ]
        },
        {
          category: 'Category Management',
          images: [
            { src: '/imgs/inv/Screenshot 2025-06-24 211711.png', title: 'Categories Management', description: 'Add new categories and view all existing categories with management options' }
          ]
        },
        {
          category: 'Supplier Management',
          images: [
            { src: '/imgs/inv/Screenshot 2025-06-24 211719.png', title: 'Suppliers List', description: 'Complete supplier database with contact information, address, and action buttons' }
          ]
        },
        {
          category: 'Item Inventory',
          images: [
            { src: '/imgs/inv/Screenshot 2025-06-24 211732.png', title: 'Items Management', description: 'Comprehensive item listing with advanced filtering, search, and pagination features' }
          ]
        },
        {
          category: 'Item Transfer System',
          images: [
            { src: '/imgs/inv/Screenshot 2025-06-24 212059.png', title: 'Item Borrow Form', description: 'Add new item borrow requests with date selection and item search functionality' },
            { src: '/imgs/inv/Screenshot 2025-06-24 212121.png', title: 'Signatory Management', description: 'Manage authorized signatories for transfer approvals and documentation' }
          ]
        },
        {
          category: 'Reports & Documentation',
          images: [
            { src: '/imgs/inv/Screenshot 2025-06-24 212108.png', title: 'Item Reports', description: 'Generate detailed reports with filtering options and total amount calculations' },
            { src: '/imgs/inv/Screenshot 2025-06-24 212149.png', title: 'Print Document', description: 'Printable transfer documents with official formatting and signatory sections' }
          ]
        },
        {
          category: 'Profile Management',
          images: [
            { src: '/imgs/inv/Screenshot 2025-06-24 212159.png', title: 'Profile Settings', description: 'User profile management with personal information updates and password change functionality' }
          ]
        }
      ]
    },

    {
      projectId: 1,
      categories: [
        {
          category: 'Admin Authentication',
          images: [
            { src: '/imgs/reds/Screenshot 2025-06-26 122905.png', title: 'Admin Login', description: 'Secure admin login interface with dark theme and gradient design for system access' }
          ]
        },
        {
          category: 'Admin Dashboard',
          images: [
            { src: '/imgs/reds/Screenshot 2025-06-26 122918.png', title: 'Dashboard Overview', description: 'Admin dashboard with total products statistics, welcome message, and user profile dropdown menu' }
          ]
        },
        {
          category: 'Product Management',
          images: [
            { src: '/imgs/reds/Screenshot 2025-06-26 122945.png', title: 'Add New Product', description: 'Comprehensive product creation form with category, name, affiliate links, TikTok embed code, price, and photo upload fields' },
            { src: '/imgs/reds/Screenshot 2025-06-26 123000.png', title: 'Products List', description: 'Product management interface showing all products with images, names, prices, affiliate/embed links, and action buttons' },
            { src: '/imgs/reds/Screenshot 2025-06-26 123131.webp', title: 'Edit Product', description: 'Product editing interface with pre-filled data including TikTok embed code and all product details for easy updates' }
          ]
        },
        {
          category: 'Frontend Store',
          images: [
            { src: '/imgs/reds/Screenshot 2025-06-26 123159.webp', title: 'Store Homepage', description: 'Beautiful gradient homepage with welcome message, navigation menu, and featured products carousel section' },
            { src: '/imgs/reds/Screenshot 2025-06-26 123210.webp', title: 'Product Showcase', description: 'Product carousel display with navigation arrows showing featured items and promotional content' }
          ]
        },
        {
          category: 'Product Catalog & Search',
          images: [
            { src: '/imgs/reds/Screenshot 2025-06-26 123224.webp', title: 'Products Page', description: 'Product catalog with category filtering (All, Tops, Bags, Lights), search functionality, and product grid with prices and visit buttons' },
            { src: '/imgs/reds/Screenshot 2025-06-26 123326.webp', title: 'Platform Selection', description: 'Modal popup allowing customers to choose between TikTok and Shopee platforms for product purchase' }
          ]
        },
        {
          category: 'TikTok Integration',
          images: [
            { src: '/imgs/reds/Screenshot 2025-06-26 123502.webp', title: 'TikTok Product Demo', description: 'Embedded TikTok video player showing product demonstration with Filipino language content and social engagement features' }
          ]
        }
      ]
    },
    // Inventory Management System Images
    {
      projectId: 2,
      categories: [
        {
          category: 'Dashboard & Analytics',
          images: [
            { src: '/inventory/Screenshot 2026-12-08 070520.webp', title: 'Inventory Dashboard', description: 'Dashboard with date-range filters, item and value summaries, pull-in and pull-out statistics, monthly trends, and low-stock alerts' },
            { src: '/inventory/Screenshot 2026-12-08 070532.webp', title: 'Inventory Trends & Activity', description: 'Dashboard analytics for monthly stock trends, top items by value and profit, and recent pull-in and pull-out activity' }
          ]
        },
        {
          category: 'Inventory & Item Management',
          images: [
            { src: '/inventory/Screenshot 2026-12-08 070556.webp', title: 'Item Inventory', description: 'Item listing with stock, category, unit, cost and selling prices, profit margin, inventory value, and recent additions' },
            { src: '/inventory/Screenshot 2026-12-08 070635.webp', title: 'Add New Item', description: 'Item form for name, category, quantity, unit, cost price, and selling price, with profit calculations' }
          ]
        },
        {
          category: 'Sales',
          images: [
            { src: '/inventory/Screenshot 2026-12-08 070702.webp', title: 'Sales & Available Items', description: 'Sales overview with available stock, revenue summaries, item search, and recent sales activity' },
            { src: '/inventory/Screenshot 2026-12-08 070721.webp', title: 'Record a Sale', description: 'Sale form with available stock, quantity, selling price, optional notes, and calculated revenue and profit' }
          ]
        },
        {
          category: 'Stock Movement',
          images: [
            { src: '/inventory/Screenshot 2026-12-08 070745.webp', title: 'Pull In Stock', description: 'Stock receiving screen with item quantities, inventory values, and recent pull-in activity' },
            { src: '/inventory/Screenshot 2026-12-08 070758.webp', title: 'Record a Pull In', description: 'Stock intake form with quantity, optional notes, updated stock total, cost investment, and potential value' },
            { src: '/inventory/Screenshot 2026-12-08 070829.webp', title: 'Pull Out Stock', description: 'Stock dispatch screen with available quantities, low-stock warnings, and recent pull-out activity' },
            { src: '/inventory/Screenshot 2026-12-08 070844.webp', title: 'Record a Pull Out', description: 'Stock dispatch form with quantity validation, remaining stock, dispatched value, and realized profit' }
          ]
        },
        {
          category: 'Account & System Settings',
          images: [
            { src: '/inventory/Screenshot 2026-12-08 070400.png', title: 'Sign In', description: 'Inventory system sign-in screen with branded panel, email and password fields, and password recovery' },
            { src: '/inventory/Screenshot 2026-12-08 070910.png', title: 'Profile Settings', description: 'Profile form for updating account details, profile picture, and password' },
            { src: '/inventory/Screenshot 2026-12-08 070920.png', title: 'Customize System', description: 'System settings for updating the application name and logo' }
          ]
        }
      ]
    }
  ];

  const majorProjectCards = majorProjects.filter(project => project.projectId !== 2);
  const selfLearningProjects = majorProjects.filter(project => project.projectId === 2);
  const selfLearningWebsites = [
    {
      title: 'Maryland Tavern Website',
      subtitle: 'Figma-to-Code • Responsive Astro Site',
      description: 'Translated a Figma design into a responsive, multi-page Astro website for Maryland Tavern, carrying the visual layouts into reusable site components.',
      highlights: [
        'Built pages for Home, Menu, What’s On, Kids Corner, and Contact',
        'Adapted navigation, imagery, and layouts for mobile, tablet, and desktop',
        'Structured the site with reusable Astro layouts and page components'
      ],
      image: '/imgs/Maryland Thumbnail.webp',
      url: 'https://maryland-astro-practice-build.vercel.app/',
      technologies: ['Astro', 'Figma-to-Code', 'Responsive Design']
    }
  ];
  const selfLearningItemCount = selfLearningProjects.length + selfLearningWebsites.length;

  // --- Modal Image Logic ---
  // ... keep existing code (getAllImages, nextImage, prevImage, openProjectModal, closeProjectModal functions)
  const getAllImages = () => {
    if (modalType === 'work') {
      return projects[selectedProject].images.flatMap(category =>
        category.images.map(img => ({ ...img, category: category.category }))
      );
    } else if (modalType === 'major') {
      const projectImages = allMajorProjectImages.find(p => p.projectId === selectedProject)?.categories || [];
      return projectImages.flatMap(category =>
        category.images.map(img => ({ ...img, category: category.category }))
      );
    }
    return [];
  };

  const nextImage = () => {
    const allImages = getAllImages();
    setSelectedImageIndex((prev) => (prev + 1) % allImages.length);
  };

  const prevImage = () => {
    const allImages = getAllImages();
    setSelectedImageIndex((prev) => (prev - 1 + allImages.length) % allImages.length);
  };

  const openProjectModal = (projectKeyOrId, type: 'work' | 'major') => {
    modalOpenerRef.current = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
    setSelectedProject(projectKeyOrId);
    setModalType(type);
    setShowProjectModal(true);
    setSelectedImageIndex(0);
  };

  const closeProjectModal = () => {
    setShowProjectModal(false);
    setSelectedProject(null);
    setSelectedImageIndex(0);
    setModalType(null);
  };

  useEffect(() => {
    if (!showProjectModal) return;
    const appRoot = document.getElementById('root');
    const previousOverflow = document.body.style.overflow;
    const wasInert = appRoot?.inert ?? false;
    document.body.style.overflow = 'hidden';
    if (appRoot) appRoot.inert = true;
    requestAnimationFrame(() => modalRef.current?.focus());

    return () => {
      document.body.style.overflow = previousOverflow;
      if (appRoot) appRoot.inert = wasInert;
      modalOpenerRef.current?.focus();
    };
  }, [showProjectModal]);

  const renderMajorProjectCard = (project: typeof majorProjects[number], index: number) => {
    const projectImages = allMajorProjectImages.find(imageSet => imageSet.projectId === project.projectId);
    const featuredImage = project.hasProject && projectImages?.categories[0]?.images[0];

    return (
      <SpotlightCard key={index} className="site-card group relative p-0">
        {featuredImage && (
          <button
            type="button"
            aria-label={`View ${project.title} project gallery, starting with ${featuredImage.title}`}
            className="group relative block h-56 w-full overflow-hidden rounded-t-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white"
            onClick={() => openProjectModal(project.projectId, 'major')}
          >
            <img
              src={featuredImage.src}
              alt={featuredImage.title}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/60 to-transparent p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
              <span className="font-medium text-white">{featuredImage.title}</span>
            </div>
          </button>
        )}

        <div className="p-6">
          <div className="mb-4">
            <h3 className="mb-1 text-xl font-bold text-white">{project.title}</h3>
            <p className="text-sm font-medium text-gray-300">{project.subtitle}</p>
          </div>

          <p className="mb-4 line-clamp-3 text-sm text-gray-300">{project.description}</p>

          <div className="mb-4">
            <h4 className="mb-2 text-sm font-medium text-white">Highlights:</h4>
            <ul className="space-y-1">
              {project.achievements.slice(0, 3).map((achievement, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-gray-400">
                  <div className="achievement-bullet mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-white" />
                  <span>{achievement.length > 80 ? `${achievement.substring(0, 80)}...` : achievement}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mb-6 flex flex-wrap gap-2">
            {project.technologies.slice(0, 5).map((tech, i) => (
              <span key={i} className="rounded-full bg-white/10 px-2.5 py-1 text-xs text-gray-300">
                {tech}
              </span>
            ))}
            {project.technologies.length > 5 && (
              <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs text-gray-300">
                +{project.technologies.length - 5}
              </span>
            )}
          </div>

          <div className="flex items-center justify-between border-t border-white/10 pt-2">
            <span className="text-xs text-gray-400">{project.period}</span>
            {project.hasProject && (
              <button
                onClick={() => openProjectModal(project.projectId, 'major')}
                className="site-button site-button-primary"
              >
                <span>Explore</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </button>
            )}
          </div>
        </div>
      </SpotlightCard>
    );
  };

  // --- Render ---
  return (
    <>
      {/* Experience and projects */}
    <section
      ref={experienceRef}
      className={`py-12 md:py-20 px-4 transition-all duration-700 ease-in-out ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
      }`}
    >
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10 md:mb-12">
            <p className="mx-auto inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs text-gray-300">
              Skills &amp; Career Highlights
            </p>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4 text-white">
              Experience &amp; Selected Projects
            </h2>
            <p className="text-gray-400 max-w-2xl mt-4 mx-auto text-sm md:text-base">
              Explore my professional journey and the projects I've built along the way.
            </p>
          </div>

          <Tabs defaultValue="work" className="w-full">
            <TabsList
              aria-label="Experience and projects"
              className="mx-auto grid h-12 w-full max-w-xl grid-cols-3 rounded-md border border-white/10 bg-white/5 p-1"
            >
              <TabsTrigger
                value="work"
                className="w-full rounded-md px-4 py-2 text-sm text-gray-400 transition-colors hover:text-white focus-visible:ring-white/70 data-[state=active]:bg-white data-[state=active]:text-black data-[state=active]:shadow-sm"
              >
                Work Experience
              </TabsTrigger>
              <TabsTrigger
                value="major"
                className="w-full rounded-md px-4 py-2 text-sm text-gray-400 transition-colors hover:text-white focus-visible:ring-white/70 data-[state=active]:bg-white data-[state=active]:text-black data-[state=active]:shadow-sm"
              >
                Major Projects
              </TabsTrigger>
              <TabsTrigger
                value="self-learning"
                className="w-full rounded-md px-4 py-2 text-sm text-gray-400 transition-colors hover:text-white focus-visible:ring-white/70 data-[state=active]:bg-white data-[state=active]:text-black data-[state=active]:shadow-sm"
              >
                Self Learning
              </TabsTrigger>
            </TabsList>

            <TabsContent value="work" className="mt-8">
<div className={`grid grid-cols-1 gap-6 md:gap-8 ${
  experiences.length === 1 ? 'md:mx-auto md:max-w-2xl' : 'md:grid-cols-2'
}`}>
  {experiences.map((exp, index) => {
    // Get the first image of the project for the card
    const featuredImage = exp.hasProject 
      ? projects[exp.projectKey].images[0].images[0]
      : null;

    return (
      <SpotlightCard
        key={index}
        className="site-card group relative p-0"
      >
        {/* Featured Image */}
        {featuredImage && (
          <button
            type="button"
            aria-label={`View ${exp.title} project gallery, starting with ${featuredImage.title}`}
            className="block h-48 w-full overflow-hidden rounded-t-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white"
            onClick={() => openProjectModal(exp.projectKey, 'work')}
          >
            <img
              src={featuredImage.src}
              alt={featuredImage.title}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover"
            />
          </button>
        )}

        <div className="p-6">
          {/* Title and Company */}
          <div className="mb-4">
            <h3 className="text-xl font-bold text-white mb-1">{exp.title}</h3>
            <p className="text-gray-300 font-medium">{exp.company}</p>
          </div>

          {/* Summary (shortened description) */}
          <p className="text-gray-300 mb-4 line-clamp-2">
            {exp.description.split('.').slice(0, 2).join('.') + '.'}
          </p>

          {/* Project highlights */}
          <div className="flex flex-wrap gap-2 mb-6">
            {exp.highlights.map((highlight, i) => (
              <span 
                key={i} 
                className="px-3 py-1 bg-white/10 rounded-full text-xs text-gray-300"
              >
                {highlight}
              </span>
            ))}
          </div>

          {/* Bottom section with period and button */}
          <div className="flex items-center justify-between pt-2 border-t border-white/10"></div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400">
              {exp.period}
            </span>
            {exp.hasProject && (
              <button
                onClick={() => openProjectModal(exp.projectKey, 'work')}
                 className="site-button site-button-primary"
              >
                  <span>Explore</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M12 5l7 7-7 7"/>
                </svg>
              </button>
            )}
          </div>
        </div>
      </SpotlightCard>
    );
  })}
</div>
</TabsContent>

            <TabsContent value="major" className="mt-8">
              <div className={`grid grid-cols-1 gap-6 md:gap-8 ${
                majorProjectCards.length === 1 ? 'md:mx-auto md:max-w-2xl' : 'md:grid-cols-2'
              }`}>
                {majorProjectCards.map(renderMajorProjectCard)}
              </div>
            </TabsContent>

            <TabsContent value="self-learning" className="mt-8">
              <div className={`grid grid-cols-1 gap-6 md:gap-8 ${
                selfLearningItemCount === 1 ? 'md:mx-auto md:max-w-2xl' : 'md:grid-cols-2'
              }`}>
                {selfLearningProjects.map(renderMajorProjectCard)}
                {selfLearningWebsites.map(website => (
                  <SpotlightCard key={website.title} className="site-card group relative p-0">
                    <a
                      href={website.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Visit ${website.title} (opens in a new tab)`}
                      className="relative block h-56 w-full overflow-hidden rounded-t-xl"
                    >
                      <img
                        src={website.image}
                        alt={`${website.title} homepage`}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover object-top"
                      />
                      <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/60 to-transparent p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                        <span className="font-medium text-white">Visit Maryland Tavern</span>
                      </div>
                    </a>
                    <div className="p-6">
                      <div className="mb-4">
                        <h3 className="mb-1 text-xl font-bold text-white">{website.title}</h3>
                        <p className="text-sm font-medium text-gray-300">{website.subtitle}</p>
                      </div>
                      <p className="mb-4 text-sm text-gray-300">{website.description}</p>
                      <ul className="mb-6 space-y-1">
                        {website.highlights.map(highlight => (
                          <li key={highlight} className="flex items-start gap-2 text-xs text-gray-400">
                            <div className="achievement-bullet mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-white" />
                            <span>{highlight}</span>
                          </li>
                        ))}
                      </ul>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap gap-2">
                          {website.technologies.map(technology => (
                            <span
                              key={technology}
                              className="rounded-full bg-white/10 px-2.5 py-1 text-xs text-gray-300"
                            >
                              {technology}
                            </span>
                          ))}
                        </div>
                        <a
                          href={website.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="site-button site-button-primary"
                        >
                          Visit Live Site
                        </a>
                      </div>
                    </div>
                  </SpotlightCard>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </section>

      {/* Unified Project Modal */}
      {/* ... keep existing code (project modal JSX) */}
      {showProjectModal && selectedProject !== null && createPortal(
        <div
          className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-sm flex items-center justify-center p-2"
          style={{ height: '100dvh', width: '100vw' }}
          tabIndex={-1}
          onClick={closeProjectModal}
          onKeyDown={e => {
            if (e.key === 'Escape') closeProjectModal();
            if (e.key === 'ArrowLeft') prevImage();
            if (e.key === 'ArrowRight') nextImage();
            if (e.key === 'Tab') {
              const focusable = modalRef.current?.querySelectorAll<HTMLElement>(
                'button:not([disabled]), a[href], input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
              );
              if (!focusable?.length) { e.preventDefault(); return; }
              const first = focusable[0];
              const last = focusable[focusable.length - 1];
              if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
              else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
            }
          }}
        >
          <div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            tabIndex={-1}
            className="project-modal relative w-full h-full max-w-[1200px] max-h-[95dvh] bg-black/90 border border-white/20 rounded-2xl overflow-hidden flex flex-col"
            style={{ boxShadow: '0 8px 32px rgba(0,0,0,0.5)' }}
            onClick={e => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="modal-dark-surface flex items-center justify-between p-3 border-b border-white/20 bg-black/90 sticky top-0 z-20">
              <div>
                <h3 id="project-modal-title" className="text-2xl font-bold text-white">
                  {modalType === 'work'
                    ? projects[selectedProject].title
                    : majorProjects.find(p => p.projectId === selectedProject)?.title}
                </h3>
                <p className="text-gray-300">
                  {modalType === 'work'
                    ? projects[selectedProject].subtitle
                    : majorProjects.find(p => p.projectId === selectedProject)?.subtitle}
                </p>
              </div>
              <button
                onClick={closeProjectModal}
                className="p-2 text-gray-400 hover:text-white transition-colors"
                aria-label="Close modal"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
              {/* Image Viewer */}
              <div className="modal-dark-surface flex min-h-0 min-w-0 flex-1 flex-col bg-black">
                <div className="relative flex min-h-[40vh] flex-1 items-center justify-center p-0 lg:min-h-0">
                  {(() => {
                    const allImages = getAllImages();
                    const currentImage = allImages[selectedImageIndex];
                    if (!currentImage) return null;
                    return (
                      <div className="relative w-full h-full flex items-center justify-center">
                        <img
                          src={currentImage.src}
                          alt={currentImage.title}
                          decoding="async"
                          className="max-w-full max-h-full object-contain rounded-lg shadow-2xl mx-auto my-auto"
                        />
                        {/* Image Navigation */}
                        {allImages.length > 1 && (
                          <>
                            <button
                              onClick={prevImage}
                              className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full border border-white/30 bg-black/70 p-2 text-white shadow-lg backdrop-blur-sm transition-colors hover:bg-black/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white lg:left-4"
                              aria-label="Previous image"
                            >
                              <ArrowLeft className="w-6 h-6" />
                            </button>
                            <button
                              onClick={nextImage}
                              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full border border-white/30 bg-black/70 p-2 text-white shadow-lg backdrop-blur-sm transition-colors hover:bg-black/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white lg:right-4"
                              aria-label="Next image"
                            >
                              <ArrowRight className="w-6 h-6" />
                            </button>
                          </>
                        )}
                      </div>
                    );
                  })()}
                </div>

                {(() => {
                  const currentImage = getAllImages()[selectedImageIndex];
                  if (!currentImage) return null;
                  return (
                    <div className="modal-dark-surface border-t border-white/10 bg-white/[0.03] px-4 py-4 lg:px-6">
                      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                        <h4 className="font-semibold text-white">{currentImage.title}</h4>
                        <span className="text-xs text-gray-400">{currentImage.category}</span>
                      </div>
                      <p className="text-sm leading-relaxed text-gray-300">
                        {currentImage.description}
                      </p>
                    </div>
                  );
                })()}
              </div>

              {/* Sidebar with categories and thumbnails */}
              <div className="max-h-[40vh] w-full overflow-y-auto bg-white/10 p-4 lg:max-h-none lg:w-80 lg:p-6">
                <div className="space-y-6">
                  {(modalType === 'work'
                    ? projects[selectedProject].images
                    : (allMajorProjectImages.find(p => p.projectId === selectedProject)?.categories || [])
                  ).map((category, categoryIndex) => (
                    <div key={categoryIndex}>
                      <h4 className="text-white font-semibold mb-3">{category.category}</h4>
                      <div className="grid grid-cols-2 gap-2">
                        {category.images.map((image, imageIndex) => {
                          const globalIndex = getAllImages().findIndex(
                            img => img.src === image.src && img.title === image.title
                          );
                          return (
                            <button
                              key={imageIndex}
                              onClick={() => setSelectedImageIndex(globalIndex)}
                              className={`relative overflow-hidden rounded-lg border-2 transition-all ${
                                selectedImageIndex === globalIndex
                                  ? 'border-white'
                                  : 'border-white/30 hover:border-white/50'
                              }`}
                              aria-label={`View ${image.title}`}
                            >
                              <img
                                src={image.src}
                                alt={image.title}
                                loading="lazy"
                                decoding="async"
                                className="w-full h-16 object-cover"
                              />
                              <div className="modal-dark-surface absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                                <span className="text-xs text-white text-center px-1">{image.title}</span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
};

export default Experience;
