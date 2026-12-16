"use client";

import { useEffect } from "react";
import { CASE_STUDIES, CaseStudy } from "../data/v2-portfolio";

interface CaseStudyModalProps {
  study: CaseStudy | null;
  onClose: () => void;
  onSelectSlug: (slug: string) => void;
}

export function CaseStudyModal({
  study,
  onClose,
  onSelectSlug,
}: CaseStudyModalProps) {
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
  const prevStudy =
    CASE_STUDIES[(currentIdx - 1 + CASE_STUDIES.length) % CASE_STUDIES.length];
  const nextStudy = CASE_STUDIES[(currentIdx + 1) % CASE_STUDIES.length];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={study.title}
      className="fixed inset-0 z-50 overflow-y-auto bg-[#111114]/98 text-white backdrop-blur-xl"
    >
      <div className="mx-auto max-w-4xl px-5 py-7 sm:px-8 sm:py-10">
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div className="flex items-center gap-3">
            <span className="v2-mono text-xs text-[#e8b482]">
              {String(study.index).padStart(2, "0")} /{" "}
              {String(CASE_STUDIES.length).padStart(2, "0")}
            </span>
            <div className="flex gap-1.5">
              <button
                type="button"
                aria-label="Previous case study"
                onClick={() => onSelectSlug(prevStudy.slug)}
                className="v2-mono rounded-full border border-white/15 px-3 py-1 text-xs text-slate-300 transition hover:border-white hover:text-white"
              >
                ←
              </button>
              <button
                type="button"
                aria-label="Next case study"
                onClick={() => onSelectSlug(nextStudy.slug)}
                className="v2-mono rounded-full border border-white/15 px-3 py-1 text-xs text-slate-300 transition hover:border-white hover:text-white"
              >
                →
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="v2-mono rounded-full border border-white/20 bg-white/5 px-4 py-1.5 text-xs text-white transition hover:bg-white hover:text-[#111114]"
          >
            ✕ CLOSE
          </button>
        </div>

        {/* Header */}
        <div className="mt-8">
          <div className="v2-mono text-xs uppercase tracking-widest text-[#e8b482]">
            {study.category}
          </div>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-5xl">
            {study.title}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
            {study.summary}
          </p>
        </div>

        {/* 3-Column Metadata */}
        <div className="mt-8 grid gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:grid-cols-3">
          <div>
            <div className="v2-mono text-[10px] uppercase tracking-wider text-slate-400">
              Industry
            </div>
            <div className="mt-1 text-sm font-medium text-white">
              {study.industry}
            </div>
          </div>
          <div>
            <div className="v2-mono text-[10px] uppercase tracking-wider text-slate-400">
              Role
            </div>
            <div className="mt-1 text-sm font-medium text-white">
              {study.role}
            </div>
          </div>
          <div>
            <div className="v2-mono text-[10px] uppercase tracking-wider text-slate-400">
              Architecture
            </div>
            <div className="mt-1 text-sm font-medium text-white">
              {study.architecture}
            </div>
          </div>
        </div>

        {/* System Diagram Card */}
        <div className="mt-8 rounded-2xl border border-white/10 bg-[#0b0c10] p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="v2-mono text-[11px] uppercase tracking-wider text-slate-400">
              System Architecture Diagram
            </span>
            <span className="v2-mono text-[11px] text-[#e8b482]">
              {study.latencyNote}
            </span>
          </div>

          <div className="mt-6 overflow-x-auto pb-2">
            <svg
              viewBox="0 0 760 130"
              className="h-auto w-full min-w-[540px]"
              role="img"
              aria-label={`${study.title} system architecture diagram`}
            >
              {study.diagramNodes.map((node, i) => {
                const x = 10 + i * 190;
                return (
                  <g key={node.label}>
                    <rect
                      x={x}
                      y={20}
                      width={158}
                      height={88}
                      rx={12}
                      fill="#141824"
                      stroke="#e8b482"
                      strokeOpacity={0.55}
                      strokeWidth={1.5}
                    />
                    <text
                      x={x + 16}
                      y={56}
                      fill="#ffffff"
                      fontSize="14"
                      fontWeight="600"
                    >
                      {node.label}
                    </text>
                    <text
                      x={x + 16}
                      y={80}
                      fill="#94a3b8"
                      fontSize="11"
                      fontFamily="monospace"
                    >
                      {node.sublabel}
                    </text>
                    {i < study.diagramNodes.length - 1 && (
                      <path
                        d={`M ${x + 158} 64 L ${x + 190} 64`}
                        stroke="#e8b482"
                        strokeWidth={1.5}
                        strokeDasharray="4 3"
                      />
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Narrative Sections */}
        <div className="mt-10 grid gap-8 md:grid-cols-3">
          <div>
            <h2 className="v2-mono text-xs uppercase tracking-wider text-[#e8b482]">
              Overview
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              {study.overview}
            </p>
          </div>
          <div>
            <h2 className="v2-mono text-xs uppercase tracking-wider text-[#e8b482]">
              The Challenge
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              {study.challenge}
            </p>
          </div>
          <div>
            <h2 className="v2-mono text-xs uppercase tracking-wider text-[#e8b482]">
              The Solution
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              {study.solution}
            </p>
          </div>
        </div>

        {/* What was built */}
        <div className="mt-10 border-t border-white/10 pt-8">
          <h2 className="v2-mono text-xs uppercase tracking-wider text-slate-400">
            What was built
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {study.deliverables.map((item, idx) => (
              <div
                key={item}
                className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-3.5"
              >
                <span className="v2-mono text-xs text-[#e8b482]">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span className="text-sm text-slate-200">{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Tech Tags & Live Link */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
          <div className="flex flex-wrap gap-2">
            {study.stack.map((tech) => (
              <span
                key={tech}
                className="v2-mono rounded-full border border-white/15 px-3 py-1 text-xs text-slate-300"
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
              className="rounded-full bg-white px-5 py-2 text-xs font-semibold text-[#111114] transition hover:bg-[#e8b482]"
            >
              Visit live project ↗
            </a>
          )}
        </div>

        {/* Next Case Study Footer */}
        <div className="mt-12 flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <div>
            <div className="v2-mono text-[10px] uppercase tracking-wider text-slate-400">
              Next case study
            </div>
            <div className="mt-1 text-lg font-semibold text-white">
              {nextStudy.title}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onSelectSlug(nextStudy.slug)}
            className="v2-mono rounded-full border border-white/20 px-4 py-2 text-xs text-white transition hover:border-[#e8b482] hover:text-[#e8b482]"
          >
            Open →
          </button>
        </div>
      </div>
    </div>
  );
}
