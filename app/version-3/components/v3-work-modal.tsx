"use client";

import { useEffect } from "react";
import {
  getCaseStudyDetail,
  type CaseStudySlug,
} from "../data/v3-case-studies";
import { V3CaseDetail } from "./case-detail/v3-case-detail";

export interface V3WorkModalProps {
  slug: string | null;
  soundOn: boolean;
  onToggleSound: () => void;
  onClose: () => void;
  onSelectSlug: (slug: CaseStudySlug) => void;
}

export function V3WorkModal({
  slug,
  soundOn,
  onToggleSound,
  onClose,
  onSelectSlug,
}: V3WorkModalProps) {
  const study = getCaseStudyDetail(slug);
  const isOpen = Boolean(study);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  if (!study) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={study.title}
      data-lenis-prevent
      className="fixed inset-0 z-50 bg-[#040306] text-[#EDECF1]"
    >
      <V3CaseDetail
        mode="overlay"
        study={study}
        soundOn={soundOn}
        onToggleSound={onToggleSound}
        onClose={onClose}
        onSelectSlug={onSelectSlug}
      />
    </div>
  );
}
