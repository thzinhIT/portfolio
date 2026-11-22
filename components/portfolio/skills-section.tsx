import { SiAngular, SiGit, SiJavascript, SiNextdotjs, SiReact, SiReactquery, SiTailwindcss, SiTypescript } from "@icons-pack/react-simple-icons";
import { skills, skillIconColors } from "@/data/portfolio";

const skillIcons = {
  React: SiReact,
  "Next.js": SiNextdotjs,
  Angular: SiAngular,
  TypeScript: SiTypescript,
  JavaScript: SiJavascript,
  "Tailwind CSS": SiTailwindcss,
  "TanStack Query": SiReactquery,
  Zustand: SiReact,
  Git: SiGit,
};

export function SkillsSection() {
  return <section className="border-t border-slate-200 py-8 dark:border-slate-800" id="skills"><div className="mb-3"><span className="mb-2 block h-0.5 w-8 bg-blue-600"/><h2 className="text-2xl font-bold tracking-tight">Technical Skills</h2></div><div className="grid grid-cols-3 gap-y-5 sm:grid-cols-5 md:grid-cols-9">{skills.map(skill => { const SkillIcon = skillIcons[skill as keyof typeof skillIcons]; return <div className="flex flex-col items-center justify-center gap-1.5 text-center" key={skill}><SkillIcon className="size-6 sm:size-7" color={skillIconColors[skill]} title={skill}/><span className="text-[10px] font-semibold leading-tight text-slate-700 dark:text-slate-300">{skill}</span></div>; })}</div></section>;
}
