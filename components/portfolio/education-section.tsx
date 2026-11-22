import { LuGraduationCap } from "react-icons/lu";

export function EducationSection() {
  return (
    <section
      className="border-t border-slate-200 py-10 dark:border-slate-800"
      id="education"
    >
      <div className="mb-6">
        <span className="mb-3 block h-0.5 w-8 bg-blue-600" />
        <h2 className="mb-2 text-3xl font-bold tracking-tight">Education</h2>
        <p className="text-sm text-slate-500">The learning behind the work.</p>
      </div>
      <article className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
        <span className="grid size-11 place-items-center rounded-xl bg-white text-xl text-blue-600 dark:bg-slate-800">
          <LuGraduationCap className="mr-0.5" />
        </span>
        <div className="flex-1">
          <h3 className="text-sm font-bold">
            University of Transport Ho Chi Minh City (UTH)
          </h3>
          <p className="my-0.5 text-xs text-slate-500">
            Information Technology · Software Engineering · GPA: 3.52 / 4.0
          </p>
          <span className="text-[11px] text-slate-500">
            Academic Merit Scholarship (2 Semesters) · Relevant Coursework: Data
            Structures &amp; Algorithms, OOP, Web Development, DBMS (SQL/MySQL).
          </span>
        </div>
        <time className="text-xs text-slate-500">2022 — 2026</time>
      </article>
    </section>
  );
}
