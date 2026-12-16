export type ZoneId =
  | "home"
  | "about"
  | "expertise"
  | "experience"
  | "work"
  | "contact";

export interface ZoneConfig {
  id: ZoneId;
  navNumber: string;
  navLabel: string;
  zoneName: string;
  meter: number;
  startMeter: number;
  endMeter: number;
  theme: "dark" | "light";
}

export interface SkillCluster {
  id: string;
  label: string;
  title: string;
  description: string;
  technologies: string[];
}

export interface SkillWallItem {
  name: string;
  clusterId: string;
  side: "left" | "right";
  zMeter: number;
  yOffset: number;
  relatedSlugs: string[];
}

export interface ExperienceItem {
  group: "now" | "before";
  label: string;
  company: string;
  role: string;
  location: string;
  period: string;
  summary: string;
  technologies: string[];
  linkLabel?: string;
  linkUrl?: string;
}

export interface DiagramNode {
  label: string;
  sublabel: string;
}

export interface CaseStudy {
  slug: string;
  index: number;
  category: string;
  title: string;
  role: string;
  summary: string;
  industry: string;
  architecture: string;
  stack: string[];
  liveUrl?: string;
  latencyNote: string;
  diagramNodes: DiagramNode[];
  overview: string;
  challenge: string;
  solution: string;
  deliverables: string[];
}

export const TOTAL_METERS = 208;

export const ZONES: ZoneConfig[] = [
  {
    id: "home",
    navNumber: "01",
    navLabel: "HOME",
    zoneName: "Forest clearing",
    meter: 0,
    startMeter: 0,
    endMeter: 30,
    theme: "dark",
  },
  {
    id: "about",
    navNumber: "02",
    navLabel: "ABOUT",
    zoneName: "Deep forest",
    meter: 44,
    startMeter: 30,
    endMeter: 56,
    theme: "dark",
  },
  {
    id: "expertise",
    navNumber: "03",
    navLabel: "EXPERTISE",
    zoneName: "Cave mouth",
    meter: 67,
    startMeter: 56,
    endMeter: 81,
    theme: "dark",
  },
  {
    id: "experience",
    navNumber: "04",
    navLabel: "EXPERIENCE",
    zoneName: "Stone corridor",
    meter: 93,
    startMeter: 81,
    endMeter: 112,
    theme: "dark",
  },
  {
    id: "work",
    navNumber: "05",
    navLabel: "WORK",
    zoneName: "Crystal cavern",
    meter: 124,
    startMeter: 112,
    endMeter: 186,
    theme: "dark",
  },
  {
    id: "contact",
    navNumber: "06",
    navLabel: "CONTACT",
    zoneName: "Campfire exit",
    meter: 203,
    startMeter: 186,
    endMeter: 208,
    theme: "dark",
  },
];

export const HERO_DATA = {
  brandName: "Thanh Vinh",
  monolithText: "THANH VINH",
  headlinePrimary: "Thanh Vinh —",
  headlineSecondary: "turning complex interfaces into fast products.",
  subtitle:
    "I build responsive, scalable web applications with React, Next.js, Angular, and TypeScript.",
  socialProof: {
    badge: "Frontend Developer",
    highlight: "Healthcare & SaaS Specialist",
    detail: "YouMed · UTH Software Engineering",
  },
  disciplines: [
    { label: "Frontend architecture", clusterId: "frontend" },
    { label: "Healthcare platforms", clusterId: "frameworks" },
    { label: "Real-time web apps", clusterId: "realtime" },
    { label: "UI/UX & AI integration", clusterId: "tooling" },
  ],
  role: "Frontend Developer",
  location: "Ho Chi Minh City, Vietnam",
  timezone: "Asia/Ho_Chi_Minh",
  statusText: "Open to new projects",
};

export const ABOUT_DATA = {
  headlinePrimary: "I’m not just a frontend dev —",
  headlineSecondary: "I’m a product-minded builder.",
  bio: "Based in Ho Chi Minh City and finishing my Software Engineering degree at UTH, I build production healthcare and SaaS platforms at YouMed. I care deeply about clean component architecture, render performance, and intuitive UX details that solve real user problems.",
  kpis: [
    { value: "5.0", label: "Client & team rating" },
    { value: "1,800+", label: "Hours shipped" },
    { value: "100%", label: "On-time delivery" },
    { value: "12+", label: "Interfaces shipped" },
  ],
  workedWith: [
    "YouMed",
    "Doctor Workspace",
    "Y360",
    "Ministry of Health Portal",
    "Tech Accessories E-Commerce",
    "UTH",
  ],
};

export const SKILL_CLUSTERS: SkillCluster[] = [
  {
    id: "frontend",
    label: "FRONTEND ARCHITECTURE",
    title: "Modern UI & Type-Safe Systems",
    description:
      "Designing reusable component libraries, accessible layouts, and responsive design systems with strict TypeScript.",
    technologies: ["React", "Next.js", "TypeScript", "JavaScript", "Tailwind CSS", "HTML5 / CSS3"],
  },
  {
    id: "frameworks",
    label: "FRAMEWORKS & STATE",
    title: "Enterprise & Clinical Apps",
    description:
      "Managing complex client state, server-cache invalidation, and reactive data flows across multi-role portals.",
    technologies: ["Angular", "RxJS", "PrimeNG", "TanStack Query", "Zustand", "CSS Modules"],
  },
  {
    id: "realtime",
    label: "REAL-TIME & API",
    title: "Live Sync & Multi-Language",
    description:
      "Connecting clinical queues, live chat, video/voice consultations, and i18n routing with low-latency feedback.",
    technologies: ["Socket.io", "RESTful APIs", "i18n Routing", "WebRTC / Video", "Node.js", "Charts"],
  },
  {
    id: "tooling",
    label: "TOOLING & AI",
    title: "Workflows & Visual AI",
    description:
      "Leading Git workflows, optimizing Core Web Vitals, and integrating Gemini Vision API for smart product discovery.",
    technologies: ["Git / GitHub", "Figma", "Gemini Vision API", "Three.js", "GSAP", "Performance"],
  },
];

export const SKILL_WALL_ITEMS: SkillWallItem[] = [
  { name: "React", clusterId: "frontend", side: "left", zMeter: 61, yOffset: 1.5, relatedSlugs: ["youmed", "doctor-workspace", "y360", "ecommerce-ai"] },
  { name: "Next.js", clusterId: "frontend", side: "right", zMeter: 62, yOffset: 1.8, relatedSlugs: ["youmed", "doctor-workspace", "ecommerce-ai"] },
  { name: "TypeScript", clusterId: "frontend", side: "left", zMeter: 64, yOffset: 2.3, relatedSlugs: ["youmed", "y360"] },
  { name: "Tailwind CSS", clusterId: "frontend", side: "right", zMeter: 65, yOffset: 1.2, relatedSlugs: ["doctor-workspace", "ecommerce-ai"] },
  { name: "Angular", clusterId: "frameworks", side: "left", zMeter: 67, yOffset: 1.3, relatedSlugs: ["kcb-portal"] },
  { name: "RxJS", clusterId: "frameworks", side: "right", zMeter: 68, yOffset: 2.4, relatedSlugs: ["kcb-portal"] },
  { name: "TanStack Query", clusterId: "frameworks", side: "left", zMeter: 70, yOffset: 2.1, relatedSlugs: ["youmed", "doctor-workspace"] },
  { name: "Zustand", clusterId: "frameworks", side: "right", zMeter: 71, yOffset: 1.5, relatedSlugs: ["doctor-workspace", "y360"] },
  { name: "Socket.io", clusterId: "realtime", side: "left", zMeter: 73, yOffset: 1.6, relatedSlugs: ["youmed", "ecommerce-ai"] },
  { name: "i18n Routing", clusterId: "realtime", side: "right", zMeter: 74, yOffset: 2.2, relatedSlugs: ["youmed"] },
  { name: "PrimeNG", clusterId: "frameworks", side: "left", zMeter: 76, yOffset: 2.4, relatedSlugs: ["kcb-portal"] },
  { name: "Gemini Vision API", clusterId: "tooling", side: "right", zMeter: 77, yOffset: 1.4, relatedSlugs: ["ecommerce-ai"] },
  { name: "Git / GitHub", clusterId: "tooling", side: "left", zMeter: 78.5, yOffset: 1.3, relatedSlugs: ["youmed", "ecommerce-ai"] },
  { name: "Figma", clusterId: "tooling", side: "right", zMeter: 79.5, yOffset: 2.1, relatedSlugs: ["youmed", "doctor-workspace"] },
];

export const EXPERIENCE_DATA: ExperienceItem[] = [
  {
    group: "now",
    label: "Now · Healthcare",
    company: "YouMed",
    role: "Frontend Developer",
    location: "Ho Chi Minh City",
    period: "2025 — 2026",
    summary:
      "Building responsive healthcare interfaces, integrating RESTful APIs, real-time Socket.io updates, and multi-language (i18n) routing while optimizing cross-browser render performance.",
    technologies: ["React.js", "Next.js", "TypeScript", "Socket.io", "i18n"],
    linkLabel: "youmed.vn ↗",
    linkUrl: "https://youmed.vn/",
  },
  {
    group: "now",
    label: "Now · Education",
    company: "UTH — University of Transport HCMC",
    role: "Software Engineering (B.Sc.)",
    location: "Ho Chi Minh City",
    period: "2022 — 2026",
    summary:
      "Completing Software Engineering degree with focus on web architecture, scalable frontend systems, and team-led full-stack projects.",
    technologies: ["Software Engineering", "Web Systems", "Algorithms"],
  },
  {
    group: "before",
    label: "Before · Team Lead",
    company: "Tech Accessories E-Commerce",
    role: "Full-stack Team Leader",
    location: "Ho Chi Minh City",
    period: "2024 — 2025",
    summary:
      "Managed Git workflows and project timelines while building responsive UI, real-time chat with Socket.io, and AI-powered visual image search via Google Gemini Vision API.",
    technologies: ["React.js", "Next.js", "Node.js", "Tailwind CSS", "Socket.io", "Gemini Vision API"],
  },
];

export const CASE_STUDIES: CaseStudy[] = [
  {
    slug: "youmed",
    index: 1,
    category: "Healthcare · Patient Portal",
    title: "YouMed Healthcare Platform",
    role: "Frontend Developer",
    summary:
      "Patient-facing healthcare platform streamlining appointment booking, doctor discovery, and everyday care workflows across devices.",
    industry: "Digital Healthcare",
    architecture: "Next.js SSR/ISR + Socket.io + i18n",
    stack: ["Next.js", "React", "TypeScript", "Socket.io", "i18n"],
    liveUrl: "https://youmed.vn/",
    latencyNote: "First Contentful Paint < 1.1s · Real-time booking slot sync via Socket.io",
    diagramNodes: [
      { label: "Patient Web", sublabel: "Next.js + i18n" },
      { label: "State & Cache", sublabel: "TanStack Query" },
      { label: "Live Sync", sublabel: "Socket.io Events" },
      { label: "Core APIs", sublabel: "Booking & Doctors" },
    ],
    overview:
      "YouMed serves patients across Vietnam looking to discover verified doctors, book clinic appointments, and manage care journeys seamlessly on mobile and desktop.",
    challenge:
      "Appointment availability changes in real time while SEO-heavy doctor profiles require fast initial loads and multi-language routing without layout shifts.",
    solution:
      "Implemented responsive Next.js interfaces backed by typed API contracts, Socket.io live slot updates, and structured i18n routing for fast cross-browser rendering.",
    deliverables: [
      "Responsive doctor discovery & clinic booking flows",
      "Real-time appointment status updates via Socket.io",
      "Multi-language (i18n) routing & localized UI",
      "Cross-browser render & Core Web Vitals optimization",
      "Reusable TypeScript component primitives",
    ],
  },
  {
    slug: "doctor-workspace",
    index: 2,
    category: "Clinical · SaaS Workspace",
    title: "Doctor Workspace",
    role: "Frontend Developer",
    summary:
      "Dedicated clinical workspace enabling doctors to manage patient queues, electronic medical records (EMR), and real-time consultation schedules.",
    industry: "Clinical Operations",
    architecture: "Next.js + Tailwind CSS + Real-time Queue",
    stack: ["Next.js", "React", "Tailwind CSS", "TypeScript"],
    liveUrl: "https://app.doctorworkspace.com/",
    latencyNote: "Zero-reload queue transitions · High-density clinical table UI",
    diagramNodes: [
      { label: "Doctor Console", sublabel: "React + Tailwind" },
      { label: "Queue Engine", sublabel: "Live Patient Flow" },
      { label: "EMR Forms", sublabel: "Structured Records" },
      { label: "Schedule API", sublabel: "REST + WebSocket" },
    ],
    overview:
      "Doctor Workspace equips physicians with a focused clinical dashboard to triage incoming patients, review EMR histories, and run daily consultation schedules.",
    challenge:
      "Doctors switch rapidly between patient queues and medical records under time pressure; any UI lag or cluttered hierarchy slows down consultations.",
    solution:
      "Built a clean, high-contrast clinical workspace with Tailwind CSS, predictable keyboard-friendly workflows, and instant state synchronization.",
    deliverables: [
      "Live patient queue management board",
      "Electronic Medical Record (EMR) viewing & entry views",
      "Real-time consultation schedule timeline",
      "Accessible, responsive clinical UI components",
    ],
  },
  {
    slug: "y360",
    index: 3,
    category: "Medical EdTech · Telehealth",
    title: "Y360 Pharmacist Platform",
    role: "Frontend Developer",
    summary:
      "Specialized platform for pharmacists to complete medical courses and conduct real-time video/voice consultations with doctors.",
    industry: "Medical EdTech",
    architecture: "React SPA + Video/Voice + Analytics Charts",
    stack: ["React", "TypeScript", "Charts", "Real-time Audio/Video"],
    liveUrl: "https://y360.vn/hoc/login",
    latencyNote: "Interactive course progress tracking · Real-time doctor consults",
    diagramNodes: [
      { label: "Pharmacist App", sublabel: "React + TypeScript" },
      { label: "LMS Module", sublabel: "Courses & Quizzes" },
      { label: "Consult Room", sublabel: "Video / Voice Call" },
      { label: "Progress Charts", sublabel: "Analytics UI" },
    ],
    overview:
      "Y360 combines continuing medical education with direct telehealth support so pharmacists can upskill and consult doctors in one unified portal.",
    challenge:
      "Combining media-heavy learning modules, interactive progress charts, and live consultation states required tight state management and resilient UI.",
    solution:
      "Engineered modular React + TypeScript views for course progression, visual analytics charts, and reliable real-time consultation controls.",
    deliverables: [
      "Interactive medical course & certification interface",
      "Real-time video & voice consultation workflow",
      "Learning progress & performance data charts",
      "Type-safe state & error-resilient media controls",
    ],
  },
  {
    slug: "kcb-portal",
    index: 4,
    category: "GovTech · Healthcare Portal",
    title: "National Healthcare Facility Portal",
    role: "Frontend Developer",
    summary:
      "Official national healthcare portal operated by the Ministry of Health for looking up licensed medical facilities and clinical data across Vietnam.",
    industry: "Public Health / GovTech",
    architecture: "Angular + RxJS + PrimeNG Enterprise UI",
    stack: ["Angular", "RxJS", "PrimeNG", "TypeScript"],
    liveUrl: "https://thongtinkcb.gov.vn/",
    latencyNote: "Reactive RxJS search streams · Nationwide facility directory",
    diagramNodes: [
      { label: "Public Portal", sublabel: "Angular + PrimeNG" },
      { label: "Reactive Layer", sublabel: "RxJS Streams" },
      { label: "Search & Filter", sublabel: "Facility Lookup" },
      { label: "MOH Registry", sublabel: "Licensed Data" },
    ],
    overview:
      "Cổng thông tin khám bệnh, chữa bệnh is an official Ministry of Health portal providing citizens and administrators with verified data on licensed medical facilities nationwide.",
    challenge:
      "Handling large, filterable nationwide healthcare datasets with strict data accuracy and consistent enterprise UI patterns.",
    solution:
      "Leveraged Angular, RxJS reactive streams, and PrimeNG data components to deliver fast, debounced facility lookups and structured clinical views.",
    deliverables: [
      "Nationwide licensed facility search & filtering",
      "RxJS-powered reactive data fetching & caching",
      "PrimeNG accessible data tables & detail views",
      "Consistent government-grade UI layout",
    ],
  },
  {
    slug: "ecommerce-ai",
    index: 5,
    category: "E-Commerce · Visual AI",
    title: "Tech Accessories & Visual Search",
    role: "Full-stack Team Leader",
    summary:
      "Full-stack e-commerce platform featuring real-time customer support chat via Socket.io and AI-powered visual product search using Gemini Vision API.",
    industry: "E-Commerce & Retail",
    architecture: "Next.js + Node.js + Socket.io + Gemini Vision",
    stack: ["Next.js", "React", "Node.js", "Tailwind CSS", "Socket.io", "Gemini Vision API"],
    latencyNote: "Image-to-product matching via Gemini Vision · Live Socket.io chat",
    diagramNodes: [
      { label: "Storefront", sublabel: "Next.js + Tailwind" },
      { label: "Visual Search", sublabel: "Gemini Vision API" },
      { label: "Live Chat", sublabel: "Socket.io Server" },
      { label: "Commerce API", sublabel: "Node.js Backend" },
    ],
    overview:
      "Led a full-stack team to build a modern tech accessories storefront where shoppers can upload a photo of a gadget to find matching accessories and chat live with support.",
    challenge:
      "Coordinating Git workflows across the team while integrating multimodal AI image recognition and bidirectional WebSocket chat cleanly.",
    solution:
      "Established clear Git branching/review standards, built the Next.js + Tailwind storefront, and wired Gemini Vision API image analysis with Socket.io live chat.",
    deliverables: [
      "AI visual image search powered by Google Gemini Vision API",
      "Real-time buyer-to-support chat using Socket.io",
      "Responsive storefront & cart flows in Next.js",
      "Team Git workflow leadership & sprint delivery",
    ],
  },
];

export const CONTACT_DATA = {
  headline: "Ready to build something great?",
  subtitle:
    "Have a frontend role, healthcare product, or interactive web project in mind? Let’s talk.",
  email: "vinhthanhnguyen12122004@gmail.com",
  links: [
    { label: "GitHub ↗", href: "https://github.com/thzinhIT", external: true },
    {
      label: "LinkedIn ↗",
      href: "https://www.linkedin.com/in/thanh-vinh-dev/",
      external: true,
    },
    { label: "Save résumé ↗", href: "/cv-nguyen-thanh-vinh.pdf", external: true },
  ],
  footerText:
    "© 2026 Nguyen Thanh Vinh · Frontend Developer, Ho Chi Minh City, Vietnam",
};
