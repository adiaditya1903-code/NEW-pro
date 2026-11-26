export type SkillCategory = 'languages' | 'web' | 'tools';

export interface SkillItem {
  id: string;
  name: string;
  category: SkillCategory;
  focus: string;
}

export interface ProjectItem {
  id: string;
  number: string;
  title: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  tags: string[];
  liveUrl: string;
  sourceUrl?: string;
}

export interface EducationEntry {
  degree: string;
  college: string;
}

export interface SocialProfile {
  id: 'linkedin' | 'github';
  platform: string;
  handle: string;
  url: string;
}

export interface ContactLinks {
  phone: string;
  email: string;
  linkedin: string;
  github: string;
}

export interface GitHubRepoSummary {
  name: string;
  description: string | null;
  language: string | null;
  html_url: string;
  homepage: string | null;
  updated_at: string;
  fork: boolean;
}

export interface GitHubUserSummary {
  login: string;
  name: string | null;
  bio: string | null;
  public_repos: number;
  html_url: string;
  avatar_url: string;
}

export interface PortfolioData {
  owner: {
    name: string;
    role: string;
    heroIntro: string;
    footerTagline: string;
  };
  about: {
    summary: string;
    education: EducationEntry;
    focusAreas: string[];
  };
  skills: SkillItem[];
  projects: ProjectItem[];
  socials: SocialProfile[];
  githubUsername: string;
  verifiedGitHubSnapshot: {
    user: GitHubUserSummary;
    repos: GitHubRepoSummary[];
  };
  contact: ContactLinks;
}

export const portfolioData: PortfolioData = {
  owner: {
    name: 'ADITYA V B',
    role: 'BE Student | Developer | Technology Enthusiast',
    heroIntro:
      'Building responsive web applications with clean engineering, thoughtful motion, and modern user experience.',
    footerTagline: 'Building ideas into digital experiences.',
  },
  about: {
    summary:
      'Focused on crafting fast, intuitive web experiences that blend structured engineering with clean visual design.',
    education: {
      degree: 'Bachelor of Engineering (BE)',
      college: 'Bangalore Institute of Technology',
    },
    focusAreas: [
      'Web Development',
      'UI/UX Design',
      'Frontend Architecture',
      'Product Engineering',
    ],
  },
  skills: [
    { id: 'ts', name: 'TypeScript', category: 'languages', focus: 'Type-safe UI & logic' },
    { id: 'js', name: 'JavaScript', category: 'languages', focus: 'Interactive web' },
    { id: 'python', name: 'Python', category: 'languages', focus: 'Scripting & tooling' },
    { id: 'react-next', name: 'React & Next.js', category: 'web', focus: 'Web applications' },
    { id: 'html-css', name: 'HTML5, CSS3 & Tailwind CSS', category: 'web', focus: 'Responsive UI' },
    { id: 'motion', name: 'Framer Motion & Three.js', category: 'web', focus: 'Motion & 3D' },
    { id: 'git', name: 'Git & GitHub', category: 'tools', focus: 'Version control' },
    { id: 'vercel', name: 'Vercel & Vite', category: 'tools', focus: 'Build & deployment' },
    { id: 'bootstrap', name: 'Bootstrap 5', category: 'tools', focus: 'UI components' },
  ],
  projects: [
    {
      id: 'loin-fitness',
      number: '01',
      title: 'LOIN FITNESS',
      description:
        'Fitness platform featuring workout programs, personalized diet plans, and membership tiers.',
      imageUrl: '/projects/loin-fitness.jpg',
      imageAlt: 'Screenshot of LOIN FITNESS web application',
      tags: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Framer Motion', 'Three.js'],
      liveUrl: 'https://loin-fitness.vercel.app/',
      sourceUrl: 'https://github.com/adiaditya1903-code/LOIN-FITNESS',
    },
    {
      id: 'a-one-store',
      number: '02',
      title: 'A-ONE STORE',
      description:
        'Online storefront for daily essentials with search, promotional offers, cart, and account pages.',
      imageUrl: '/projects/a-one-store.jpg',
      imageAlt: 'Screenshot of A-ONE STORE e-commerce website',
      tags: ['HTML5', 'CSS3', 'JavaScript', 'Bootstrap 5', 'Python'],
      liveUrl: 'https://a-one-store-pi.vercel.app/',
      sourceUrl: 'https://github.com/adiaditya1903-code/A-ONE-Store',
    },
  ],
  socials: [
    {
      id: 'linkedin',
      platform: 'LinkedIn',
      handle: 'aditya-vb-132757320',
      url: 'https://www.linkedin.com/in/aditya-vb-132757320',
    },
    {
      id: 'github',
      platform: 'GitHub',
      handle: '@adiaditya1903-code',
      url: 'https://github.com/adiaditya1903-code',
    },
  ],
  githubUsername: 'adiaditya1903-code',
  verifiedGitHubSnapshot: {
    user: {
      login: 'adiaditya1903-code',
      name: 'Aditya V B',
      bio: 'Web Developer | Marketing | Building Websites & Projects | Turning Ideas into Reality',
      public_repos: 11,
      html_url: 'https://github.com/adiaditya1903-code',
      avatar_url: 'https://avatars.githubusercontent.com/u/313068777?v=4',
    },
    repos: [
      {
        name: 'LOIN-FITNESS',
        description: null,
        language: 'TypeScript',
        html_url: 'https://github.com/adiaditya1903-code/LOIN-FITNESS',
        homepage: 'https://loin-fitness.vercel.app',
        updated_at: '2026-10-11T06:23:04Z',
        fork: false,
      },
      {
        name: 'A-ONE-Store',
        description: null,
        language: 'HTML',
        html_url: 'https://github.com/adiaditya1903-code/A-ONE-Store',
        homepage: 'https://a-one-store-pi.vercel.app',
        updated_at: '2026-08-28T16:31:31Z',
        fork: false,
      },
      {
        name: 'fit-gym',
        description: null,
        language: 'TypeScript',
        html_url: 'https://github.com/adiaditya1903-code/fit-gym',
        homepage: 'https://fit-gym-iota.vercel.app',
        updated_at: '2026-10-10T13:24:54Z',
        fork: false,
      },
      {
        name: 'Porfolio',
        description: null,
        language: 'CSS',
        html_url: 'https://github.com/adiaditya1903-code/Porfolio',
        homepage: 'https://porfolio-lac-gamma.vercel.app',
        updated_at: '2026-09-11T17:20:38Z',
        fork: false,
      },
      {
        name: 'GYM',
        description: null,
        language: 'TypeScript',
        html_url: 'https://github.com/adiaditya1903-code/GYM',
        homepage: null,
        updated_at: '2026-09-19T17:45:32Z',
        fork: false,
      },
      {
        name: 'E-5',
        description: null,
        language: null,
        html_url: 'https://github.com/adiaditya1903-code/E-5',
        homepage: null,
        updated_at: '2026-11-02T10:48:29Z',
        fork: false,
      },
    ],
  },
  contact: {
    phone: '6363561751',
    email: 'bvvs4043@gmail.com',
    linkedin: 'https://www.linkedin.com/in/aditya-vb-132757320',
    github: 'https://github.com/adiaditya1903-code',
  },
};
