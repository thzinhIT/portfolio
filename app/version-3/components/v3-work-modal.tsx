"use client";

import { useEffect } from "react";
import { CASE_STUDIES, CaseStudy } from "@/app/version-2/data/v2-portfolio";
import { FlipText } from "./flip-text";

interface V3WorkModalProps {
  study: CaseStudy | null;
  onClose: () => void;
  onSelectSlug: (slug: string) => void;
}

export function V3WorkModal({
  study,
  onClose,
  onSelectSlug,
}: V3WorkModalProps) {
  useEffect(() => {
    if (!study) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [study, onClose]);

  if (!study) return null;

  const currentIdx = CASE_STUDIES.findIndex((c) => c.slug === study.slug);
  const nextStudy = CASE_STUDIES[(currentIdx + 1) % CASE_STUDIES.length];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={study.title}
      className="fixed inset-0 z-50 overflow-y-auto bg-[#0b0a0e]/96 text-[#f5f4f8] backdrop-blur-xl"
    >
      <div className="mx-auto max-w-4xl px-5 py-8 sm:px-8 sm:py-12">
        <div className="flex items-center justify-between border-b border-white/10 pb-5">
          <span className="v3-mono text-xs uppercase tracking-widest text-[#d4ff47]">
            Case Study · {String(study.index).padStart(2, "0")} /{" "}
            {String(CASE_STUDIES.length).padStart(2, "0")}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="v3-flip-trigger v3-mono rounded-full border border-white/15 px-4 py-1.5 text-xs text-white transition hover:border-[#d4ff47]"
          >
            <FlipText text="CLOSE ✕" />
          </button>
        </div>

        <div className="mt-8">
          <div className="v3-mono text-xs uppercase tracking-widest text-zinc-400">
            {study.category}
          </div>
          <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-5xl">
            {study.title}
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-zinc-300">
            {study.summary}
          </p>
        </div>

        <div className="mt-8 grid gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:grid-cols-3">
          <div>
            <div className="v3-mono text-[10px] uppercase tracking-wider text-zinc-400">
              Industry
            </div>
            <div className="mt-1 text-sm font-medium">{study.industry}</div>
          </div>
          <div>
            <div className="v3-mono text-[10px] uppercase tracking-wider text-zinc-400">
              Role
            </div>
            <div className="mt-1 text-sm font-medium">{study.role}</div>
          </div>
          <div>
            <div className="v3-mono text-[10px] uppercase tracking-wider text-zinc-400">
              Architecture
            </div>
            <div className="mt-1 text-sm font-medium">{study.architecture}</div>
          </div>
        </div>

        <div className="mt-8 grid gap-8 md:grid-cols-3">
          <div>
            <h3 className="v3-mono text-xs uppercase tracking-wider text-[#d4ff47]">
              Overview
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-300">
              {study.overview}
            </p>
          </div>
          <div>
            <h3 className="v3-mono text-xs uppercase tracking-wider text-[#d4ff47]">
              Challenge
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-300">
              {study.challenge}
            </p>
          </div>
          <div>
            <h3 className="v3-mono text-xs uppercase tracking-wider text-[#d4ff47]">
              Solution
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-300">
              {study.solution}
            </p>
          </div>
        </div>

        <div className="mt-8 border-t border-white/10 pt-7">
          <h3 className="v3-mono text-xs uppercase tracking-wider text-zinc-400">
            Key Deliverables
          </h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {study.deliverables.map((item, idx) => (
              <div
                key={item}
                className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-3.5"
              >
                <span className="v3-mono text-xs text-[#d4ff47]">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span className="text-sm text-zinc-200">{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
          <div className="flex flex-wrap gap-2">
            {study.stack.map((tech) => (
              <span
                key={tech}
                className="v3-mono rounded-full border border-white/15 px-3 py-1 text-xs text-zinc-300"
              >
                {tech}
              </span>
            ))}
          </div>
          {study.liveUrl && (
            <a
              href={study.liveUrl}
              target="_blank"
              rel="noreferrer"
              className="v3-flip-trigger rounded-full bg-[#d4ff47] px-5 py-2.5 text-xs font-semibold text-[#0b0a0e]"
            >
              <FlipText text="Visit Live Project ↗" backClassName="text-[#0b0a0e]" />
            </a>
          )}
        </div>

        <div className="mt-10 flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <div>
            <div className="v3-mono text-[10px] uppercase tracking-wider text-zinc-400">
              Next Project
            </div>
            <div className="mt-1 text-lg font-semibold">{nextStudy.title}</div>
          </div>
          <button
            type="button"
            onClick={() => onSelectSlug(nextStudy.slug)}
            className="v3-flip-trigger v3-mono rounded-full border border-white/20 px-4 py-2 text-xs text-white hover:border-[#d4ff47]"
          >
            <FlipText text="Open Next →" />
          </button>
        </div>
      </div>
    </div>
  );
}
