import { Icon } from "./icons";
import { LuCode, LuUsers } from "react-icons/lu";
import { IoRocketOutline } from "react-icons/io5";

const statistics = [
  "Years Experience",
  "Projects Completed",
  "Client Satisfaction",
];
const statisticIcons = [LuCode, IoRocketOutline, LuUsers];
const statisticTexts = ["1+", "5+", "100%"];

export function AboutSection() {
  return (
    <section
      className="grid gap-6 border-t border-slate-200 py-11 dark:border-slate-800 md:grid-cols-[.9fr_1.1fr] md:items-center md:gap-[8%]"
      id="about"
    >
      <div>
        <span className="mb-3 block h-0.5 w-8 bg-blue-600" />
        <h2 className="mb-3 text-3xl font-bold tracking-tight">About Me</h2>
        <p className="mb-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          I’m a Frontend Developer based in Ho Chi Minh City specializing in
          React, Next.js, and TypeScript. With hands-on experience building
          healthcare platforms at YouMed, I care deeply about clean code,
          reusable components, and intuitive UI/UX details.
        </p>
        <p className="mb-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          Currently finishing my Software Engineering degree at UTH, I focus on
          optimizing web performance and crafting fast, scalable interfaces that
          solve real user problems.
        </p>
        <a
          className="inline-flex items-center gap-2 text-sm font-bold text-blue-600"
          href="#contact"
        >
          Let’s connect <Icon name="arrow" />
        </a>
      </div>
      <div className="grid grid-cols-3 rounded-2xl bg-gradient-to-br from-slate-50 to-indigo-50 p-5 dark:from-slate-900 dark:to-slate-800 sm:p-7">
        {statistics.map((label, index) => {
          const StatisticIcon = statisticIcons[index];
          return (
            <div
              className={`flex flex-col items-center gap-1 text-center ${index < 2 ? "border-r border-slate-200 dark:border-slate-700" : ""}`}
              key={label}
            >
              <span className="mb-1 grid size-10 place-items-center rounded-xl bg-white text-blue-600 dark:bg-slate-800">
                <StatisticIcon className="h-8 w-8" aria-hidden="true" />
              </span>
              <strong className="text-xl">{statisticTexts[index]}</strong>
              <small className="text-[10px] text-slate-500 sm:text-xs">
                {label}
              </small>
            </div>
          );
        })}
      </div>
    </section>
  );
}
