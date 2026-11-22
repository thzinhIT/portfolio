import { experience } from "@/data/portfolio";
import Image from "next/image";
import { SiNextdotjs, SiReact, SiTypescript } from "@icons-pack/react-simple-icons";

function DeskIllustration() {
  return (
    <div className="relative mx-auto flex min-h-[250px] w-full max-w-[440px] items-center justify-center overflow-hidden sm:min-h-[280px]">
      <div className="absolute bottom-8 left-1/2 h-36 w-[88%] -translate-x-1/2 rounded-full bg-blue-50/90 dark:bg-slate-900" />
      <div
        className="absolute left-[12%] top-[23%] grid grid-cols-3 gap-2 opacity-70"
        aria-hidden="true"
      >
        {Array.from({ length: 9 }, (_, i) => (
          <span className="size-1 rounded-full bg-blue-300" key={i} />
        ))}
      </div>

      {/* User supplied transparent laptop and plant illustration */}
      <div className="absolute bottom-7 left-[4%] z-10 w-[78%] sm:bottom-8 sm:left-[6%] sm:w-[76%]">
        <Image
          src="/experience-laptop.png"
          alt="Laptop displaying code beside a small potted plant"
          width={633}
          height={400}
          className="h-auto w-full drop-shadow-[0_12px_14px_rgba(37,99,235,0.12)]"
          priority={false}
        />
      </div>

      {/* Floating technology tags */}
      <div className="absolute right-0 top-[12%] z-20 grid gap-2 sm:right-[1%]">
        <span className="flex items-center gap-2 rounded-xl border border-blue-50 bg-white/95 px-3 py-2 text-xs font-bold text-slate-700 shadow-lg shadow-blue-100/60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
          <SiReact className="size-5" color="#61DAFB" title="React" />React
        </span>
        <span className="flex items-center gap-2 rounded-xl border border-blue-50 bg-white/95 px-3 py-2 text-xs font-bold text-slate-700 shadow-lg shadow-blue-100/60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
          <SiNextdotjs className="size-5" color="#111827" title="Next.js" />
          Next.js
        </span>
        <span className="flex items-center gap-2 rounded-xl border border-blue-50 bg-white/95 px-3 py-2 text-xs font-bold text-slate-700 shadow-lg shadow-blue-100/60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
          <SiTypescript className="size-5" color="#3178C6" title="TypeScript" />
          TypeScript
        </span>
      </div>
    </div>
  );
}

export function ExperienceSection() {
  return (
    <section
      className="border-t border-slate-200 py-11 dark:border-slate-800"
      id="experience"
    >
      <div className="mb-7">
        <span className="mb-3 block h-0.5 w-8 bg-blue-600" />
        <h2 className="mb-2 text-3xl font-bold tracking-tight">Experience</h2>
        <p className="text-sm text-slate-500">
          A few roles and projects that shaped my path.
        </p>
      </div>
      <div className="grid items-center gap-7 md:grid-cols-[1.08fr_.92fr]">
        <div className="ml-2 border-l-2 border-indigo-100 pl-5 dark:border-slate-700">
          {experience.map((job, index) => (
            <article
              className={`relative pb-6 ${index ? "pb-0" : ""}`}
              key={job.period}
            >
              <span className="absolute top-1.5 -left-[27px] size-3 rounded-full border-[3px] border-blue-500 bg-white ring-4 ring-indigo-50 dark:bg-slate-950 dark:ring-slate-800" />
              <div className="flex flex-wrap items-baseline gap-2">
                <h3 className="text-base font-bold">Frontend Developer</h3>
                <span className="text-xs text-slate-500">{job.company}</span>
              </div>
              <time className="text-xs text-slate-500">{job.period}</time>
              <p className="my-2 text-sm text-slate-600 dark:text-slate-300">
                {job.description}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {job.technologies.map((technology) => (
                  <span
                    className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                    key={technology}
                  >
                    {technology}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
        <DeskIllustration />
      </div>
    </section>
  );
}
