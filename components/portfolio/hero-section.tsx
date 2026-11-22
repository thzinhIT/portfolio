import Image from "next/image";
import {
  SiNextdotjs,
  SiReact,
  SiTailwindcss,
  SiTypescript,
} from "@icons-pack/react-simple-icons";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "./icons";

const technologies = [
  { name: "React", icon: SiReact, color: "#61DAFB" },
  { name: "Next.js", icon: SiNextdotjs, color: "#111827" },
  { name: "TypeScript", icon: SiTypescript, color: "#3178C6" },
  { name: "Tailwind CSS", icon: SiTailwindcss, color: "#06B6D4" },
];

export function HeroSection() {
  return (
    <section
      className="relative grid min-h-[500px] items-center overflow-hidden py-8 md:grid-cols-[1.05fr_.95fr] md:py-0"
      id="top"
    >
      <div className="relative z-10 py-5 md:py-11">
        <span className="mb-5 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200">
          <i className="size-2 rounded-full bg-emerald-500" />
          Available for opportunities
        </span>
        <h1 className="mb-4 text-[clamp(2.7rem,6vw,4.5rem)] leading-[1.04] font-extrabold tracking-[-.055em]">
          Hi, I’m Vinh.
          <br />
          <span className="text-blue-600 dark:text-blue-400">
            Frontend
          </span>{" "}
          Developer
        </h1>
        <p className="mb-4 max-w-[475px] text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
          I build modern, responsive and user-friendly web applications with
          React, Next.js and TypeScript.
        </p>
        <div className="mb-6 flex flex-wrap gap-2">
          {technologies.map(({ name, icon: TechIcon, color }) => (
            <span
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-50 px-3 py-2 text-xs font-semibold dark:bg-slate-800"
              key={name}
            >
              <TechIcon className="size-4" color={color} title={name} />
              {name}
            </span>
          ))}
        </div>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="#projects">
            View My Projects <Icon name="arrow" />
          </ButtonLink>
          <ButtonLink variant="outline" href="#contact">
            <Icon name="mail" />
            Contact Me
          </ButtonLink>
        </div>
      </div>
      <div className="relative flex min-h-[360px] items-end justify-center overflow-hidden md:min-h-[500px]">
        <div className="absolute bottom-0 left-[3%] h-[74%] w-[88%] rounded-t-[48%] bg-gradient-to-br from-indigo-100 via-blue-50 to-slate-50 dark:from-slate-800 dark:via-slate-900 dark:to-slate-950" />
        <div className="absolute right-[-20%] bottom-[25%] h-[44%] w-[54%] rounded-l-[55%] bg-white dark:bg-[#11131b]" />
        <div className="absolute right-[-15%] bottom-[-26%] h-[42%] w-[75%] rounded-tl-[70%] bg-white dark:bg-[#11131b]" />
        <div className="relative z-[1] h-[350px] w-[min(92%,440px)] translate-x-[-24%] translate-y-5 sm:h-[400px] sm:w-[400px] md:h-[500px] md:w-[400px] md:translate-x-[-34%] md:translate-y-7">
          <Image
            src="/Firefly_RemoveBackground.png"
            alt="Vinh, Frontend Developer"
            fill
            sizes="(max-width: 768px) 92vw, 400px"
            className="object-contain object-bottom drop-shadow-sm"
          />
        </div>
        <p className="absolute top-[34%] right-0 z-[2] w-[min(34%,180px)] rotate-[-8deg] font-serif text-sm italic leading-relaxed text-slate-700 dark:text-slate-200 sm:text-lg">
          Let’s build
          <br />
          something great
          <br />
          together! <span className="text-3xl text-blue-500">⌁</span>
        </p>
        <i className="absolute top-[29%] right-0 z-[2] text-2xl not-italic text-blue-500">
          ✳
        </i>
        <i className="absolute top-[38%] left-[8%] z-[2] text-lg not-italic text-blue-400">
          ✳
        </i>
      </div>
    </section>
  );
}
