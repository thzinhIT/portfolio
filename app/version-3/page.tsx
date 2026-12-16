"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import {
  ABOUT_DATA,
  CASE_STUDIES,
  CONTACT_DATA,
  EXPERIENCE_DATA,
  HERO_DATA,
  SKILL_CLUSTERS,
} from "@/app/version-2/data/v2-portfolio";
import { FlipText } from "./components/flip-text";
import { OrbitCards } from "./components/orbit-cards";
import { V3WorkModal } from "./components/v3-work-modal";

const MARQUEE_SKILLS = [
  "REACT",
  "NEXT.JS",
  "TYPESCRIPT",
  "ANGULAR",
  "TAILWIND CSS",
  "RXJS",
  "TANSTACK QUERY",
  "ZUSTAND",
  "SOCKET.IO",
  "I18N",
  "GEMINI VISION",
  "CORE WEB VITALS",
];

export default function Version3Page() {
  const [elapsedSec, setElapsedSec] = useState(0);
  const [copied, setCopied] = useState(false);
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeStudy = useMemo(
    () => CASE_STUDIES.find((c) => c.slug === activeSlug) ?? null,
    [activeSlug]
  );

  useEffect(() => {
    const t = setInterval(() => {
      setElapsedSec((s) => s + 1);
    }, 1000);
    return () => clearInterval(t);
  }, []);

  const formatTimecode = (sec: number) => {
    const m = String(Math.floor(sec / 60)).padStart(2, "0");
    const s = String(sec % 60).padStart(2, "0");
    return `00:00:${m}:${s}`;
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_DATA.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore
    }
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#0b0a0e] text-[#f5f4f8]">
      {/* Subtle dark purple-black radial & grid */}
      <div
        className="v3-bg-grid pointer-events-none fixed inset-0 z-0 opacity-75"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(circle_at_20%_20%,rgba(91,33,182,0.14),transparent_50%)]"
        aria-hidden="true"
      />

      {/* Minimal Technical Top Bar (DG. style -> TV.) */}
      <header className="fixed inset-x-0 top-0 z-40 px-5 pt-5 sm:px-9 sm:pt-6">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between">
          <a
            href="#hero"
            className="v3-flip-trigger text-lg font-extrabold tracking-tight text-white"
          >
            <FlipText text="TV." backClassName="text-[#d4ff47]" />
          </a>

          <nav
            aria-label="Primary navigation"
            className="v3-mono hidden items-center gap-7 text-[11px] tracking-[0.16em] text-zinc-300 md:flex"
          >
            {[
              { label: "WORK", href: "#work" },
              { label: "SERVICES", href: "#skills" },
              { label: "ABOUT", href: "#about" },
              { label: "CONTACT", href: "#contact" },
            ].map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="v3-flip-trigger hover:text-white"
              >
                <FlipText text={item.label} />
              </a>
            ))}
            <a
              href="/cv-nguyen-thanh-vinh.pdf"
              target="_blank"
              rel="noreferrer"
              className="v3-flip-trigger text-white"
            >
              <FlipText text="▸ RÉSUMÉ" />
            </a>
          </nav>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="v3-mono border border-white/20 px-3 py-1 text-[11px] tracking-widest text-white md:hidden"
          >
            {mobileMenuOpen ? "CLOSE" : "MENU"}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="mt-3 border border-white/15 bg-[#0b0a0e]/95 p-5 backdrop-blur-xl md:hidden">
            <div className="flex flex-col gap-3">
              {[
                { label: "01 · WORK", href: "#work" },
                { label: "02 · SERVICES", href: "#skills" },
                { label: "03 · ABOUT", href: "#about" },
                { label: "04 · CONTACT", href: "#contact" },
              ].map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="v3-mono border-b border-white/10 py-2 text-xs tracking-widest text-zinc-200"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </div>
        )}
      </header>

      <main className="relative z-10">
        {/* =====================================================
            01 · HERO (Exact diegogomes.nl silhouette + mix-blend-difference)
           ===================================================== */}
        <section
          id="hero"
          className="relative mx-auto flex h-screen min-h-[640px] max-w-[1440px] flex-col justify-between overflow-hidden px-5 pt-20 pb-6 sm:px-9 sm:pt-24 sm:pb-8"
        >
          {/* Inner 1px technical HUD frame */}
          <div
            className="pointer-events-none absolute inset-3 border border-white/10 sm:inset-5"
            aria-hidden="true"
          />

          {/* Top-left discipline breadcrumbs */}
          <div className="v3-mono relative z-20 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] uppercase tracking-[0.16em] text-zinc-400">
            <span>/ FRONTEND ARCH</span>
            <span className="border border-white/30 px-2.5 py-0.5 text-white">
              / REAL-TIME APPS
            </span>
            <span>/ UI SYSTEMS</span>
          </div>

          {/* Solid White Silhouette Backdrop */}
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex h-[86%] items-end justify-center overflow-hidden"
            aria-hidden="true"
          >
            <div className="relative h-full w-full max-w-[680px]">
              <Image
                src="/Firefly_RemoveBackground.png"
                alt=""
                fill
                sizes="680px"
                className="v3-silhouette object-contain object-bottom opacity-95"
                priority
              />
            </div>
          </div>

          {/* Orbiting 3D Tech Cards revolving around the head (z-5 behind / z-25 in front) */}
          <OrbitCards />

          {/* Center Giant Typography with mix-blend-mode: difference */}
          <div className="relative z-20 my-auto flex flex-col items-center justify-center mix-blend-difference">
            <div className="relative w-full max-w-[1120px] px-2">
              <div className="mb-1 text-left text-sm font-bold tracking-wider text-white sm:ml-2 sm:text-xl">
                I&apos;M
              </div>

              {/* Corner-bracketed giant name */}
              <div className="relative border border-transparent px-3 py-1 sm:px-5">
                <span className="pointer-events-none absolute top-0 left-0 size-2.5 border-t border-l border-white/60" />
                <span className="pointer-events-none absolute top-0 right-0 size-2.5 border-t border-r border-white/60" />
                <span className="pointer-events-none absolute bottom-0 left-0 size-2.5 border-b border-l border-white/60" />
                <span className="pointer-events-none absolute right-0 bottom-0 size-2.5 border-r border-b border-white/60" />

                <h1 className="text-center text-[clamp(3rem,10.2vw,8.8rem)] leading-[0.9] font-extrabold tracking-[-0.04em] text-white uppercase">
                  THANH VINH
                </h1>
              </div>

              <div className="v3-mono mt-2.5 text-[10px] tracking-[0.2em] text-white/80 sm:ml-2">
                [ 01 / THANH VINH ]
              </div>
            </div>
          </div>

          {/* Bottom Hero Statement + Sharp Rectangular CTAs + Timeline Bar */}
          <div className="relative z-20 space-y-5">
            <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
              <p className="max-w-[30ch] text-base leading-[1.22] font-medium tracking-[-0.02em] text-white mix-blend-difference sm:text-2xl">
                I build fast, scalable web apps with clean code, at modern speed.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="#work"
                  className="v3-flip-trigger v3-mono bg-white px-5 py-3 text-[11px] font-medium tracking-[0.14em] text-[#0b0a0e] uppercase transition hover:bg-[#d4ff47]"
                >
                  <FlipText
                    text="SEE THE WORK ↓"
                    backClassName="text-[#0b0a0e]"
                  />
                </a>
                <a
                  href="#contact"
                  className="v3-flip-trigger v3-mono border border-white/30 bg-[#0b0a0e]/75 px-5 py-3 text-[11px] tracking-[0.14em] text-white uppercase backdrop-blur-sm transition hover:border-white"
                >
                  <FlipText text="▶ GET IN TOUCH" />
                </a>
              </div>
            </div>

            {/* Bottom HUD Timecode & Coordinates Line */}
            <div className="v3-mono flex items-center justify-between border-t border-white/15 pt-3 text-[10px] tracking-[0.18em] text-zinc-400">
              <div className="flex items-center gap-5">
                <span className="text-white">{formatTimecode(elapsedSec)}</span>
                <span>01 / 05 — IDENTITY</span>
              </div>
              <div className="flex items-center gap-4">
                <span>SGN 10.82N 106.62E</span>
                <span className="text-white/60">+</span>
              </div>
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-7xl px-5 sm:px-8">

        {/* =====================================================
            02 · SELECTED WORK
           ===================================================== */}
        <section id="work" className="border-t border-white/10 py-20 sm:py-24">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="v3-mono text-xs uppercase tracking-widest text-[#d4ff47]">
                02 · Selected Work
              </div>
              <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-5xl">
                Shipped Products
              </h2>
            </div>
            <p className="max-w-sm text-sm text-zinc-400">
              Production healthcare portals, clinical dashboards, EdTech apps,
              and AI-enhanced e-commerce systems.
            </p>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-2">
            {CASE_STUDIES.map((project, idx) => (
              <article
                key={project.slug}
                className={`v3-flip-trigger group flex flex-col justify-between rounded-3xl border border-white/10 bg-white/[0.02] p-6 transition-colors duration-300 hover:border-[#d4ff47]/50 hover:bg-white/[0.04] sm:p-8 ${
                  idx === 0 ? "md:col-span-2" : ""
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="v3-mono text-xs text-[#d4ff47]">
                      {String(project.index).padStart(2, "0")} ·{" "}
                      {project.category}
                    </span>
                    <span className="v3-mono text-xs text-zinc-500">
                      {project.role}
                    </span>
                  </div>

                  <h3 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
                    <FlipText text={project.title} />
                  </h3>

                  <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-400">
                    {project.summary}
                  </p>
                </div>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
                  <div className="flex flex-wrap gap-2">
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        className="v3-mono rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-[11px] text-zinc-300"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setActiveSlug(project.slug)}
                      className="v3-flip-trigger v3-mono rounded-full border border-white/20 px-4 py-1.5 text-xs text-white transition hover:border-[#d4ff47]"
                    >
                      <FlipText text="Case Study ↗" />
                    </button>
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="v3-mono text-xs text-zinc-400 hover:text-[#d4ff47]"
                      >
                        Live ↗
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* =====================================================
            03 · ABOUT & EXPERIENCE
           ===================================================== */}
        <section id="about" className="border-t border-white/10 py-20 sm:py-24">
          <div className="grid gap-12 lg:grid-cols-[0.95fr_1.05fr]">
            <div>
              <div className="v3-mono text-xs uppercase tracking-widest text-[#d4ff47]">
                03 · About & Experience
              </div>
              <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                {ABOUT_DATA.headlinePrimary}{" "}
                <span className="text-zinc-400">
                  {ABOUT_DATA.headlineSecondary}
                </span>
              </h2>
              <p className="mt-5 text-sm leading-relaxed text-zinc-300 sm:text-base">
                {ABOUT_DATA.bio}
              </p>

              <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
                {ABOUT_DATA.kpis.map((kpi) => (
                  <div
                    key={kpi.label}
                    className="rounded-2xl border border-white/10 bg-white/[0.02] p-4"
                  >
                    <div className="text-2xl font-bold text-[#d4ff47]">
                      {kpi.value}
                    </div>
                    <div className="v3-mono mt-1 text-[10px] text-zinc-400">
                      {kpi.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              {EXPERIENCE_DATA.map((item) => (
                <article
                  key={item.company}
                  className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 transition hover:border-white/25"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="v3-mono text-[11px] uppercase tracking-wider text-[#d4ff47]">
                      {item.label}
                    </span>
                    <span className="v3-mono text-xs text-zinc-400">
                      {item.period}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-3">
                    <h3 className="text-lg font-semibold">{item.company}</h3>
                    {item.linkUrl && (
                      <a
                        href={item.linkUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="v3-flip-trigger v3-mono text-xs text-zinc-300"
                      >
                        <FlipText text={item.linkLabel ?? "Visit ↗"} />
                      </a>
                    )}
                  </div>
                  <div className="text-xs text-zinc-400">
                    {item.role} · {item.location}
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-zinc-300">
                    {item.summary}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* =====================================================
            04 · SKILLS & STACK
           ===================================================== */}
        <section
          id="skills"
          className="border-t border-white/10 py-20 sm:py-24"
        >
          <div className="v3-mono text-xs uppercase tracking-widest text-[#d4ff47]">
            04 · Technical Stack
          </div>
          <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            Tools & Capabilities
          </h2>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {SKILL_CLUSTERS.map((cluster) => (
              <div
                key={cluster.id}
                className="rounded-2xl border border-white/10 bg-white/[0.02] p-5"
              >
                <div className="v3-mono text-[10px] uppercase tracking-wider text-[#d4ff47]">
                  {cluster.label}
                </div>
                <h3 className="mt-2 text-base font-semibold">
                  {cluster.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                  {cluster.description}
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {cluster.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="v3-mono rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[10px] text-zinc-200"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Smooth CSS Marquee */}
          <div className="mt-12 overflow-hidden rounded-full border border-white/10 bg-white/[0.02] py-3.5">
            <div className="v3-marquee-track v3-mono gap-8 text-xs tracking-widest text-zinc-400">
              {[...MARQUEE_SKILLS, ...MARQUEE_SKILLS].map((skill, i) => (
                <span key={`${skill}-${i}`} className="flex items-center gap-8">
                  <span className="hover:text-[#d4ff47]">{skill}</span>
                  <span className="text-[#d4ff47]/60">✦</span>
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* =====================================================
            05 · CONTACT & FOOTER
           ===================================================== */}
        <footer
          id="contact"
          className="border-t border-white/10 pt-20 pb-10 sm:pt-24"
        >
          <div className="rounded-3xl border border-white/10 bg-white/[0.02] p-8 text-center sm:p-14">
            <div className="v3-mono text-xs uppercase tracking-widest text-[#d4ff47]">
              05 · Let’s Connect
            </div>
            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-5xl">
              {CONTACT_DATA.headline}
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm text-zinc-400 sm:text-base">
              {CONTACT_DATA.subtitle}
            </p>

            <div className="mt-8">
              <a
                href={`mailto:${CONTACT_DATA.email}`}
                className="v3-flip-trigger inline-block border-b border-[#d4ff47]/60 pb-1 text-lg font-semibold tracking-tight sm:text-3xl"
              >
                <FlipText text={CONTACT_DATA.email} />
              </a>
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleCopyEmail}
                className="v3-flip-trigger v3-mono rounded-full bg-[#d4ff47] px-5 py-2.5 text-xs font-bold text-[#0b0a0e]"
              >
                <FlipText
                  text={copied ? "Copied ✓" : "Copy Email"}
                  backClassName="text-[#0b0a0e]"
                />
              </button>
              {CONTACT_DATA.links.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  className="v3-flip-trigger v3-mono rounded-full border border-white/20 px-4 py-2.5 text-xs text-white hover:border-[#d4ff47]"
                >
                  <FlipText text={link.label} />
                </a>
              ))}
            </div>
          </div>

          <div className="v3-mono mt-8 flex flex-col items-center justify-between gap-3 text-xs text-zinc-500 sm:flex-row">
            <span>{CONTACT_DATA.footerText}</span>
            <a
              href="#hero"
              className="v3-flip-trigger uppercase tracking-widest text-zinc-300"
            >
              <FlipText text="Back to Top ↑" />
            </a>
          </div>
        </footer>
        </div>
      </main>

      <V3WorkModal
        study={activeStudy}
        onClose={() => setActiveSlug(null)}
        onSelectSlug={(slug) => setActiveSlug(slug)}
      />
    </div>
  );
}
