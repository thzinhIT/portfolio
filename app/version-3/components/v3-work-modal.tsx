"use client";

import { useEffect } from "react";
import { CASE_STUDIES, CaseStudy } from "@/app/version-2/data/v2-portfolio";
import { FigmaCard } from "@/components/ui/figma-hover-frame";
import { FlipText } from "./flip-text";
import { DecryptedText } from "./v3-text-fx";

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
      data-lenis-prevent
      className="fixed inset-0 z-50 overflow-y-auto bg-[#040306]/96 text-[#EDECF1] backdrop-blur-xl"
    >
      <div className="mx-auto max-w-4xl px-5 py-8 sm:px-8 sm:py-12">
        <div className="flex items-center justify-between border-b border-[#EDECF1]/12 pb-5">
          <span className="v3-mono text-xs uppercase tracking-widest text-[#B4A1FB]">
            <DecryptedText
              text={`FIG. ${String(study.index).padStart(2, "0")} / ${String(
                CASE_STUDIES.length
              ).padStart(2, "0")} — ${study.category}`}
            />
          </span>
          <button
            type="button"
            onClick={onClose}
            data-cursor="Close"
            className="v3-flip-trigger v3-mono border border-[#EDECF1]/20 px-4 py-1.5 text-xs text-[#EDECF1] transition hover:border-[#B4A1FB]"
          >
            <FlipText text="CLOSE ✕" backClassName="text-[#B4A1FB]" />
          </button>
        </div>

        <div className="mt-8">
          <div className="v3-mono text-xs uppercase tracking-widest text-[#A4A2A9]">
            {study.latencyNote}
          </div>
          <h2 className="mt-2 text-3xl font-black tracking-tight sm:text-5xl">
            {study.title}
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#EDECF1]/80">
            {study.summary}
          </p>
        </div>

        <FigmaCard className="mt-8 grid gap-4 p-5 sm:grid-cols-3">
          <div>
            <div className="v3-mono text-[10px] uppercase tracking-wider text-[#A4A2A9]">
              Industry
            </div>
            <div className="mt-1 text-sm font-medium">{study.industry}</div>
          </div>
          <div>
            <div className="v3-mono text-[10px] uppercase tracking-wider text-[#A4A2A9]">
              Role
            </div>
            <div className="mt-1 text-sm font-medium">{study.role}</div>
          </div>
          <div>
            <div className="v3-mono text-[10px] uppercase tracking-wider text-[#A4A2A9]">
              Architecture
            </div>
            <div className="mt-1 text-sm font-medium">{study.architecture}</div>
          </div>
        </FigmaCard>

        {/* System Architecture Flow Diagram */}
        <div className="mt-8 border border-[#EDECF1]/12 bg-[#140C23]/30 p-5">
          <div className="v3-mono text-[10px] uppercase tracking-[0.18em] text-[#B4A1FB]">
            System Architecture Flow
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-4">
            {study.diagramNodes.map((node, i) => (
              <FigmaCard
                key={node.label}
                variant="subtle"
                className="relative p-3.5"
              >
                <span className="v3-mono text-[10px] text-[#B4A1FB]">
                  0{i + 1}
                </span>
                <div className="mt-1 text-sm font-bold text-[#EDECF1]">
                  {node.label}
                </div>
                <div className="v3-mono mt-1 text-[11px] text-[#A4A2A9]">
                  {node.sublabel}
                </div>
              </FigmaCard>
            ))}
          </div>
        </div>

        <div className="mt-8 grid gap-8 md:grid-cols-3">
          <div>
            <h3 className="v3-mono text-xs uppercase tracking-wider text-[#B4A1FB]">
              Overview
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#EDECF1]/80">
              {study.overview}
            </p>
          </div>
          <div>
            <h3 className="v3-mono text-xs uppercase tracking-wider text-[#B4A1FB]">
              Challenge
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#EDECF1]/80">
              {study.challenge}
            </p>
          </div>
          <div>
            <h3 className="v3-mono text-xs uppercase tracking-wider text-[#B4A1FB]">
              Solution
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#EDECF1]/80">
              {study.solution}
            </p>
          </div>
        </div>

        <div className="mt-8 border-t border-[#EDECF1]/12 pt-7">
          <h3 className="v3-mono text-xs uppercase tracking-wider text-[#A4A2A9]">
            Key Deliverables
          </h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {study.deliverables.map((item, idx) => (
              <FigmaCard
                key={item}
                className="flex items-start gap-3 p-3.5"
              >
                <span className="v3-mono text-xs text-[#B4A1FB]">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span className="text-sm text-[#EDECF1]/90">{item}</span>
              </FigmaCard>
            ))}
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#EDECF1]/12 pt-6">
          <div className="flex flex-wrap gap-2">
            {study.stack.map((tech) => (
              <span
                key={tech}
                className="v3-mono border border-[#EDECF1]/15 px-3 py-1 text-xs text-[#EDECF1]/85"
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
              data-cursor="Visit"
              className="v3-flip-trigger v3-mono bg-[#B4A1FB] px-5 py-2.5 text-xs font-bold text-[#040306]"
            >
              <FlipText
                text="Visit Live Project ↗"
                backClassName="text-[#040306]"
              />
            </a>
          )}
        </div>

        <FigmaCard className="mt-10 flex items-center justify-between p-5">
          <div>
            <div className="v3-mono text-[10px] uppercase tracking-wider text-[#A4A2A9]">
              Next Project
            </div>
            <div className="mt-1 text-lg font-bold">{nextStudy.title}</div>
          </div>
          <button
            type="button"
            onClick={() => onSelectSlug(nextStudy.slug)}
            data-cursor="Next"
            className="v3-flip-trigger v3-mono border border-[#EDECF1]/20 px-4 py-2 text-xs text-[#EDECF1] hover:border-[#B4A1FB]"
          >
            <FlipText text="Open Next →" backClassName="text-[#B4A1FB]" />
          </button>
        </FigmaCard>
      </div>
    </div>
  );
}
