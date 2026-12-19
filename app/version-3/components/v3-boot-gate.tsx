export interface V3BootGateProps {
  scriptContent: string;
}

export function V3BootGate({ scriptContent }: V3BootGateProps) {
  return (
    <>
      <div
        id="v3-boot-gate"
        className="v3-boot-gate"
        role="dialog"
        aria-modal="true"
        aria-label="Loading portfolio intro"
        data-lenis-prevent=""
      >
        <span className="sr-only" role="status">
          Loading portfolio intro
        </span>
        {/* Background Architectural Grid + Atmosphere */}
        <div
          className="v3-bg-grid pointer-events-none absolute inset-0"
          aria-hidden="true"
        />
        <div
          className="v3-intro-radial pointer-events-none absolute inset-0"
          aria-hidden="true"
        />
        <div
          className="v3-intro-vignette pointer-events-none absolute inset-0 z-30"
          aria-hidden="true"
        />

        {/* Center Stage: Beat-1-aligned Dashed Guides + Figma Bounding Box */}
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
          <div className="absolute inset-0" aria-hidden="true">
            <div className="v3-intro-guide-h top-[calc(50%-62px)] sm:top-[calc(50%-68px)]" />
            <div className="v3-intro-guide-h top-[calc(50%+62px)] sm:top-[calc(50%+68px)]" />
          </div>
          <div className="absolute inset-0" aria-hidden="true">
            <div className="v3-intro-guide-v left-[calc(50%-92px)] sm:left-[calc(50%-110px)]" />
            <div className="v3-intro-guide-v left-[calc(50%+92px)] sm:left-[calc(50%+110px)]" />
          </div>

          <div className="relative flex h-[124px] w-[184px] flex-col items-center justify-center gap-3 border border-[#EDECF1]/75 bg-[#040306]/40 px-4 sm:h-[136px] sm:w-[220px]">
            <span className="v3-mono absolute -top-6 left-0 whitespace-nowrap text-[10px] tracking-[0.14em] text-[#A4A2A9]">
              Text / Hero — Satoshi Black
            </span>

            <i className="v3-intro-handle -top-1 -left-1" aria-hidden="true" />
            <i className="v3-intro-handle -top-1 -right-1" aria-hidden="true" />
            <i
              className="v3-intro-handle -bottom-1 -left-1"
              aria-hidden="true"
            />
            <i
              className="v3-intro-handle -right-1 -bottom-1"
              aria-hidden="true"
            />

            <div className="flex items-center gap-2.5">
              <span className="v3-intro-caret !h-5" aria-hidden="true" />
              <div className="v3-mono flex items-baseline gap-2 text-[10.5px] tracking-[0.16em] text-[#EDECF1] uppercase tabular-nums">
                <span className="text-[#A4A2A9]">LOADING</span>
                <span
                  id="v3-boot-pct"
                  suppressHydrationWarning
                  className="text-[#EDECF1]"
                >
                  00%
                </span>
              </div>
            </div>

            <div
              className="h-[2px] w-full overflow-hidden bg-[#EDECF1]/14"
              aria-hidden="true"
            >
              <div
                id="v3-boot-bar"
                suppressHydrationWarning
                style={{ transform: "scaleX(0)" }}
                className="h-full w-full origin-left bg-[#B4A1FB] will-change-transform"
              />
            </div>

            <span
              id="v3-boot-dims"
              suppressHydrationWarning
              className="v3-mono absolute -bottom-7 left-1/2 -translate-x-1/2 whitespace-nowrap bg-[#EDECF1]/10 px-2 py-0.5 text-[10px] tracking-[0.16em] text-[#EDECF1]"
            >
              W 184 × H 120
            </span>
          </div>
        </div>

        {/* Outer HUD Chrome (matches V3Intro dark-mode HUD coordinates pixel-for-pixel) */}
        <div className="pointer-events-none absolute inset-0 z-40 flex flex-col justify-between px-6 pt-5 pb-[calc(18px+env(safe-area-inset-bottom,0px))] text-[#EDECF1] sm:px-11 sm:pt-8 sm:pb-[calc(30px+env(safe-area-inset-bottom,0px))]">
          {/* Top Row */}
          <div className="v3-mono flex items-center justify-between text-[10px] tracking-[0.18em] uppercase sm:text-[11px]">
            <span className="text-[#A4A2A9]">TV-2026 / PORTFOLIO V3.0</span>
            <span className="text-[#EDECF1]/85">
              <span className="text-[#B4A1FB]">00</span> / 08 — READYING
            </span>
          </div>

          {/* Bottom Row: Interactive Skip Control + Telemetry Footer */}
          <div className="flex flex-col gap-3">
            <div className="v3-mono pointer-events-auto flex items-center justify-end gap-3 text-[10px] tracking-[0.16em] uppercase sm:text-[11px]">
              <button
                type="button"
                data-v3-boot-skip=""
                className="inline-flex items-center gap-1.5 border border-[#EDECF1]/30 bg-[#040306]/75 px-3.5 py-1.5 text-[#EDECF1] backdrop-blur-sm transition hover:border-[#B4A1FB] hover:text-[#B4A1FB]"
              >
                <span>Skip intro</span>
                <span aria-hidden="true">&rarr;</span>
              </button>
            </div>

            <div className="v3-mono grid grid-cols-[auto_1fr] items-end gap-x-[2.2vw] text-[10.5px] tracking-[0.1em] text-[#EDECF1]/85 uppercase tabular-nums sm:grid-cols-[auto_1fr_auto] sm:text-[11px]">
              <span className="whitespace-nowrap">00:00:00:00</span>

              <span className="justify-self-end text-[10px] text-[#A4A2A9]/75 sm:justify-self-start">
                ESC / SPACE TO SKIP
              </span>

              <span className="hidden justify-self-end whitespace-nowrap sm:inline">
                SGN 10.82N 106.62E
              </span>

              <span
                className="relative col-span-full row-start-2 mt-2 block h-[3px] w-full"
                aria-hidden="true"
              >
                <span className="absolute inset-x-0 bottom-0 h-px bg-[#EDECF1]/24" />
                <div
                  id="v3-boot-rail"
                  suppressHydrationWarning
                  style={{ transform: "scaleX(0)" }}
                  className="absolute bottom-0 left-0 h-[3px] w-full origin-left bg-[#B4A1FB] will-change-transform"
                />
              </span>
            </div>
          </div>
        </div>
      </div>

      <script dangerouslySetInnerHTML={{ __html: scriptContent }} />
    </>
  );
}
