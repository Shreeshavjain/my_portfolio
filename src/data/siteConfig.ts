// /data/siteConfig.ts

// ─── PERSONAL ───────────────────────────────────────────────
export const person = {
  name: "Shreesha V Jain",
  firstName: "Shreesha",
  lastName: "V Jain.",
  role: "Full Stack Developer & AI/ML Engineer",
  bio: "Full Stack Developer & AI/ML Engineer building <full-stack>scalable web applications</full-stack> and working with <devops>Artificial Intelligence and Machine Learning</devops>.",
  email: "jainshreeshav@gmail.com",
  location: "Shimoga, Karnataka, India",
  timezone: "Asia/Kolkata",
  available: true,
  year: "2026",
} as const;

// ─── SOCIALS ────────────────────────────────────────────────
export const socials = {
  github: "https://github.com/Shreeshavjain",
  linkedin: "https://www.linkedin.com/in/shreesha-v-jain-b712a6382/",
  instagram: "https://www.instagram.com/jainshreeshav/?hl=en",
  twitter: "https://x.com",
  leetcode: "https://leetcode.com",
  email: `mailto:${person.email}`,
} as const;

// ─── RESUME ─────────────────────────────────────────────────
export const resume = {
  url: "/Shreesha_V_Jain_Resume.pdf",
  downloadFilename: "Shreesha_V_Jain_Resume.pdf",
} as const;

// ─── TECH STACK ─────────────────────────────────────────────
export interface TechItem {
  label: string;
  hoverColor: string;
}

export const techStack: { row1: TechItem[]; row2: TechItem[] } = {
  row1: [
    { label: "React", hoverColor: "#61DAFB" },
    { label: "Next.js", hoverColor: "#ffffff" },
    { label: "TypeScript", hoverColor: "#3178C6" },
    { label: "Tailwind", hoverColor: "#06B6D4" },
    { label: "Gemini API", hoverColor: "#8B5CF6" },
    { label: "PostgreSQL", hoverColor: "#336791" },
  ],
  row2: [
    { label: "Node.js", hoverColor: "#68A063" },
    { label: "Java", hoverColor: "#FFD43B" },
    { label: "MongoDB", hoverColor: "#00ED64" },
    { label: "Framer Motion", hoverColor: "#FF0080" },
    { label: "Docker", hoverColor: "#2496ED" },
    { label: "Prisma", hoverColor: "#DC382D" },
  ],
};

// ─── EXPERIENCE ──────────────────────────────────────────────
export interface Experience {
  company: string;
  role: string;
  period: string;
  description: string;
  current: boolean;
}

export const experiences: Experience[] = [
  {
    company: "Open for work",
    role: "Full Stack Developer",
    period: "Current",
    description:
      "Actively seeking new challenges in Software Engineering or System Architecture. Open to freelance projects, contract work, or full-time roles where I can build scalable, high-performance solutions.",
    current: true,
  },
  {
    company: "TechieBears Pvt. Ltd.",
    role: "Full Stack Developer",
    period: "2024 — 2025",
    description:
      "Engineered high-performance web platforms with a focus on GSAP animations and IndexedDB for offline persistence. Managed the end-to-end SDLC using React, Node.js, and TypeScript to build responsive, robust systems.",
    current: false,
  },
];

// ─── EDUCATION ───────────────────────────────────────────────
export interface Education {
  degree: string[];
  institution: string;
  period: string;
  grade: string;
  location: string;
  status: "current" | "completed";
  color: "primary" | "blue" | "emerald" | "orange" | "muted";
}

export const education: Education[] = [
  {
    degree: ["B.Tech", "Artificial Intelligence & Machine Learning"],
    institution: "NMAM Institute of Technology, Nitte",
    period: "CURRENT • SEM 3",
    grade: "9.17 CGPA",
    location: "Nitte, Karnataka, India",
    status: "current",
    color: "primary",
  },
  {
    degree: ["PUC", "(12th Grade)"],
    institution: "PACE PU College, Tavarachatnahalli",
    period: "2025",
    grade: "88.67%",
    location: "Shivamogga, Karnataka, India",
    status: "completed",
    color: "blue",
  },
  {
    degree: ["SSLC", "(10th Grade)"],
    institution: "Sri Ramakrishna Vidyaniketan, Gopal",
    period: "2023",
    grade: "86.08%",
    location: "Shivamogga, Karnataka, India",
    status: "completed",
    color: "orange",
  }
];

// ─── PROJECTS ────────────────────────────────────────────────
export interface Project {
  id: string;
  title: string;
  description: string;
  tags: string[];
  link?: string;
  repo?: string;
  isPrivateRepo?: boolean;
  image?: string;
  video?: string;
  poster?: string;
  badge?: string;
  previewType?: "desktop" | "mobile";
}

export const projects: Project[] = [
  {
    id: "1",
    title: "Aster Café — Premium Café Portfolio",
    description:
      "A luxury hospitality website designed for cafés and restaurants to showcase their story, chefs, signature dishes, gallery, and ambience, featuring Google Maps and table-reservation functionality.",
    tags: ["Next.js", "TypeScript", "Tailwind CSS", "Framer Motion"],
    link: "https://cafe-portfolio-psi.vercel.app/",
    isPrivateRepo: true,
    video: "/projects/aster-cafe.mp4",
    poster: "/projects/aster-cafe.png",
  },
  {
    id: "2",
    title: "Class Web 2.0 — Academic Resource Platform",
    badge: "Patent Published",
    description:
      'A centralized notes-sharing platform built for live student use to eliminate delayed and unequal access to learning materials. Features role-based admin access with credentialed uploads for notes, PPTs, and PDFs so an entire class can access resources instantly. Patent application published: App No. 202641022723 A ("A System and Method for Secure Digital Storage and Controlled Sharing of Academic Learning Resources").',
    tags: ["Next.js", "MongoDB", "Cloudinary", "Auth", "REST APIs"],
    link: "https://class-web-2-0.vercel.app/",
    repo: "https://github.com/Shreeshavjain/class_web_2.0",
    image: "/projects/class_web_2.0.jpg",
    previewType: "mobile",
  },
  {
    id: "3",
    title: "Full-Stack E-Commerce Platform",
    description:
      "An end-to-end digital storefront with user authentication, product catalog and variants, cart, wishlist, admin inventory management, checkout, Razorpay payment integration, and order tracking.",
    tags: ["Next.js", "TypeScript", "MongoDB", "Razorpay", "Cloudinary"],
    repo: "https://github.com/Shreeshavjain/e-commerce-demo-",
    image: "/projects/ecommerce-demo.png",
  },
  {
    id: "4",
    title: "Squid Game — Wiki Club Event Quiz Platform",
    description:
      "Built and deployed an interactive, Squid Game-themed quiz web application for a live Wiki Club NMAMIT event. Successfully handled 100+ concurrent players with real-time scoring, live leaderboards, and stable traffic management throughout the event.",
    tags: ["Next.js", "TypeScript", "Tailwind CSS", "Vercel"],
    link: "https://squid-game-wiki-iota.vercel.app/",
    repo: "https://github.com/Shreeshavjain/squid-game-wiki",
    image: "/projects/squid-game.png",
  },
  {
    id: "5",
    title: "Gym Portfolio — Business Website Demo",
    description:
      "A conversion-focused business website built for local gyms to replace manual customer enquiries with a centralized online presence. Showcases membership plans, coaching programs, and offerings with direct WhatsApp, Instagram, and Google Maps integrations.",
    tags: ["Next.js", "TypeScript", "Tailwind CSS", "Framer Motion"],
    link: "https://gym-prortfolio.vercel.app/",
    repo: "https://github.com/Shreeshavjain/gym-prortfolio",
    image: "/projects/gymdemo1.png",
  },
  {
    id: "6",
    title: "Harry Potter Quiz Game — Wiki Club Event Platform",
    description:
      "An interactive Harry Potter-themed trivia and game web application built for a live Wiki Club NMAMIT event. Handled ~150 players with real-time scoring, a live leaderboard, and smooth event-day traffic management.",
    tags: ["Next.js", "TypeScript", "Tailwind CSS", "Vercel"],
    link: "https://wiki-harry-game.vercel.app/",
    repo: "https://github.com/Shreeshavjain/wiki_harry_game",
    image: "/projects/harrygame.png",
  },
];

// ─── TESTIMONIALS ────────────────────────────────────────────
export interface Testimonial {
  id: string;
  name: string;
  role: string;
  company: string;
  text: string;
}

export const testimonials: Testimonial[] = [
  {
    id: "1",
    name: "Rohit Miryala",
    role: "SDE",
    company: "TechieBears Pvt. Ltd.",
    text: "Shreesha worked with us on a full-stack platform and handled the UI side really well. The GSAP animations implemented were smooth and actually improved the feel of the product. Shreesha is very detail-oriented and easy to work with.",
  },
  {
    id: "2",
    name: "Srushtika Vallal",
    role: "College Student",
    company: "Freelance Client",
    text: "I had only 24 hours left and my project was just a basic frontend with static data. He turned it into a fully working project with everything needed. I was really stressed at first, but seeing it all come together properly at the end was a huge relief."
  },
  {
    id: "3",
    name: "Twinkle Hanwate",
    role: "College Student",
    company: "Freelance Client",
    text: "I had to get a project done within a week for college, and he helped me pull it off without stress. Everything was ready on time, looked clean, and worked properly. Really helped me meet my deadline.",
  },
  {
    id: "4",
    name: "Vishal Kirtyanya",
    role: "SDE",
    company: "Freelance Client",
    text: "I reached out to him for a bunch of small tasks and he got them done quickly without any back and forth. He understands what needs to be done and just executes it cleanly.",
  },
];

// ─── BLOG ────────────────────────────────────────────────────
export interface BlogPost {
  title: string;
  description: string;
  slug: string;
  date: string;
  readTime: string;
  tags: string[];
  category: string;
}

export const blogPosts: BlogPost[] = [
  {
    title: "How I Structure Full Stack Apps with Next.js and Prisma",
    description: "A practical breakdown of building scalable and maintainable full-stack applications using Next.js, Prisma, and TypeScript.",
    slug: "nextjs-prisma-production-architecture",
    date: "2026-04-04",
    readTime: "6 min",
    tags: ["Next.js", "Prisma", "TypeScript", "Full Stack", "Backend"],
    category: "fullstack",
  },
];

export interface BlogCategory {
  id: string;
  label: string;
}

export const blogCategories: BlogCategory[] = [
  { id: "frontend", label: "Frontend" },
  { id: "backend", label: "Backend" },
  { id: "fullstack", label: "Full Stack" },
  { id: "devops", label: "DevOps" },
  { id: "dsa", label: "DSA" },
  // { id: "system-design", label: "System Design" },
  // { id: "career", label: "Career" },
  // { id: "tools", label: "Tools" },
];

// ─── SEO / METADATA ──────────────────────────────────────────
export const seo = {
  url: "https://shreeshavjain-fawn.vercel.app/",
  siteName: "Shreesha V Jain Portfolio",
  ogImage: "https://shreeshavjain-fawn.vercel.app/og-image.png",
  twitterHandle: "",
  googleVerification: "cIA6t7lrm7bP85h9L0MiaI6I5a3yfqBvbs4De7nFfCs",
} as const;