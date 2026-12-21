import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, ArrowLeft, ArrowRight, ArrowUpRight, Images, Check, Plus } from 'lucide-react';
import SpotlightCard from './SpotlightCard';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { projectRecords, selfLearningWebsites } from '../data/projects';
const pageSize = 3;
const websites = selfLearningWebsites.map(site => ({ ...site, category: 'Self Learning' as const }));
const projects = [
  ...websites.filter(site => site.featured),
  ...projectRecords,
  ...websites.filter(site => !site.featured),
];
const labels = { 'Client Project': 'Client Work', 'Academic Project': 'Academic', 'Self Learning': 'Self Learning' };
const filters = ['All', ...Object.values(labels)].map(label => ({
  label,
  items: projects.filter(project => label === 'All' || labels[project.category] === label),
}));

const SelectedProjects = () => {
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState<number | null>(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const modalRef = useRef<HTMLDivElement>(null);
  const modalOpenerRef = useRef<HTMLElement | null>(null);
  const projectsRef = useRef(null);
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

    const element = projectsRef.current;
    if (!element) return;
    observer.observe(element);

    return () => {
      observer.unobserve(element);
    };
  }, []);

  // Client project galleries are shared with their Selected Projects records.
  const clientProjectGalleries = {
    aia: {
      images: [
        {
          category: 'Authentication & Homepage',
          images: [
            { 
              src: '/imgs/aia/Screenshot 2025-06-26 142054.optimized.webp',
              title: 'Login Portal', 
              description: 'Secure authentication system with SDA branding and user credentials' 
            },
            { 
              src: '/imgs/aia/Screenshot 2025-06-26 142005.optimized.webp',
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
              src: '/imgs/aia/Screenshot 2025-06-26 143239.optimized.webp',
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

  const [limit, setLimit] = useState(pageSize);

  const getProjectCategories = (projectId: number) => {
    const project = projectRecords.find(record => record.projectId === projectId);
    if (project?.galleryKey) return clientProjectGalleries[project.galleryKey].images;
    return allMajorProjectImages.find(imageSet => imageSet.projectId === projectId)?.categories || [];
  };

  const getAllImages = () => {
    if (selectedProject === null) return [];
    return getProjectCategories(selectedProject).flatMap(category =>
      category.images.map(image => ({ ...image, category: category.category }))
    );
  };
  const selectedProjectRecord = projectRecords.find(project => project.projectId === selectedProject);
  const selectedProjectCategories = selectedProject === null ? [] : getProjectCategories(selectedProject);
  const nextImage = () => {
    const allImages = getAllImages();
    setSelectedImageIndex((prev) => (prev + 1) % allImages.length);
  };

  const prevImage = () => {
    const allImages = getAllImages();
    setSelectedImageIndex((prev) => (prev - 1 + allImages.length) % allImages.length);
  };

  const openProjectModal = (projectId: number) => {
    modalOpenerRef.current = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
    setSelectedProject(projectId);
    setShowProjectModal(true);
    setSelectedImageIndex(0);
  };

  const closeProjectModal = () => {
    setShowProjectModal(false);
    setSelectedProject(null);
    setSelectedImageIndex(0);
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

  const renderCard = (project: typeof projects[number]) => {
    const website = 'url' in project;
    const image = website ? project.image : getProjectCategories(project.projectId)[0]?.images[0]?.src;
    const preview = (
      <>
        <img src={image} alt="" loading="lazy" decoding="async"
          className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-300 motion-safe:group-hover:scale-[1.03]" />
        <span className="button-label absolute bottom-3 right-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-zinc-950/90 px-3.5 py-2 text-zinc-50 shadow-md backdrop-blur-sm transition-colors group-hover:bg-zinc-950">
          {website ? <ArrowUpRight aria-hidden size={16} /> : <Images aria-hidden size={16} />}
          {website ? 'Visit Site' : 'View Gallery'}
          <span className="sr-only"> for {project.title}{website && ' (opens in a new tab)'}</span>
        </span>
      </>
    );
    const frame = 'group relative block aspect-video w-full overflow-hidden rounded-2xl border border-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4';

    return (
      <article key={project.title} className="flex min-w-0 flex-col text-white">
        {website ? (
          <a className={frame} href={project.url} target="_blank" rel="noopener noreferrer">
            {preview}
          </a>
        ) : (
          <button className={frame} type="button" aria-haspopup="dialog"
            onClick={() => openProjectModal(project.projectId)}>
            {preview}
          </button>
        )}
        <div className="mt-4 flex flex-wrap justify-between gap-2 text-xs text-gray-400">
          <span>{labels[project.category]}</span>
          <span className="tabular-nums">{website ? `Added ${project.portfolioYear}` : project.period}</span>
        </div>
        <h3 className="mt-1.5 text-xl font-semibold leading-7 tracking-tight">{project.title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-gray-400">{project.summary}</p>
        <ul className="space-y-1 py-3 text-sm text-gray-300">
          {project.cardHighlights.map(item => (
            <li key={item} className="flex items-start gap-2">
              <Check aria-hidden className="mt-1 h-3.5 w-3.5 shrink-0 text-gray-400" />{item}
            </li>
          ))}
        </ul>
        <ul aria-label="Tech stack" className="mt-auto flex flex-wrap gap-1.5">
          {project.technologies.map(tech => (
            <li key={tech} className="rounded-md bg-zinc-500/10 px-2 py-1 text-xs text-gray-300">
              {tech}
            </li>
          ))}
        </ul>
      </article>
    );
  };

  return (
    <>
      <section aria-labelledby="selected-projects-heading" ref={projectsRef}
        className={`content-section transition-all duration-700 ease-in-out ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
        <div className="site-container">
          <div className="scroll-items mb-7 text-center">
            <p className="striped-label mb-3 justify-center text-gray-300">Projects</p>
            <h2 id="selected-projects-heading" className="section-headline text-white">
              Selected <span>Work</span>
            </h2>
          </div>
          <Tabs defaultValue="All" onValueChange={() => setLimit(pageSize)}>
            <TabsList aria-label="Filter projects" className="scroll-panel selected-projects-tabs flex h-auto flex-wrap justify-center gap-1 bg-transparent p-0">
              {filters.map(({ label, items }) => (
                <TabsTrigger key={label} value={label}
                  className="button-label rounded-full px-2 py-2 text-gray-400 transition-colors hover:text-white data-[state=active]:bg-white data-[state=active]:text-black sm:px-5 sm:py-2.5">
                  {label}<sup className="ml-1 opacity-70">{items.length}</sup>
                </TabsTrigger>
              ))}
            </TabsList>
            {filters.map(({ label, items }) => (
              <TabsContent key={label} value={label} className="mt-9">
                <div className="scroll-cards grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                  {items.slice(0, limit).map(renderCard)}
                </div>
                <p role="status" className="sr-only">Showing {Math.min(limit, items.length)} of {items.length} projects</p>
                {limit < items.length && (
                  <div className="scroll-panel mt-9 flex justify-center">
                    <button type="button" onClick={() => setLimit(count => count + pageSize)}
                      className="button-label flex items-center gap-2 rounded-full border border-current px-5 py-2.5 text-white transition-colors hover:bg-zinc-500/15">
                      <Plus aria-hidden className="h-4 w-4" /> Load More
                    </button>
                  </div>
                )}
              </TabsContent>
            ))}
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
                  {selectedProjectRecord?.title}
                </h3>
                <p className="text-gray-300">
                  {selectedProjectRecord?.company ?? selectedProjectRecord?.subtitle}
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
              <div className="modal-dark-surface flex min-w-0 flex-none flex-col bg-black lg:min-h-0 lg:flex-1">
                <div className="relative flex h-[40dvh] flex-none items-center justify-center lg:h-auto lg:min-h-0 lg:flex-1">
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
                    <div className="modal-dark-surface shrink-0 border-t border-white/10 bg-white/[0.03] px-4 py-4 lg:px-6">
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
              <div className="max-h-[40dvh] w-full shrink-0 overflow-y-auto bg-white/10 p-4 lg:max-h-none lg:w-80 lg:p-6">
                <div className="space-y-6">
                  {selectedProjectCategories.map((category, categoryIndex) => (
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
                                <span className="button-label text-white text-center px-1">{image.title}</span>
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

export default SelectedProjects;
