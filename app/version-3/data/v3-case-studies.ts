export type CaseStudySlug =
  | "youmed"
  | "doctor-workspace"
  | "y360"
  | "kcb-portal"
  | "ecommerce-ai";

export const ALL_CASE_SLUGS: readonly CaseStudySlug[] = [
  "youmed",
  "doctor-workspace",
  "y360",
  "kcb-portal",
  "ecommerce-ai",
];

export interface CaseMetric {
  label: string;
  value: string;
  isKey?: boolean;
}

export interface CaseInspectorItem {
  label: string;
  value: string;
}

export interface CaseSwatch {
  name: string;
  hex: string;
  role: string;
  light: boolean;
}

export interface CaseDiagramNode {
  label: string;
  sublabel: string;
}

export interface V3CaseStudyDetail {
  slug: CaseStudySlug;
  index: number;
  figLabel: string;
  shortTitle: string;
  title: string;
  category: string;
  accent: string;
  surfaceTint: string;
  liveUrl?: string;
  liveLabel?: string;
  lede: string;
  inspector: readonly CaseInspectorItem[];
  metrics: readonly CaseMetric[];
  metricsFootnote: string;
  metricsPosition: "top" | "bottom";
  goal: string;
  challenge: string;
  result: string;
  deliverables: readonly string[];
  stack: readonly string[];
  diagramNodes: readonly CaseDiagramNode[];
  swatches?: readonly CaseSwatch[];
}

export const V3_CASE_STUDIES: readonly V3CaseStudyDetail[] = [
  {
    slug: "youmed",
    index: 1,
    figLabel: "FIG. 01 — Healthcare · Patient Portal",
    shortTitle: "YouMed",
    title: "YouMed Healthcare Platform",
    category: "Healthcare · Patient Portal",
    accent: "#B4A1FB",
    surfaceTint: "rgba(180, 161, 251, 0.08)",
    liveUrl: "https://youmed.vn/",
    liveLabel: "youmed.vn ↗",
    lede: "Patient-facing healthcare platform streamlining appointment booking, verified doctor discovery, and everyday care workflows across mobile and desktop.",
    inspector: [
      { label: "Role", value: "Frontend Developer" },
      { label: "Industry", value: "Digital Healthcare" },
      { label: "Timeline", value: "2025 — 2026" },
      { label: "Architecture", value: "Next.js SSR/ISR + Socket.io + i18n" },
      { label: "Platform", value: "Responsive Web (VN & EN)" },
    ],
    metrics: [
      { label: "First Contentful Paint", value: "< 1.1s", isKey: true },
      { label: "Real-time Sync", value: "Socket.io" },
      { label: "Localized Routing", value: "i18n" },
      { label: "Core Flows", value: "5+" },
    ],
    metricsFootnote:
      "First Contentful Paint < 1.1s · Real-time booking slot sync via Socket.io across responsive patient workflows.",
    metricsPosition: "top",
    goal: "YouMed serves patients across Vietnam looking to discover verified doctors, compare clinic availability, and book appointments seamlessly without friction on mobile or desktop.",
    challenge:
      "Appointment slots change in real time as clinics confirm visits, while SEO-heavy doctor profile pages must still deliver fast initial loads and localized i18n routing with zero layout shifts.",
    result:
      "Delivered responsive Next.js interfaces backed by typed API contracts, live Socket.io slot synchronization, and structured multi-language routing that keeps Core Web Vitals crisp across browsers.",
    deliverables: [
      "Responsive doctor discovery & clinic booking flows",
      "Real-time appointment status updates via Socket.io",
      "Multi-language (i18n) routing & localized UI",
      "Cross-browser render & Core Web Vitals optimization",
      "Reusable TypeScript component primitives",
    ],
    stack: ["Next.js", "React", "TypeScript", "Socket.io", "i18n"],
    diagramNodes: [
      { label: "Patient Web", sublabel: "Next.js + i18n" },
      { label: "State & Cache", sublabel: "TanStack Query" },
      { label: "Live Sync", sublabel: "Socket.io Events" },
      { label: "Core APIs", sublabel: "Booking & Doctors" },
    ],
  },
  {
    slug: "doctor-workspace",
    index: 2,
    figLabel: "FIG. 02 — Clinical · SaaS Workspace",
    shortTitle: "Doctor Workspace",
    title: "Doctor Workspace",
    category: "Clinical · SaaS Workspace",
    accent: "#8CE9FF",
    surfaceTint: "rgba(140, 233, 255, 0.08)",
    liveUrl: "https://app.doctorworkspace.com/",
    liveLabel: "app.doctorworkspace.com ↗",
    lede: "Focused clinical workspace enabling physicians to triage live patient queues, inspect electronic medical records (EMR), and run consultation schedules with zero reload friction.",
    inspector: [
      { label: "Role", value: "Frontend Developer" },
      { label: "Industry", value: "Clinical Operations" },
      { label: "Timeline", value: "2025 — 2026" },
      { label: "Architecture", value: "Next.js + Tailwind CSS + Real-time Queue" },
      { label: "Primary Surface", value: "High-Density Clinical Console" },
    ],
    metrics: [
      { label: "Integrated Clinical Tools", value: "9" },
      { label: "Queue Switch Reload", value: "0ms", isKey: true },
      { label: "Smart Booking Flow", value: "3 Steps" },
      { label: "Enterprise Uptime SLA", value: "99.9%" },
    ],
    metricsFootnote:
      "Zero-reload queue transitions · High-density clinical table UI designed for rapid patient triage.",
    metricsPosition: "bottom",
    goal: "Equip physicians with a dedicated clinical console that brings incoming patient queues, structured EMR histories, and daily consultation schedules into one calm, legible workspace.",
    challenge:
      "Doctors switch rapidly between active queues and patient records under tight time pressure; any UI reload, state loss, or cluttered hierarchy immediately slows consultations.",
    result:
      "Built a high-contrast clinical workspace with Tailwind CSS, predictable keyboard-first navigation, and instant client state synchronization across queue and EMR views.",
    deliverables: [
      "Live patient queue management board",
      "Electronic Medical Record (EMR) viewing & entry views",
      "Real-time consultation schedule timeline",
      "Accessible, responsive clinical UI components",
    ],
    stack: ["Next.js", "React", "Tailwind CSS", "TypeScript"],
    diagramNodes: [
      { label: "Doctor Console", sublabel: "React + Tailwind" },
      { label: "Queue Engine", sublabel: "Live Patient Flow" },
      { label: "EMR Forms", sublabel: "Structured Records" },
      { label: "Schedule API", sublabel: "REST + WebSocket" },
    ],
    swatches: [
      { name: "Clinical White", hex: "#F6F4F1", role: "Primary Canvas", light: true },
      { name: "Night Void", hex: "#040306", role: "Primary Ink", light: false },
      { name: "Console Slate", hex: "#0E1525", role: "Dark Surface", light: false },
      { name: "Clean Blue", hex: "#2A4FFB", role: "Clinical Accent", light: false },
    ],
  },
  {
    slug: "y360",
    index: 3,
    figLabel: "FIG. 03 — Medical EdTech · Telehealth",
    shortTitle: "Y360",
    title: "Y360 Pharmacist Platform",
    category: "Medical EdTech · Telehealth",
    accent: "#C6B7FF",
    surfaceTint: "rgba(198, 183, 255, 0.08)",
    liveUrl: "https://y360.vn/",
    liveLabel: "y360.vn ↗",
    lede: "Unified continuing medical education and real-time telehealth consultation platform built for pharmacists to complete accredited courses and connect live with doctors.",
    inspector: [
      { label: "Role", value: "Frontend Developer" },
      { label: "Industry", value: "Medical EdTech & Telehealth" },
      { label: "Timeline", value: "2025 — 2026" },
      { label: "Architecture", value: "React SPA + Video/Voice + Analytics Charts" },
      { label: "Experience", value: "LMS + 2-Way Consult Room" },
    ],
    metrics: [
      { label: "Consult Channel", value: "2-WAY", isKey: true },
      { label: "Course Modules", value: "Interactive" },
      { label: "Progress Tracking", value: "Live Charts" },
      { label: "Frontend Core", value: "React + TS" },
    ],
    metricsFootnote:
      "Interactive course progress tracking · Real-time two-way doctor video and voice consultations.",
    metricsPosition: "top",
    goal: "Unite continuing medical education and direct doctor-to-pharmacist telehealth support inside one cohesive portal so pharmacists can upskill and resolve clinical questions in real time.",
    challenge:
      "Coordinating media-heavy LMS modules, interactive progress charts, and live two-way audio/video consultation states demanded tight state boundaries and resilient media controls.",
    result:
      "Engineered modular React and TypeScript views covering course progression, live analytics charts, and error-resilient real-time consultation rooms.",
    deliverables: [
      "Interactive medical course & certification interface",
      "Real-time video & voice consultation workflow",
      "Learning progress & performance data charts",
      "Type-safe state & error-resilient media controls",
    ],
    stack: ["React", "TypeScript", "Charts", "Real-time Audio/Video"],
    diagramNodes: [
      { label: "Pharmacist App", sublabel: "React + TypeScript" },
      { label: "LMS Module", sublabel: "Courses & Quizzes" },
      { label: "Consult Room", sublabel: "Video / Voice Call" },
      { label: "Progress Charts", sublabel: "Analytics UI" },
    ],
  },
  {
    slug: "kcb-portal",
    index: 4,
    figLabel: "FIG. 04 — GovTech · Healthcare Portal",
    shortTitle: "KCB Portal",
    title: "National Healthcare Facility Portal",
    category: "GovTech · Healthcare Portal",
    accent: "#A5F3FC",
    surfaceTint: "rgba(165, 243, 252, 0.08)",
    liveUrl: "https://thongtinkcb.gov.vn/",
    liveLabel: "thongtinkcb.gov.vn ↗",
    lede: "Official national healthcare portal operated by the Ministry of Health for looking up licensed medical facilities, specialties, and verified clinical data across Vietnam.",
    inspector: [
      { label: "Role", value: "Frontend Developer" },
      { label: "Operator", value: "Ministry of Health (MOH Vietnam)" },
      { label: "Industry", value: "Public Health / GovTech" },
      { label: "Architecture", value: "Angular + RxJS + PrimeNG Enterprise UI" },
      { label: "Scope", value: "63+ Provinces Nationwide" },
    ],
    metrics: [
      { label: "Coverage", value: "63+ Provinces", isKey: true },
      { label: "Search Engine", value: "RxJS Streams" },
      { label: "Data Layer", value: "PrimeNG" },
      { label: "Operator", value: "MOH Vietnam" },
    ],
    metricsFootnote:
      "Reactive RxJS search streams · Official nationwide medical facility registry across 63+ provinces.",
    metricsPosition: "top",
    goal: "Provide citizens and healthcare administrators across Vietnam with an authoritative, fast public portal to search and verify licensed medical facilities nationwide.",
    challenge:
      "Querying and filtering large nationwide healthcare datasets across 63+ provinces required strict data accuracy, predictable caching, and consistent enterprise UI patterns.",
    result:
      "Leveraged Angular, RxJS reactive streams, and PrimeNG data components to deliver debounced nationwide lookups, structured facility profiles, and government-grade accessibility.",
    deliverables: [
      "Nationwide licensed facility search & filtering",
      "RxJS-powered reactive data fetching & caching",
      "PrimeNG accessible data tables & detail views",
      "Consistent government-grade UI layout",
    ],
    stack: ["Angular", "RxJS", "PrimeNG", "TypeScript"],
    diagramNodes: [
      { label: "Public Portal", sublabel: "Angular + PrimeNG" },
      { label: "Reactive Layer", sublabel: "RxJS Streams" },
      { label: "Search & Filter", sublabel: "Facility Lookup" },
      { label: "MOH Registry", sublabel: "Licensed Data" },
    ],
  },
  {
    slug: "ecommerce-ai",
    index: 5,
    figLabel: "FIG. 05 — E-Commerce · Visual AI",
    shortTitle: "AI Visual Search",
    title: "Tech Accessories & Visual Search",
    category: "E-Commerce · Visual AI",
    accent: "#D8B4FE",
    surfaceTint: "rgba(216, 180, 254, 0.08)",
    lede: "Full-stack tech accessories storefront pairing multimodal Gemini Vision image-to-product discovery with real-time Socket.io buyer-to-support chat.",
    inspector: [
      { label: "Role", value: "Full-stack Team Leader" },
      { label: "Industry", value: "E-Commerce & Retail" },
      { label: "Timeline", value: "2024 — 2025" },
      { label: "Architecture", value: "Next.js + Node.js + Socket.io + Gemini Vision" },
      { label: "Leadership", value: "Git Workflows & Sprint Delivery" },
    ],
    metrics: [
      { label: "Visual Search", value: "Gemini Vision", isKey: true },
      { label: "Support Chat", value: "Socket.io" },
      { label: "Role", value: "Team Lead" },
      { label: "Stack", value: "Full-Stack" },
    ],
    metricsFootnote:
      "Image-to-product matching via Google Gemini Vision API paired with live bidirectional Socket.io customer chat.",
    metricsPosition: "top",
    goal: "Lead a full-stack team to deliver a modern tech accessories storefront where shoppers upload a photo of any gadget to discover matching accessories and chat live with support.",
    challenge:
      "Coordinating Git workflows and sprint milestones across the team while cleanly wiring multimodal Gemini Vision image recognition alongside low-latency WebSocket chat.",
    result:
      "Established disciplined Git branching and review workflows, shipped the Next.js and Tailwind storefront, and integrated Gemini Vision API matching with a Node.js + Socket.io chat server.",
    deliverables: [
      "AI visual image search powered by Google Gemini Vision API",
      "Real-time buyer-to-support chat using Socket.io",
      "Responsive storefront & cart flows in Next.js",
      "Team Git workflow leadership & sprint delivery",
    ],
    stack: [
      "Next.js",
      "React",
      "Node.js",
      "Tailwind CSS",
      "Socket.io",
      "Gemini Vision API",
    ],
    diagramNodes: [
      { label: "Storefront", sublabel: "Next.js + Tailwind" },
      { label: "Visual Search", sublabel: "Gemini Vision API" },
      { label: "Live Chat", sublabel: "Socket.io Server" },
      { label: "Commerce API", sublabel: "Node.js Backend" },
    ],
    swatches: [
      { name: "Void", hex: "#040306", role: "Deep Canvas", light: false },
      { name: "Midnight", hex: "#140C23", role: "Surface Panel", light: false },
      { name: "Lavender", hex: "#B4A1FB", role: "AI Accent", light: true },
      { name: "Canvas", hex: "#EDECF1", role: "Primary Ink", light: true },
    ],
  },
];

const CASE_STUDY_BY_SLUG: Record<CaseStudySlug, V3CaseStudyDetail> = {
  youmed: V3_CASE_STUDIES[0],
  "doctor-workspace": V3_CASE_STUDIES[1],
  y360: V3_CASE_STUDIES[2],
  "kcb-portal": V3_CASE_STUDIES[3],
  "ecommerce-ai": V3_CASE_STUDIES[4],
};

/**
 * Type guard verifying whether an arbitrary string matches a known Version 3 case study slug.
 */
export function isCaseStudySlug(value: string): value is CaseStudySlug {
  return (ALL_CASE_SLUGS as readonly string[]).includes(value);
}

/**
 * Resolves a case study by slug, returning `null` safely for empty or unknown inputs.
 */
export function getCaseStudyDetail(
  slug: string | null | undefined,
): V3CaseStudyDetail | null {
  if (!slug || !isCaseStudySlug(slug)) {
    return null;
  }
  return CASE_STUDY_BY_SLUG[slug];
}

function getAdjacentCaseStudy(
  slug: CaseStudySlug,
  offset: 1 | -1,
): V3CaseStudyDetail {
  const currentIndex = ALL_CASE_SLUGS.indexOf(slug);
  const nextIndex =
    (currentIndex + offset + V3_CASE_STUDIES.length) % V3_CASE_STUDIES.length;
  return V3_CASE_STUDIES[nextIndex];
}

/**
 * Returns the next case study in order, wrapping from the final project back to the first.
 */
export function getNextCaseStudy(slug: CaseStudySlug): V3CaseStudyDetail {
  return getAdjacentCaseStudy(slug, 1);
}

/**
 * Returns the previous case study in order, wrapping from the first project to the final one.
 */
export function getPrevCaseStudy(slug: CaseStudySlug): V3CaseStudyDetail {
  return getAdjacentCaseStudy(slug, -1);
}

/**
 * Extracts and validates the `case` query parameter from a URL search string.
 */
export function parseCaseSlugFromSearch(search: string): CaseStudySlug | null {
  if (!search) {
    return null;
  }

  try {
    const normalized = search.startsWith("?") ? search.slice(1) : search;
    const params = new URLSearchParams(normalized);
    const rawCase = params.get("case");
    if (!rawCase) {
      return null;
    }
    return isCaseStudySlug(rawCase) ? rawCase : null;
  } catch {
    return null;
  }
}
