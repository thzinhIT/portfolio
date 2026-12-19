"use client";

import { useEffect, useState } from "react";
import { CONTACT_DATA } from "@/app/version-2/data/v2-portfolio";
import { V3_CHAPTERS, type V3Chapter } from "../data/v3-data";
import { FlipText } from "./flip-text";

interface V3HudProps {
  activeChapter: V3Chapter;
  scrollProgress: number;
  soundOn: boolean;
  lightTheme?: boolean;
  onToggleSound: () => void;
  onReplayIntro: () => void;
  onNavigate: (selector: string) => void;
  onHoverSound?: () => void;
}

const NAV_ITEMS = [
  { id: "work", num: "04", label: "Work", href: "#work" },
  { id: "manifesto", num: "05", label: "Manifesto", href: "#manifesto" },
  { id: "services", num: "06", label: "Services", href: "#services" },
  { id: "about", num: "07", label: "About", href: "#about" },
  { id: "contact", num: "08", label: "Contact", href: "#contact" },
] as const;

export function V3Hud({
  activeChapter,
  scrollProgress,
  soundOn,
  lightTheme = false,
  onToggleSound,
  onReplayIntro,
  onNavigate,
  onHoverSound,
}: V3HudProps) {
  const [elapsedSec, setElapsedSec] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [chromeHidden, setChromeHidden] = useState(false);
  const [pastTop, setPastTop] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, []);

  // Sync top nav, bottom HUD, and gradient scrims with scroll direction (matching diegogomes.nl)
  useEffect(() => {
    let lastY = window.scrollY;
    let accDelta = 0;

    const onScroll = () => {
      const y = window.scrollY;
      const dy = y - lastY;
      lastY = y;

      setPastTop(y > 48);

      const safeTopZone = Math.min(window.innerHeight * 0.55, 420);
      if (y <= safeTopZone) {
        accDelta = 0;
        setChromeHidden(false);
        return;
      }

      if (dy > 0) {
        accDelta = accDelta > 0 ? accDelta + dy : dy;
        if (accDelta >= 16) {
          setChromeHidden(true);
        }
      } else if (dy < 0) {
        accDelta = accDelta < 0 ? accDelta + dy : dy;
        if (accDelta <= -10) {
          setChromeHidden(false);
        }
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const effectiveHidden = chromeHidden && !menuOpen;

  const formatTimecode = (sec: number) => {
    const m = String(Math.floor(sec / 60)).padStart(2, "0");
    const s = String(sec % 60).padStart(2, "0");
    return `00:00:${m}:${s}`;
  };

  const handleNavClick = (selector: string) => {
    onHoverSound?.();
    setMenuOpen(false);
    setChromeHidden(false);
    onNavigate(selector);
  };

  return (
    <>
      {/* Top & Bottom Chrome Scrims (fade in cleanly when scrolling past hero top) */}
      <div
        className={`v3-chrome-scrim v3-chrome-scrim--top ${
          lightTheme && !menuOpen ? "is-light" : ""
        } ${pastTop ? "is-visible" : ""} ${effectiveHidden ? "is-hidden" : ""}`}
        aria-hidden="true"
      />
      <div
        className={`v3-chrome-scrim v3-chrome-scrim--bottom ${
          lightTheme && !menuOpen ? "is-light" : ""
        } ${pastTop ? "is-visible" : ""} ${effectiveHidden ? "is-hidden" : ""}`}
        aria-hidden="true"
      />

      {/* Fixed Technical HUD Frame + Rulers + Corner Crosses */}
      <div
        className={`pointer-events-none fixed inset-0 z-30 ${
          lightTheme && !menuOpen ? "v3-hud-light" : ""
        }`}
        aria-hidden="true"
      >
        <div
          className={`absolute inset-2.5 border transition-colors duration-300 sm:inset-5 ${
            lightTheme && !menuOpen
              ? "border-[rgba(4,3,6,0.14)]"
              : "border-[rgba(237,236,241,0.12)]"
          }`}
        />
        <div className="v3-hud-ruler-top absolute top-2.5 right-10 left-10 h-1.5 opacity-60 sm:top-5 sm:right-14 sm:left-14" />
        <div className="v3-hud-ruler-left absolute top-14 bottom-14 left-2.5 hidden w-1.5 opacity-55 sm:left-5 md:block" />

        {[
          "top-1.5 left-1.5 sm:top-4 sm:left-4",
          "top-1.5 right-1.5 sm:top-4 sm:right-4",
          "bottom-1.5 left-1.5 sm:bottom-4 sm:left-4",
          "bottom-1.5 right-1.5 sm:bottom-4 sm:right-4",
        ].map((pos, idx) => (
          <span
            key={idx}
            className={`v3-mono absolute text-[11px] leading-none transition-colors duration-300 ${
              lightTheme && !menuOpen
                ? "text-[#040306]/45"
                : "text-[#EDECF1]/45"
            } ${pos}`}
          >
            +
          </span>
        ))}
      </div>

      {/* Top Navigation Bar (exact diegogomes.nl style, hide-on-scroll-down, rotating logo square, sweeping underlines) */}
      <header
        className={`v3-nav pointer-events-none fixed inset-x-0 top-0 z-50 px-6 pt-5 sm:px-11 sm:pt-8 ${
          effectiveHidden ? "is-hidden" : ""
        } ${
          lightTheme && !menuOpen ? "text-[#040306]/85" : "text-[#EDECF1]/85"
        }`}
      >
        <div className="flex w-full items-center justify-between gap-4">
          {/* Logo Mark: TV + rotating square accent (.nav-mark .sq) */}
          <button
            type="button"
            onClick={() => handleNavClick("#hero")}
            data-cursor="Top"
            data-magnetic="0.18"
            className={`v3-nav-logo pointer-events-auto inline-flex items-center gap-3 transition-colors duration-300 ${
              lightTheme && !menuOpen ? "text-[#040306]" : "text-[#EDECF1]"
            }`}
            aria-label="Thanh Vinh, back to top"
          >
            <span className="v3-nav-mark" aria-hidden="true">
              TV
              <i className="v3-nav-sq" />
            </span>
          </button>

          {/* Right-aligned Nav Links + Tools Cluster */}
          <div className="v3-mono flex items-center gap-5 text-[11px] tracking-[0.12em] uppercase lg:gap-8">
            <nav
              aria-label="Primary navigation"
              className="hidden items-center gap-6 md:flex lg:gap-8"
            >
              {NAV_ITEMS.map((item) => {
                const isActive = activeChapter.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.href)}
                    aria-current={isActive ? "true" : undefined}
                    data-cursor="Go"
                    className={`v3-nav-link v3-flip-trigger pointer-events-auto transition-colors duration-300 ${
                      isActive
                        ? lightTheme && !menuOpen
                          ? "text-[#040306]"
                          : "text-[#EDECF1]"
                        : lightTheme && !menuOpen
                          ? "text-[#040306]/75 hover:text-[#040306]"
                          : "text-[#EDECF1]/80 hover:text-[#EDECF1]"
                    }`}
                  >
                    <FlipText
                      text={item.label}
                      backClassName={
                        lightTheme && !menuOpen
                          ? "text-[#5B3FE8]"
                          : "text-[#B4A1FB]"
                      }
                    />
                  </button>
                );
              })}

              <a
                href="/cv-nguyen-thanh-vinh.pdf"
                target="_blank"
                rel="noreferrer"
                data-cursor="PDF"
                className={`v3-nav-link v3-flip-trigger pointer-events-auto transition-colors duration-300 ${
                  lightTheme && !menuOpen
                    ? "text-[#040306]/85 hover:text-[#040306]"
                    : "text-[#EDECF1]/85 hover:text-[#EDECF1]"
                }`}
              >
                <FlipText
                  text="Résumé"
                  backClassName={
                    lightTheme && !menuOpen
                      ? "text-[#5B3FE8]"
                      : "text-[#B4A1FB]"
                  }
                />
              </a>
            </nav>

            {/* Tools: Play Film / Intro + Equalizer Sound Toggle + Mobile 2-bar Burger */}
            <div className="flex items-center gap-5 lg:gap-7">
              <button
                type="button"
                onClick={() => {
                  onHoverSound?.();
                  setMenuOpen(false);
                  onReplayIntro();
                }}
                data-cursor="Film"
                data-magnetic="0.14"
                aria-label="Watch the intro film"
                className={`v3-nav-film v3-flip-trigger pointer-events-auto hidden items-center gap-2.5 py-1.5 transition-colors duration-300 sm:inline-flex ${
                  lightTheme && !menuOpen
                    ? "text-[#040306]/85 hover:text-[#040306]"
                    : "text-[#EDECF1]/85 hover:text-[#EDECF1]"
                }`}
              >
                <i className="v3-play-tri" aria-hidden="true" />
                <FlipText
                  text="Film"
                  backClassName={
                    lightTheme && !menuOpen
                      ? "text-[#5B3FE8]"
                      : "text-[#B4A1FB]"
                  }
                />
              </button>

              <button
                type="button"
                data-sound-toggle=""
                onClick={onToggleSound}
                aria-pressed={soundOn}
                aria-label={
                  soundOn
                    ? "Sound on. Turn sound off"
                    : "Sound off. Turn sound on"
                }
                data-cursor={soundOn ? "Sound off" : "Sound on"}
                data-magnetic="0.14"
                className={`pointer-events-auto inline-flex items-center gap-2.5 py-1.5 transition-colors duration-300 ${
                  lightTheme && !menuOpen
                    ? "text-[#040306]/85 hover:text-[#040306]"
                    : "text-[#EDECF1]/85 hover:text-[#EDECF1]"
                }`}
              >
                <span
                  className={`v3-hs-bars ${soundOn ? "is-on" : ""}`}
                  aria-hidden="true"
                >
                  <i />
                  <i />
                  <i />
                  <i />
                </span>
                <span className="hidden sm:inline">
                  {soundOn ? "Sound on" : "Sound off"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onHoverSound?.();
                  setMenuOpen((v) => !v);
                }}
                aria-expanded={menuOpen}
                aria-controls="v3-mobile-menu"
                className={`pointer-events-auto inline-flex items-center gap-2.5 py-2 md:hidden ${
                  lightTheme && !menuOpen ? "text-[#040306]" : "text-[#EDECF1]"
                }`}
              >
                <span>{menuOpen ? "Close" : "Menu"}</span>
                <span
                  className={`v3-burger ${menuOpen ? "is-open" : ""}`}
                  aria-hidden="true"
                >
                  <i />
                  <i />
                </span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Fullscreen Mobile Index Drawer (curved dark backdrop matching diegogomes.nl .menu) */}
      {menuOpen && (
        <div
          id="v3-mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation index"
          className="fixed inset-0 z-40 grid items-end overflow-hidden px-6 pt-24 pb-10 text-[#EDECF1] md:hidden"
        >
          <div
            className="v3-menu-bg-anim pointer-events-none absolute top-0 -right-[15%] -left-[15%] h-[122%] rounded-b-[50%_22vh] bg-[#0C0815]"
            aria-hidden="true"
          />

          <div className="relative z-10 flex w-full flex-col">
            <p className="v3-mono mb-4 text-[11px] tracking-[0.2em] text-[#A4A2A9]/75 uppercase">
              Index
            </p>
            <ol className="grid">
              {NAV_ITEMS.map((item, idx) => (
                <li
                  key={item.id}
                  className={`border-b border-[#EDECF1]/14 ${
                    idx === 0 ? "border-t" : ""
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleNavClick(item.href)}
                    className="flex w-full items-baseline gap-4 py-3 text-left transition active:text-[#B4A1FB]"
                  >
                    <span className="v3-mono w-[3ch] text-[11px] text-[#A4A2A9]/70">
                      {item.num}
                    </span>
                    <b className="text-[clamp(2.2rem,11vw,4.8rem)] leading-[0.9] font-black tracking-[-0.035em] uppercase">
                      {item.label}
                    </b>
                  </button>
                </li>
              ))}

              <li className="border-b border-[#EDECF1]/14">
                <button
                  type="button"
                  onClick={() => {
                    onHoverSound?.();
                    setMenuOpen(false);
                    onReplayIntro();
                  }}
                  className="flex w-full items-baseline gap-4 py-3 text-left text-[#B4A1FB] transition active:text-[#EDECF1]"
                >
                  <span className="v3-mono w-[3ch] text-[11px] text-[#A4A2A9]/70">
                    01
                  </span>
                  <b className="text-[clamp(1.8rem,8.4vw,3.6rem)] leading-[0.9] font-black tracking-[-0.035em] whitespace-nowrap uppercase">
                    Watch the film
                  </b>
                </button>
              </li>
            </ol>

            <div className="v3-mono mt-6 flex flex-wrap items-center justify-between gap-4 text-[11px] tracking-[0.06em] text-[#A4A2A9]">
              <a
                href={`mailto:${CONTACT_DATA.email}`}
                className="truncate transition hover:text-[#EDECF1]"
              >
                {CONTACT_DATA.email}
              </a>
              <span className="flex items-center gap-5 uppercase">
                <a
                  href="https://github.com/thzinhIT"
                  target="_blank"
                  rel="noreferrer"
                  className="transition hover:text-[#EDECF1]"
                >
                  GH
                </a>
                <a
                  href="https://www.linkedin.com/in/thanh-vinh-dev/"
                  target="_blank"
                  rel="noreferrer"
                  className="transition hover:text-[#EDECF1]"
                >
                  IN
                </a>
                <a
                  href="/cv-nguyen-thanh-vinh.pdf"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#B4A1FB]"
                >
                  CV
                </a>
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Fixed Bottom HUD Bar (synced with top nav hide/reveal + full-width 1px/3px progress track) */}
      <div
        className="pointer-events-none fixed inset-x-0 bottom-0 z-30 px-6 pb-[calc(18px+env(safe-area-inset-bottom,0px))] sm:px-11 sm:pb-[calc(30px+env(safe-area-inset-bottom,0px))]"
        aria-hidden="true"
      >
        <div
          className={`v3-mono grid grid-cols-[auto_1fr] items-end gap-x-[2.2vw] text-[10.5px] tracking-[0.1em] uppercase tabular-nums transition-colors duration-300 sm:grid-cols-[auto_1fr_auto] sm:text-[11px] ${
            lightTheme && !menuOpen
              ? "text-[#040306]/85"
              : "text-[#EDECF1]/85"
          }`}
        >
          <span
            className={`whitespace-nowrap transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              effectiveHidden
                ? "translate-y-2.5 opacity-0"
                : "translate-y-0 opacity-100"
            }`}
          >
            {formatTimecode(elapsedSec)}
          </span>

          <span
            className={`inline-flex items-baseline justify-self-end gap-2 transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:justify-self-start ${
              effectiveHidden
                ? "translate-y-2.5 opacity-0"
                : "translate-y-0 opacity-75"
            }`}
          >
            <span>{activeChapter.num}</span>
            <span>/ {String(V3_CHAPTERS.length).padStart(2, "0")} —</span>
            <span>{activeChapter.name}</span>
          </span>

          <span
            className={`hidden justify-self-end whitespace-nowrap transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:inline ${
              effectiveHidden
                ? "translate-y-2.5 opacity-0"
                : "translate-y-0 opacity-100"
            }`}
          >
            SGN 10.82N 106.62E
          </span>

          {/* Full-width progress bar spanning across Row 2 (1px hairline track + 3px fill bar) */}
          <span
            className={`relative col-span-full row-start-2 mt-2 block h-[3px] w-full transition-opacity duration-300 ${
              effectiveHidden ? "opacity-0" : "opacity-100"
            }`}
          >
            <span
              className={`absolute inset-x-0 bottom-0 h-px transition-colors duration-300 ${
                lightTheme && !menuOpen ? "bg-[#040306]/24" : "bg-[#EDECF1]/24"
              }`}
            />
            <i
              style={{
                transform: `scaleX(${Math.max(0, Math.min(1, scrollProgress)).toFixed(4)})`,
              }}
              className={`absolute bottom-0 left-0 block h-[3px] w-full origin-left will-change-transform transition-colors duration-300 ${
                lightTheme && !menuOpen ? "bg-[#040306]" : "bg-[#EDECF1]"
              }`}
            />
          </span>
        </div>
      </div>
    </>
  );
}
