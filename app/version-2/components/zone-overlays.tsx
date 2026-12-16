"use client";

import { useEffect, useState } from "react";
import {
  ABOUT_DATA,
  CASE_STUDIES,
  CONTACT_DATA,
  EXPERIENCE_DATA,
  HERO_DATA,
  SKILL_CLUSTERS,
  ZoneConfig,
  ZoneId,
} from "../data/v2-portfolio";
import { ProjectedSkill } from "./scene-canvas";

interface ZoneOverlaysProps {
  currentMeter: number;
  activeZone: ZoneConfig;
  activeClusterId: string;
  projectedSkills: ProjectedSkill[];
  onSelectCluster: (clusterId: string) => void;
  onNavigateZone: (zoneId: ZoneId) => void;
  onJumpToMeter: (meter: number) => void;
  onOpenCaseStudy: (slug: string) => void;
}

export function ZoneOverlays({
  currentMeter,
  activeZone,
  activeClusterId,
  projectedSkills,
  onSelectCluster,
  onNavigateZone,
  onJumpToMeter,
  onOpenCaseStudy,
}: ZoneOverlaysProps) {
  const [localTime, setLocalTime] = useState("--:--");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const updateClock = () => {
      try {
        const now = new Date();
        const formatted = new Intl.DateTimeFormat("en-GB", {
          timeZone: HERO_DATA.timezone,
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }).format(now);
        setLocalTime(formatted);
      } catch {
        setLocalTime("12:00");
      }
    };
    updateClock();
    const timer = setInterval(updateClock, 15000);
    return () => clearInterval(timer);
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_DATA.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback ignored
    }
  };

  // Determine which featured project is active in Gallery (112m..186m)
  const galleryProgress = Math.max(
    0,
    Math.min(CASE_STUDIES.length - 1, Math.floor((currentMeter - 116) / 13.5))
  );
  const activeProject = CASE_STUDIES[galleryProgress] ?? CASE_STUDIES[0];

  const activeCluster =
    SKILL_CLUSTERS.find((c) => c.id === activeClusterId) ?? SKILL_CLUSTERS[0];

  const [emailUser, emailDomain] = CONTACT_DATA.email.split("@");

  return (
    <div className="pointer-events-none fixed inset-0 z-20 overflow-hidden">
      {/* =========================================================
          3D-PROJECTED SKILL WALL PILLS (Zone 3: Skills Hall)
         ========================================================= */}
      {projectedSkills.map((skill) =>
        skill.visible ? (
          <button
            key={skill.name}
            type="button"
            onClick={() => {
              if (skill.relatedSlugs[0]) {
                onOpenCaseStudy(skill.relatedSlugs[0]);
              }
            }}
            style={{
              left: `${skill.x}px`,
              top: `${skill.y}px`,
              opacity: skill.opacity,
            }}
            className="v2-pill-dark v2-mono pointer-events-auto fixed -translate-x-1/2 -translate-y-1/2 rounded-full px-3 py-1.5 text-[11px] font-medium shadow-md transition-transform duration-150 hover:scale-110 hover:border-[#e8b482]"
          >
            {skill.name}
          </button>
        ) : null
      )}

      {/* =========================================================
          ZONE 1: 01 HOME — PLAZA (000m..029m)
         ========================================================= */}
      <section
        aria-label="Home"
        className={`absolute inset-0 flex flex-col justify-between px-5 pt-24 pb-6 transition-all duration-500 sm:px-9 sm:pt-28 sm:pb-8 ${
          activeZone.id === "home"
            ? "translate-y-0 opacity-100"
            : "pointer-events-none -translate-y-4 opacity-0"
        }`}
      >
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-start">
          {/* Left Hero Copy */}
          <div className="pointer-events-auto max-w-xl">
            <h1 className="text-[clamp(1.75rem,3.6vw,3.1rem)] leading-[1.12] font-semibold tracking-[-0.03em]">
              <span className="text-white">{HERO_DATA.headlinePrimary}</span>{" "}
              <span className="text-slate-400">
                {HERO_DATA.headlineSecondary}
              </span>
            </h1>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-300 sm:text-base">
              {HERO_DATA.subtitle}
            </p>
          </div>

          {/* Top-right Social Proof */}
          <div className="pointer-events-auto hidden max-w-[260px] rounded-2xl border border-white/10 bg-[#0b0f1c]/70 p-4 backdrop-blur-md md:block">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#e8b482]">
              <span>★</span>
              <span>{HERO_DATA.socialProof.badge}</span>
            </div>
            <div className="mt-1 text-sm font-medium text-white">
              {HERO_DATA.socialProof.highlight}
            </div>
            <div className="v2-mono mt-1 text-[11px] text-slate-400">
              {HERO_DATA.socialProof.detail}
            </div>
          </div>
        </div>

        {/* Bottom Bar (matches reference: vertical pills bottom-left, metadata center, SCROLL bottom-right) */}
        <div className="pointer-events-auto flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col items-start gap-2">
            {HERO_DATA.disciplines.map((d) => (
              <button
                key={d.label}
                type="button"
                onClick={() => {
                  onSelectCluster(d.clusterId);
                  onNavigateZone("expertise");
                }}
                className="v2-pill-dark rounded-full px-3.5 py-1.5 text-xs text-slate-200 transition hover:border-[#e8b482] hover:text-white"
              >
                {d.label} ↗
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs sm:gap-10">
            <div>
              <div className="v2-mono text-[10px] uppercase tracking-wider text-slate-400">
                Role
              </div>
              <div className="mt-0.5 text-slate-100">{HERO_DATA.role}</div>
            </div>
            <div>
              <div className="v2-mono text-[10px] uppercase tracking-wider text-slate-400">
                Based in
              </div>
              <div className="mt-0.5 text-slate-100">{HERO_DATA.location}</div>
            </div>
            <div>
              <div className="v2-mono text-[10px] uppercase tracking-wider text-slate-400">
                Local time
              </div>
              <div className="v2-mono mt-0.5 text-[#e8b482]">{localTime}</div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigateZone("about")}
            className="v2-scroll-bob v2-mono flex items-center gap-1.5 self-end text-[11px] tracking-widest text-slate-200 hover:text-white"
          >
            <span>SCROLL</span>
            <span>↓</span>
          </button>
        </div>
      </section>

      {/* =========================================================
          ZONE 2: 02 ABOUT — DEEP FOREST (030m..055m)
         ========================================================= */}
      <section
        aria-label="About"
        className={`absolute inset-0 flex items-center justify-end px-5 pt-20 pb-8 transition-all duration-500 sm:px-10 md:pr-20 ${
          activeZone.id === "about"
            ? "translate-x-0 opacity-100"
            : "pointer-events-none translate-x-6 opacity-0"
        }`}
      >
        <div className="pointer-events-auto max-w-lg rounded-3xl border border-white/12 bg-[#0b101b]/80 p-6 text-white shadow-2xl backdrop-blur-xl sm:p-8">
          <div className="v2-mono text-[11px] uppercase tracking-widest text-[#e8b482]">
            02 · Deep Forest
          </div>
          <h2 className="mt-2 text-2xl leading-tight font-semibold tracking-tight sm:text-3xl">
            <span>{ABOUT_DATA.headlinePrimary}</span>{" "}
            <span className="text-slate-400">
              {ABOUT_DATA.headlineSecondary}
            </span>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            {ABOUT_DATA.bio}
          </p>

          {/* 4-column KPI strip */}
          <div className="mt-6 grid grid-cols-2 gap-4 border-y border-white/10 py-4 sm:grid-cols-4">
            {ABOUT_DATA.kpis.map((kpi) => (
              <div key={kpi.label}>
                <div className="text-xl font-bold tracking-tight text-white">
                  {kpi.value}
                </div>
                <div className="v2-mono mt-0.5 text-[10px] leading-tight text-slate-400">
                  {kpi.label}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4">
            <div className="v2-mono text-[10px] uppercase tracking-wider text-slate-400">
              Worked with & shipped
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {ABOUT_DATA.workedWith.map((org) => (
                <span
                  key={org}
                  className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-slate-200"
                >
                  {org}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          ZONE 3: 03 EXPERTISE — CAVE MOUTH (056m..080m)
         ========================================================= */}
      <section
        aria-label="Expertise"
        className={`absolute inset-0 flex flex-col justify-between px-5 pt-24 pb-8 transition-all duration-500 sm:px-9 md:flex-row md:items-center ${
          activeZone.id === "expertise"
            ? "opacity-100"
            : "pointer-events-none opacity-0"
        }`}
      >
        {/* Left filter panel */}
        <div className="pointer-events-auto max-w-sm rounded-3xl border border-white/12 bg-[#0b101b]/80 p-5 text-white shadow-2xl backdrop-blur-xl">
          <div className="v2-mono text-[11px] uppercase tracking-widest text-[#e8b482]">
            03 · Cave Mouth
          </div>
          <h2 className="mt-1.5 text-xl font-semibold tracking-tight sm:text-2xl">
            How I deliver results.
          </h2>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {SKILL_CLUSTERS.map((cluster) => {
              const selected = cluster.id === activeCluster.id;
              return (
                <button
                  key={cluster.id}
                  type="button"
                  onClick={() => onSelectCluster(cluster.id)}
                  className={`v2-mono rounded-full px-3 py-1.5 text-[10px] tracking-wider transition ${
                    selected
                      ? "bg-[#e8b482] text-[#0b101b] font-semibold"
                      : "bg-white/10 text-slate-200 hover:bg-white/20"
                  }`}
                >
                  {cluster.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right active cluster info */}
        <div
          aria-live="polite"
          className="pointer-events-auto max-w-sm rounded-3xl border border-white/12 bg-[#0b101b]/80 p-5 text-white shadow-2xl backdrop-blur-xl md:mr-14"
        >
          <div className="v2-mono text-[11px] text-[#e8b482]">
            {activeCluster.technologies.length} technologies
          </div>
          <h3 className="mt-1 text-lg font-semibold text-white">
            {activeCluster.title}
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-slate-300 sm:text-sm">
            {activeCluster.description}
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {activeCluster.technologies.map((tech) => (
              <span
                key={tech}
                className="v2-mono rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-medium text-slate-200"
              >
                {tech}
              </span>
            ))}
          </div>
          <p className="v2-mono mt-3 text-[10px] text-slate-400">
            Tip: Click any floating wall pill to open a project it shipped in.
          </p>
        </div>
      </section>

      {/* =========================================================
          ZONE 4: 04 EXPERIENCE — STONE CORRIDOR (081m..111m)
         ========================================================= */}
      <section
        aria-label="Experience"
        className={`absolute inset-0 flex items-center px-5 pt-24 pb-8 transition-all duration-500 sm:px-9 ${
          activeZone.id === "experience"
            ? "translate-x-0 opacity-100"
            : "pointer-events-none -translate-x-6 opacity-0"
        }`}
      >
        <div className="pointer-events-auto max-w-md space-y-3 rounded-3xl border border-white/12 bg-[#0b101b]/82 p-6 text-white shadow-2xl backdrop-blur-xl">
          <div className="v2-mono text-[11px] uppercase tracking-widest text-[#e8b482]">
            04 · Stone Corridor
          </div>
          <h2 className="text-2xl font-semibold tracking-tight">
            Where I’ve built & led.
          </h2>
          <div className="space-y-3 pt-1">
            {EXPERIENCE_DATA.map((item) => (
              <div
                key={item.company}
                className="rounded-2xl border border-white/10 bg-white/[0.04] p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="v2-mono text-[10px] uppercase tracking-wider text-[#e8b482]">
                    {item.label}
                  </span>
                  <span className="v2-mono text-[10px] text-slate-400">
                    {item.period}
                  </span>
                </div>
                <div className="mt-1 flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-white">
                    {item.company}
                  </h3>
                  {item.linkUrl && (
                    <a
                      href={item.linkUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="v2-mono rounded-full border border-white/20 px-2.5 py-0.5 text-[10px] text-slate-200 hover:bg-white hover:text-[#0b101b]"
                    >
                      {item.linkLabel}
                    </a>
                  )}
                </div>
                <div className="text-xs font-medium text-slate-300">
                  {item.role} · {item.location}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                  {item.summary}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          ZONE 5: 05 SELECTED WORK — GALLERY (112m..185m)
         ========================================================= */}
      <section
        aria-label="Selected Work"
        className={`absolute inset-0 flex items-end px-5 pt-24 pb-8 transition-all duration-500 sm:items-center sm:px-9 ${
          activeZone.id === "work"
            ? "translate-y-0 opacity-100"
            : "pointer-events-none translate-y-6 opacity-0"
        }`}
      >
        <div className="pointer-events-auto max-w-md rounded-3xl border border-white/12 bg-[#0d111d]/85 p-6 text-white shadow-2xl backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <span className="v2-mono text-[11px] uppercase tracking-widest text-[#e8b482]">
              05 · Selected Work ({String(activeProject.index).padStart(2, "0")}{" "}
              / {String(CASE_STUDIES.length).padStart(2, "0")})
            </span>
            <div className="flex gap-1.5">
              {CASE_STUDIES.map((cs, idx) => (
                <button
                  key={cs.slug}
                  type="button"
                  aria-label={`Jump to ${cs.title}`}
                  onClick={() => onJumpToMeter(120 + idx * 14)}
                  className={`h-1.5 rounded-full transition-all ${
                    cs.slug === activeProject.slug
                      ? "w-5 bg-[#e8b482]"
                      : "w-2 bg-white/25 hover:bg-white/50"
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="v2-mono mt-4 text-[11px] text-slate-400">
            {activeProject.category}
          </div>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight text-white">
            {activeProject.title}
          </h2>
          <div className="mt-1 text-xs text-slate-400">
            Role: {activeProject.role}
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            {activeProject.summary}
          </p>
          <div className="v2-mono mt-4 text-[11px] text-slate-400">
            {activeProject.stack.join(" / ")}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onOpenCaseStudy(activeProject.slug)}
              className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#0b0e17] transition hover:bg-[#e8b482]"
            >
              Open case study ↗
            </button>
            {activeProject.liveUrl && (
              <a
                href={activeProject.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="v2-mono rounded-full border border-white/20 px-3.5 py-2 text-[11px] text-slate-200 transition hover:border-white"
              >
                Live site ↗
              </a>
            )}
          </div>
        </div>
      </section>

      {/* =========================================================
          ZONE 6: 06 CONTACT — TERRACE (186m..208m)
         ========================================================= */}
      <section
        aria-label="Contact"
        className={`absolute inset-0 flex flex-col items-center justify-between px-5 pt-28 pb-6 text-center transition-all duration-500 sm:px-9 sm:pb-8 ${
          activeZone.id === "contact"
            ? "scale-100 opacity-100"
            : "pointer-events-none scale-95 opacity-0"
        }`}
      >
        <div className="my-auto pointer-events-auto max-w-3xl">
          <div className="v2-mono text-[11px] uppercase tracking-widest text-[#e8b482]">
            06 · Campfire Exit
          </div>
          <h2 className="mt-3 text-[clamp(1.9rem,4.5vw,3.5rem)] leading-[1.1] font-semibold tracking-tight text-white">
            {CONTACT_DATA.headline}
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm text-slate-300 sm:text-base">
            {CONTACT_DATA.subtitle}
          </p>

          <div className="mt-7 flex flex-col items-center gap-4">
            <a
              href={`mailto:${CONTACT_DATA.email}`}
              className="border-b border-[#e8b482]/60 pb-1 text-[clamp(1.05rem,2.7vw,2rem)] font-medium tracking-tight text-white transition hover:border-[#e8b482]"
            >
              {emailUser}
              <span className="text-[#e8b482]">@</span>
              {emailDomain}
            </a>

            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={handleCopyEmail}
                className="v2-pill-dark v2-mono rounded-full px-4 py-2 text-xs transition hover:border-[#e8b482]"
              >
                {copied ? "Copied ✓" : "Copy email"}
              </button>
              {CONTACT_DATA.links.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  className="v2-pill-dark rounded-full px-4 py-2 text-xs transition hover:border-[#e8b482] hover:text-white"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="pointer-events-auto flex w-full flex-col items-center justify-between gap-3 border-t border-white/10 pt-4 text-xs text-slate-400 sm:flex-row">
          <div>{CONTACT_DATA.footerText}</div>
          <button
            type="button"
            onClick={() => onNavigateZone("home")}
            className="v2-mono text-[11px] tracking-widest text-slate-300 transition hover:text-[#e8b482]"
          >
            BACK TO TOP ↑
          </button>
        </footer>
      </section>
    </div>
  );
}
