// "use client";

// import { useCallback, useEffect, useMemo, useRef, useState } from "react";
// import gsap from "gsap";
// import { ScrollTrigger } from "gsap/ScrollTrigger";
// import { soundEngine } from "./components/audio-engine";
// import { CaseStudyModal } from "./components/case-study-modal";
// import { Hud } from "./components/hud";
// import { ProjectedSkill, SceneCanvas } from "./components/scene-canvas";
// import { ZoneOverlays } from "./components/zone-overlays";
// import {
//   CASE_STUDIES,
//   HERO_DATA,
//   SKILL_CLUSTERS,
//   TOTAL_METERS,
//   ZONES,
//   ZoneId,
// } from "./data/v2-portfolio";

// gsap.registerPlugin(ScrollTrigger);

// export default function Version2Page() {
//   const scrollTrackRef = useRef<HTMLDivElement | null>(null);
//   const targetMeterRef = useRef<number>(0);
//   const lastZoneIdRef = useRef<ZoneId>("home");

//   const [currentMeter, setCurrentMeter] = useState(0);
//   const [soundEnabled, setSoundEnabled] = useState(false);
//   const [activeClusterId, setActiveClusterId] = useState(SKILL_CLUSTERS[0].id);
//   const [projectedSkills, setProjectedSkills] = useState<ProjectedSkill[]>([]);
//   const [activeWorkSlug, setActiveWorkSlug] = useState<string | null>(null);
//   const [sceneReady, setSceneReady] = useState(false);
//   const [entered, setEntered] = useState(false);
//   const [loadPct, setLoadPct] = useState(25);

//   const activeZone = useMemo(() => {
//     return (
//       ZONES.find(
//         (z) => currentMeter >= z.startMeter && currentMeter < z.endMeter
//       ) ?? ZONES[ZONES.length - 1]
//     );
//   }, [currentMeter]);

//   const activeStudy = useMemo(
//     () => CASE_STUDIES.find((c) => c.slug === activeWorkSlug) ?? null,
//     [activeWorkSlug]
//   );

//   // Preloader progress animation
//   useEffect(() => {
//     if (!sceneReady) {
//       const t = setInterval(() => {
//         setLoadPct((p) => (p < 88 ? p + 9 : p));
//       }, 90);
//       return () => clearInterval(t);
//     }
//     setLoadPct(100);
//   }, [sceneReady]);

//   // Play subtle zone chime when entering a new zone
//   useEffect(() => {
//     if (activeZone.id !== lastZoneIdRef.current) {
//       lastZoneIdRef.current = activeZone.id;
//       if (entered) {
//         soundEngine.playZoneChime();
//       }
//     }
//   }, [activeZone.id, entered]);

//   // GSAP ScrollTrigger driving targetMeterRef
//   useEffect(() => {
//     const track = scrollTrackRef.current;
//     if (!track) return;

//     const trigger = ScrollTrigger.create({
//       trigger: track,
//       start: "top top",
//       end: "bottom bottom",
//       scrub: true,
//       onUpdate: (self) => {
//         targetMeterRef.current = self.progress * TOTAL_METERS;
//       },
//     });

//     return () => {
//       trigger.kill();
//     };
//   }, []);

//   // Hash routing sync (#/work/:slug & #home..#contact)
//   useEffect(() => {
//     const syncFromHash = () => {
//       const hash = window.location.hash;
//       if (hash.startsWith("#/work/")) {
//         const slug = hash.replace("#/work/", "");
//         if (CASE_STUDIES.some((c) => c.slug === slug)) {
//           setActiveWorkSlug(slug);
//         }
//         return;
//       }
//       setActiveWorkSlug(null);
//       const zoneId = hash.replace("#", "") as ZoneId;
//       const found = ZONES.find((z) => z.id === zoneId);
//       if (found) {
//         const maxScroll =
//           document.documentElement.scrollHeight - window.innerHeight;
//         const targetScroll = (found.meter / TOTAL_METERS) * maxScroll;
//         window.scrollTo({ top: targetScroll, behavior: "smooth" });
//       }
//     };

//     syncFromHash();
//     window.addEventListener("hashchange", syncFromHash);
//     return () => window.removeEventListener("hashchange", syncFromHash);
//   }, []);

//   const jumpToMeter = useCallback((meter: number) => {
//     soundEngine.playClick();
//     const maxScroll =
//       document.documentElement.scrollHeight - window.innerHeight;
//     const clamped = Math.max(0, Math.min(TOTAL_METERS, meter));
//     const targetScroll = (clamped / TOTAL_METERS) * maxScroll;
//     window.scrollTo({ top: targetScroll, behavior: "smooth" });
//   }, []);

//   const navigateToZone = useCallback(
//     (zoneId: ZoneId) => {
//       const zone = ZONES.find((z) => z.id === zoneId);
//       if (!zone) return;
//       window.history.replaceState(null, "", `#${zoneId}`);
//       jumpToMeter(zone.meter);
//     },
//     [jumpToMeter]
//   );

//   const handleToggleSound = useCallback(() => {
//     const next = !soundEnabled;
//     setSoundEnabled(next);
//     soundEngine.setEnabled(next);
//     if (next) soundEngine.playClick();
//   }, [soundEnabled]);

//   const handleOpenCaseStudy = useCallback((slug: string) => {
//     soundEngine.playClick();
//     window.history.pushState(null, "", `#/work/${slug}`);
//     setActiveWorkSlug(slug);
//   }, []);

//   const handleCloseCaseStudy = useCallback(() => {
//     soundEngine.playClick();
//     window.history.pushState(null, "", "#work");
//     setActiveWorkSlug(null);
//   }, []);

//   const handleEnter = (withAudio: boolean) => {
//     if (withAudio) {
//       setSoundEnabled(true);
//       soundEngine.setEnabled(true);
//     }
//     setEntered(true);
//   };

//   return (
//     <main className="relative w-full">
//       {/* Scroll Track (drives 000m -> 208m via GSAP ScrollTrigger) */}
//       <div ref={scrollTrackRef} className="h-[850vh] w-full" aria-hidden="true" />

//       {/* 3D WebGL Architectural Walkthrough */}
//       <SceneCanvas
//         targetMeterRef={targetMeterRef}
//         activeClusterId={activeClusterId}
//         onMeterUpdate={setCurrentMeter}
//         onProjectedSkills={setProjectedSkills}
//         onReady={() => setSceneReady(true)}
//       />

//       {/* Persistent HUD */}
//       <Hud
//         currentMeter={currentMeter}
//         activeZone={activeZone}
//         soundEnabled={soundEnabled}
//         onToggleSound={handleToggleSound}
//         onNavigateZone={navigateToZone}
//       />

//       {/* Synchronized Zone Overlays */}
//       <ZoneOverlays
//         currentMeter={currentMeter}
//         activeZone={activeZone}
//         activeClusterId={activeClusterId}
//         projectedSkills={projectedSkills}
//         onSelectCluster={(id) => {
//           soundEngine.playClick();
//           setActiveClusterId(id);
//         }}
//         onNavigateZone={navigateToZone}
//         onJumpToMeter={jumpToMeter}
//         onOpenCaseStudy={handleOpenCaseStudy}
//       />

//       {/* Full-Screen Case Study Modal */}
//       <CaseStudyModal
//         study={activeStudy}
//         onClose={handleCloseCaseStudy}
//         onSelectSlug={handleOpenCaseStudy}
//       />

//       {/* Preloader / Enter Experience Overlay */}
//       {!entered && (
//         <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#070912]/95 px-6 text-center backdrop-blur-xl">
//           <div className="v2-mono text-xs uppercase tracking-[0.25em] text-[#e8b482]">
//             [||] {HERO_DATA.brandName} · Portfolio v2
//           </div>
//           <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-5xl">
//             {HERO_DATA.monolithText}
//           </h1>
//           <p className="mt-2 max-w-md text-sm text-slate-400">
//             An interactive 208m torchlight walkthrough — from moonlit forest to crystal cavern.
//           </p>

//           <div className="mt-8 w-56">
//             <div className="h-[2px] w-full overflow-hidden rounded-full bg-white/15">
//               <div
//                 className="h-full bg-[#e8b482] transition-all duration-200"
//                 style={{ width: `${loadPct}%` }}
//               />
//             </div>
//             <div className="v2-mono mt-2 text-[11px] text-slate-400">
//               {loadPct < 100 ? `LOADING SCENE · ${loadPct}%` : "READY · 208 M"}
//             </div>
//           </div>

//           {loadPct >= 100 && (
//             <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
//               <button
//                 type="button"
//                 onClick={() => handleEnter(true)}
//                 className="rounded-full bg-[#e8b482] px-6 py-2.5 text-xs font-semibold text-[#070912] transition hover:bg-white"
//               >
//                 Enter with Sound ↗
//               </button>
//               <button
//                 type="button"
//                 onClick={() => handleEnter(false)}
//                 className="v2-mono rounded-full border border-white/20 px-5 py-2.5 text-xs text-slate-200 transition hover:border-white"
//               >
//                 Enter muted
//               </button>
//             </div>
//           )}
//         </div>
//       )}
//     </main>
//   );
// }

import React from "react";

const page = () => {
  return <div>Vô xem tùm lum à </div>;
};

export default page;
