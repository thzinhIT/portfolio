"use client";

import { useRef } from "react";
import { projects } from "@/data/portfolio";
import Image from "next/image";
import { Icon } from "./icons";

function ProjectCard({ project }: { project: (typeof projects)[number] }) {
  return (
    <article className="h-full overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-1 hover:shadow-xl dark:border-slate-800 dark:bg-slate-950">
      <div className="relative grid h-[184px] place-items-center overflow-hidden bg-gradient-to-br from-emerald-50 to-slate-50 p-3">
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
        {project.url && (
          <div className="flex gap-4 border-t border-slate-100 pt-2 text-[11px] font-bold dark:border-slate-800">
            <a
              className="text-blue-600"
              href={project.url}
              target="_blank"
              rel="noreferrer"
            >
              Live Demo <Icon name="arrow" className="inline size-3" />
            </a>
          </div>
        )}
      </div>
    </article>
  );
}

export function ProjectsSection() {
  const carouselRef = useRef<HTMLDivElement>(null);

  function scrollProjects(direction: -1 | 1) {
    const carousel = carouselRef.current;
    if (!carousel) return;

    carousel.scrollBy({
      left: direction * carousel.clientWidth * 0.85,
      behavior: "smooth",
    });
  }

  return (
    <section
      className="border-t border-slate-200 py-11 dark:border-slate-800"
      id="projects"
    >
      <div className="mb-7 flex items-end justify-between gap-4">
        <div>
          <span className="mb-3 block h-0.5 w-8 bg-blue-600" />
          <h2 className="mb-2 text-3xl font-bold tracking-tight">
            Featured Projects
          </h2>
          <p className="text-sm text-slate-500">Selected work and concepts.</p>
        </div>
        <div className="flex shrink-0 gap-2" aria-label="Project carousel controls">
          <button
            type="button"
            onClick={() => scrollProjects(-1)}
            aria-label="Previous projects"
            className="grid size-9 cursor-pointer place-items-center rounded-full border border-slate-200 text-slate-600 transition hover:border-blue-600 hover:text-blue-600 dark:border-slate-700 dark:text-slate-300"
          >
            <Icon name="arrow" className="size-4 rotate-180" />
          </button>
          <button
            type="button"
            onClick={() => scrollProjects(1)}
            aria-label="Next projects"
            className="grid size-9 cursor-pointer place-items-center rounded-full border border-slate-200 text-slate-600 transition hover:border-blue-600 hover:text-blue-600 dark:border-slate-700 dark:text-slate-300"
          >
            <Icon name="arrow" className="size-4" />
          </button>
        </div>
      </div>
      <div
        ref={carouselRef}
        className="-mx-1 flex snap-x snap-mandatory gap-4 overflow-x-auto px-1 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        aria-label="Featured projects"
        tabIndex={0}
      >
        {projects.map((project) => (
          <div
            className="w-[calc(100%-1rem)] shrink-0 snap-start sm:w-[calc(50%-0.5rem)] lg:w-[calc(33.333%-0.667rem)]"
            key={project.title}
          >
            <ProjectCard project={project} />
          </div>
        ))}
      </div>
    </section>
  );
}
