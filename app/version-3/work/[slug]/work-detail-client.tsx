"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { soundEngine } from "@/app/version-2/components/audio-engine";
import { FigmaHoverOverlay } from "@/components/ui/figma-hover-frame";
import { V3CaseDetail } from "../../components/case-detail/v3-case-detail";
import type {
  CaseStudySlug,
  V3CaseStudyDetail,
} from "../../data/v3-case-studies";

interface WorkDetailClientProps {
  study: V3CaseStudyDetail;
}

export function WorkDetailClient({ study }: WorkDetailClientProps) {
  const router = useRouter();
  const [soundOn, setSoundOn] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      setSoundOn(soundEngine.isEnabled());
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  const handleToggleSound = useCallback(() => {
    const next = !soundEngine.isEnabled();
    soundEngine.setEnabled(next);
    setSoundOn(next);
  }, []);

  const handleSelectSlug = useCallback(
    (nextSlug: CaseStudySlug) => {
      router.push(`/version-3/work/${nextSlug}`);
    },
    [router]
  );

  return (
    <>
      <FigmaHoverOverlay />
      <V3CaseDetail
        mode="page"
        study={study}
        soundOn={soundOn}
        onToggleSound={handleToggleSound}
        onSelectSlug={handleSelectSlug}
        backHref="/version-3#work"
      />
    </>
  );
}
