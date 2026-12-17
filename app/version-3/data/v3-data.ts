export interface V3Chapter {
  id: string;
  num: string;
  name: string;
}

export const V3_CHAPTERS: V3Chapter[] = [
  { id: "hero", num: "01", name: "HERO" },
  { id: "identity", num: "02", name: "IDENTITY" },
  { id: "discipline", num: "03", name: "DISCIPLINE" },
  { id: "work", num: "04", name: "WORK" },
  { id: "manifesto", num: "05", name: "MANIFESTO" },
  { id: "services", num: "06", name: "SERVICES" },
  { id: "about", num: "07", name: "ABOUT" },
  { id: "contact", num: "08", name: "CONTACT" },
];

export const MANIFESTO_TOOLS = [
  "NEXT.JS",
  "GEMINI",
  "THREE.JS",
  "REACT 19",
  "GSAP",
  "TAILWIND",
  "TYPESCRIPT",
  "LENIS",
  "ANGULAR",
  "SOCKET.IO",
  "FIGMA",
  "VERCEL",
];

export interface ManifestoBeat {
  lines: string[];
  highlightLine?: number;
  caption?: string;
}

export const MANIFESTO_BEATS: ManifestoBeat[] = [
  {
    lines: ["THE TOOLS CHANGE", "EVERY WEEK."],
  },
  {
    lines: ["CRAFT", "DOESN’T."],
    highlightLine: 1,
  },
  {
    lines: ["FRONTEND DEV, RENAMED:", "AI WEB ENGINEER."],
    highlightLine: 1,
  },
  {
    lines: ["ANYONE CAN PROMPT.", "FEW CAN ARCHITECT."],
    highlightLine: 1,
  },
  {
    lines: ["AI MAKES IT FAST.", "I MAKE IT SHIP."],
    highlightLine: 1,
  },
];

export interface V3ServiceItem {
  num: string;
  id: string;
  title: string;
  subtitle: string;
  tags: string[];
  metric: string;
  accentLabel: string;
  caseSlug: string;
  cursorLabel: string;
}

export const V3_SERVICES: V3ServiceItem[] = [
  {
    num: "01",
    id: "frontend",
    title: "Frontend Architecture",
    subtitle:
      "Type-safe React & Next.js design systems, SSR/ISR performance tuning, and resilient component primitives.",
    tags: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
    metric: "< 1.1s FCP",
    accentLabel: "SYSTEMS & CORE WEB VITALS",
    caseSlug: "youmed",
    cursorLabel: "See YouMed",
  },
  {
    num: "02",
    id: "clinical",
    title: "Healthcare & Enterprise UI",
    subtitle:
      "Multi-role clinical consoles, patient booking portals, EMR workflows, and Angular/RxJS data grids.",
    tags: ["Angular", "RxJS", "PrimeNG", "TanStack Query"],
    metric: "ZERO RELOAD FLOWS",
    accentLabel: "YOUMED · MOH PORTAL",
    caseSlug: "doctor-workspace",
    cursorLabel: "See Workspace",
  },
  {
    num: "03",
    id: "realtime",
    title: "Real-Time & AI Experiences",
    subtitle:
      "Socket.io live queues & chat, WebRTC consultation rooms, and Gemini Vision multimodal product search.",
    tags: ["Socket.io", "Gemini Vision", "WebRTC", "i18n"],
    metric: "LIVE BIDIRECTIONAL",
    accentLabel: "REAL-TIME + AI VISION",
    caseSlug: "y360",
    cursorLabel: "See Y360",
  },
  {
    num: "04",
    id: "motion",
    title: "Interactive Web & Motion",
    subtitle:
      "Scroll-driven storytelling, GSAP choreography, Three.js WebGL stages, and tactile micro-interactions.",
    tags: ["GSAP", "Lenis", "Three.js", "WebGL Shaders"],
    metric: "60 FPS MOTION",
    accentLabel: "CREATIVE ENGINEERING",
    caseSlug: "ecommerce-ai",
    cursorLabel: "See AI Vision",
  },
];

export const WORK_METRICS: Record<
  string,
  { badge: string; statValue: string; statLabel: string; tint: string }
> = {
  youmed: {
    badge: "FIG. 01 — HEALTHCARE",
    statValue: "< 1.1s",
    statLabel: "First Contentful Paint",
    tint: "#B4A1FB",
  },
  "doctor-workspace": {
    badge: "FIG. 02 — CLINICAL SAAS",
    statValue: "0ms",
    statLabel: "Queue Switch Reload",
    tint: "#8CE9FF",
  },
  y360: {
    badge: "FIG. 03 — TELEHEALTH",
    statValue: "2-WAY",
    statLabel: "Live Audio / Video",
    tint: "#C6B7FF",
  },
  "kcb-portal": {
    badge: "FIG. 04 — GOVTECH",
    statValue: "63+",
    statLabel: "Provinces Indexed",
    tint: "#A5F3FC",
  },
  "ecommerce-ai": {
    badge: "FIG. 05 — VISUAL AI",
    statValue: "AI",
    statLabel: "Gemini Vision Match",
    tint: "#D8B4FE",
  },
};
