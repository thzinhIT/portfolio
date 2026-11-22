import { projects } from "@/data/portfolio";
import Image from "next/image";
import { Icon } from "./icons";

function ProjectPreview({
  project,
  index,
}: {
  project: (typeof projects)[number];
  index: number;
}) {
  const previewTone = "bg-gradient-to-br from-emerald-50 to-slate-50";
  const sidebarTitle = ["care+", "wellness", "overview"][index];

  return (
    <div
      className={`relative grid h-[184px] place-items-center overflow-hidden p-3 ${previewTone}`}
    >
      <Image
        src={project.image}
        alt={`${project.title} logo`}
        width={360}
        height={180}
        className="h-full w-full object-contain"
      />
      <span className="absolute right-5 bottom-4 rounded-full bg-white px-3 py-1 text-[10px] font-bold text-blue-600 shadow dark:bg-slate-900">
        {project.type}
      </span>
    </div>
  );
}

function ProjectCard({
  project,
  index,
}: {
  project: (typeof projects)[number];
  index: number;
}) {
  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-1 hover:shadow-xl dark:border-slate-800 dark:bg-slate-950">
      <ProjectPreview project={project} index={index} />
      <div className="p-4">
        <h3 className="text-sm font-bold">{project.title}</h3>
        <p className="my-2 min-h-9 text-xs leading-relaxed text-slate-500">
          {project.description}
        </p>
        <div className="mb-3 flex flex-wrap gap-1.5">
          {project.tags.map((tag) => (
            <span
              className="rounded-full bg-indigo-50 px-2 py-0.5 text-[9px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300"
              key={tag}
            >
              {tag}
            </span>
          ))}
        </div>
        <div className="flex gap-4 border-t border-slate-100 pt-2 text-[11px] font-bold dark:border-slate-800">
          <a
            className="text-blue-600"
            href={`${project.url}`}
            target="_blank"
            rel="noreferrer"
          >
            Live Demo <Icon name="arrow" className="inline size-3" />
          </a>
        </div>
      </div>
    </article>
  );
}

export function ProjectsSection() {
  return (
    <section
      className="border-t border-slate-200 py-11 dark:border-slate-800"
      id="projects"
    >
      <div className="mb-7 flex items-end justify-between">
        <div>
          <span className="mb-3 block h-0.5 w-8 bg-blue-600" />
          <h2 className="mb-2 text-3xl font-bold tracking-tight">
            Featured Projects
          </h2>
          <p className="text-sm text-slate-500">Selected work and concepts.</p>
        </div>
        <a
          className="mb-1 inline-flex items-center gap-1 text-xs font-bold text-blue-600"
          href="mailto:your.email@example.com?subject=Portfolio%20projects"
        >
          More projects <Icon name="arrow" />
        </a>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((project, index) => (
          <ProjectCard project={project} index={index} key={project.title} />
        ))}
      </div>
    </section>
  );
}
