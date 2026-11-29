export const navigationLinks = [
  "About",
  "Experience",
  "Projects",
  "Skills",
  "Education",
  "Contact",
];

export const projects = [
  {
    title: "YouMed",
    type: "Healthcare",
    description:
      "A patient-facing healthcare platform streamlining medical appointment booking, doctor discovery, and everyday care workflows across devices.",
    tags: ["Next.js", "React", "TypeScript"],
    image: "/logo-ym.svg",
    url: "https://youmed.vn/",
  },
  {
    title: "Doctor Workspace",
    type: "Clinical ",
    description:
      "A dedicated clinical workspace enabling doctors to manage patient queues, electronic medical records (EMR), and real-time consultation schedules.",
    tags: ["Next.js", "Tailwind CSS", "React"],
    image: "/logo-DW.svg",
    url: "https://app.doctorworkspace.com/",
  },
  {
    title: "Y360",
    type: "Medical EdTech ",
    description:
      "A dedicated platform for pharmacists to complete specialized medical courses and conduct real-time video/voice consultations with doctors.",
    tags: ["React", "TypeScript", "Charts"],
    image: "/logo-Y360.png",
    url: "https://y360.vn/hoc/login",
  },
  {
    title: "Cổng thông tin khám bệnh, chữa bệnh",
    type: "Healthcare Portal",
    description:
      "An official national healthcare portal operated by the Ministry of Health for looking up licensed medical facilities, clinical data, and digital health updates across Vietnam.",
    tags: ["Angular", "RxJS", "PrimeNg"],
    image: "/logo-kcb-1.png",
    url: "https://thongtinkcb.gov.vn/",
  },
];

export const experience = [
  {
    company: "YouMed · Ho Chi Minh City",
    period: "2025 — 2026",
    description:
      "Frontend Developer building responsive healthcare interfaces, integrating RESTful APIs, real-time Socket.io updates, and multi-language (i18n) routing while optimizing cross-browser render performance.",
    technologies: ["React.js", "Next.js", "TypeScript", "Socket.io", "i18n"],
  },
  {
    company: "Tech Accessories E-Commerce System · Ho Chi Minh City",
    period: "2024 — 2025",
    description:
      "Full-stack Team Leader managing Git workflows and project timelines while building responsive UI, real-time chat with Socket.io, and AI-powered visual image search via Google Gemini Vision API.",
    technologies: [
      "React.js",
      "Next.js",
      "Node.js",
      "Tailwind CSS",
      "Socket.io",
      "Gemini Vision API",
    ],
  },
];

export const skills = [
  "React",
  "Next.js",
  "Angular",
  "TypeScript",
  "JavaScript",
  "Tailwind CSS",
  "TanStack Query",
  "Zustand",
  "Git",
];

export const skillIconColors: Record<string, string> = {
  React: "#61DAFB",
  "Next.js": "#111827",
  Angular: "#DD0031",
  JavaScript: "#F7DF1E",
  TypeScript: "#3178C6",
  HTML: "#E34F26",
  CSS: "#1572B6",
  "Tailwind CSS": "#06B6D4",
  "CSS Modules": "#264DE4",
  Zustand: "#443E38",
  "TanStack Query": "#FF4154",
  Git: "#F05032",
  GitHub: "#181717",
  Figma: "#F24E1E",
};
