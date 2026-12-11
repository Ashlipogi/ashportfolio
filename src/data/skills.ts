export type SkillCategoryId =
  | 'frontend'
  | 'backend-databases'
  | 'cms-ecommerce'
  | 'development-deployment'
  | 'design-productivity'
  | 'ai-assisted-development';

export interface SkillCategory {
  id: SkillCategoryId;
  title: string;
}

type SimpleIconTechnology = {
  id: string;
  name: string;
  category: SkillCategoryId;
  cloudOrder: number;
  icon: {
    type: 'simple';
    slug: string;
  };
};

type ImageTechnology = {
  id: string;
  name: string;
  category: SkillCategoryId;
  cloudOrder: number;
  icon: {
    type: 'image';
    src?: string;
    lightSrc?: string;
    darkSrc?: string;
    width?: number;
    height?: number;
  };
};

export type SkillTechnology = SimpleIconTechnology | ImageTechnology;

export const skillCategories = [
  { id: 'frontend', title: 'Frontend Development' },
  { id: 'backend-databases', title: 'Backend & Databases' },
  { id: 'cms-ecommerce', title: 'CMS & E-commerce' },
  { id: 'development-deployment', title: 'Development & Deployment' },
  { id: 'design-productivity', title: 'Design & Productivity' },
  { id: 'ai-assisted-development', title: 'AI-Assisted Development' },
] satisfies readonly SkillCategory[];

// This list is the single source for the Skills accordion and icon cloud.
// Keep the existing cloud icons and image paths represented here.
export const skillTechnologies = [
  { id: 'javascript', name: 'JavaScript', category: 'frontend', cloudOrder: 1, icon: { type: 'simple', slug: 'javascript' } },
  { id: 'php', name: 'PHP', category: 'backend-databases', cloudOrder: 2, icon: { type: 'simple', slug: 'php' } },
  { id: 'python', name: 'Python', category: 'backend-databases', cloudOrder: 3, icon: { type: 'simple', slug: 'python' } },
  { id: 'laravel', name: 'Laravel', category: 'backend-databases', cloudOrder: 4, icon: { type: 'simple', slug: 'laravel' } },
  { id: 'react', name: 'React', category: 'frontend', cloudOrder: 5, icon: { type: 'simple', slug: 'react' } },
  { id: 'bootstrap', name: 'Bootstrap', category: 'frontend', cloudOrder: 6, icon: { type: 'simple', slug: 'bootstrap' } },
  { id: 'mysql', name: 'MySQL', category: 'backend-databases', cloudOrder: 7, icon: { type: 'simple', slug: 'mysql' } },
  { id: 'git', name: 'Git', category: 'development-deployment', cloudOrder: 8, icon: { type: 'simple', slug: 'git' } },
  { id: 'nodejs', name: 'Node.js', category: 'backend-databases', cloudOrder: 9, icon: { type: 'simple', slug: 'nodedotjs' } },
  { id: 'tailwind-css', name: 'Tailwind CSS', category: 'frontend', cloudOrder: 10, icon: { type: 'simple', slug: 'tailwindcss' } },
  { id: 'html5', name: 'HTML5', category: 'frontend', cloudOrder: 11, icon: { type: 'simple', slug: 'html5' } },
  { id: 'css3', name: 'CSS3', category: 'frontend', cloudOrder: 12, icon: { type: 'simple', slug: 'css3' } },
  { id: 'uikit', name: 'UIKit', category: 'frontend', cloudOrder: 13, icon: { type: 'simple', slug: 'uikit' } },
  { id: 'astro', name: 'Astro', category: 'frontend', cloudOrder: 14, icon: { type: 'simple', slug: 'astro' } },
  { id: 'wordpress', name: 'WordPress', category: 'cms-ecommerce', cloudOrder: 15, icon: { type: 'simple', slug: 'wordpress' } },
  { id: 'xampp', name: 'XAMPP', category: 'development-deployment', cloudOrder: 16, icon: { type: 'simple', slug: 'xampp' } },
  { id: 'canva', name: 'Canva', category: 'design-productivity', cloudOrder: 17, icon: { type: 'simple', slug: 'canva' } },
  { id: 'openai', name: 'OpenAI', category: 'ai-assisted-development', cloudOrder: 18, icon: { type: 'simple', slug: 'openai' } },
  { id: 'gmail', name: 'Gmail', category: 'design-productivity', cloudOrder: 19, icon: { type: 'simple', slug: 'gmail' } },
  { id: 'google-drive', name: 'Google Drive', category: 'design-productivity', cloudOrder: 20, icon: { type: 'simple', slug: 'googledrive' } },
  { id: 'github', name: 'GitHub', category: 'development-deployment', cloudOrder: 21, icon: { type: 'simple', slug: 'github' } },
  { id: 'supabase', name: 'Supabase', category: 'backend-databases', cloudOrder: 22, icon: { type: 'simple', slug: 'supabase' } },
  { id: 'anydesk', name: 'AnyDesk', category: 'design-productivity', cloudOrder: 23, icon: { type: 'simple', slug: 'anydesk' } },
  { id: 'vercel', name: 'Vercel', category: 'development-deployment', cloudOrder: 24, icon: { type: 'simple', slug: 'vercel' } },
  { id: 'cpanel', name: 'cPanel', category: 'development-deployment', cloudOrder: 25, icon: { type: 'simple', slug: 'cpanel' } },
  { id: 'filezilla', name: 'FileZilla', category: 'development-deployment', cloudOrder: 26, icon: { type: 'simple', slug: 'filezilla' } },
  {
    id: 'yootheme-pro',
    name: 'YOOtheme Pro',
    category: 'cms-ecommerce',
    cloudOrder: 28,
    icon: {
      type: 'image',
      lightSrc: '/imgs/yootheme-logo-dark.svg',
      darkSrc: '/imgs/yootheme-logo-white.svg',
      width: 42,
      height: 9,
    },
  },

  {
    id: 'visual-studio-code',
    name: 'Visual Studio Code',
    category: 'development-deployment',
    cloudOrder: 27,
    icon: {
      type: 'image',
      src: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/vscode/vscode-original.svg',
    },
  },
  {
    id: 'laravel-cloud',
    name: 'Laravel Cloud',
    category: 'development-deployment',
    cloudOrder: 30,
    icon: {
      type: 'image',
      lightSrc: '/imgs/laravel-cloud-dark.png',
      darkSrc: '/imgs/image-removebg-preview (2).png',
    },
  },

  {
    id: 'microsoft-office',
    name: 'Microsoft Office',
    category: 'design-productivity',
    cloudOrder: 29,
    icon: { type: 'image', src: '/imgs/microsoft-office3327-removebg-preview.png' },
  },

] satisfies readonly SkillTechnology[];

