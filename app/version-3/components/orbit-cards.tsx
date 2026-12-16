"use client";

import { useEffect, useRef } from "react";
import {
  SiAngular,
  SiGit,
  SiJavascript,
  SiNextdotjs,
  SiReact,
  SiReactquery,
  SiTailwindcss,
  SiTypescript,
} from "@icons-pack/react-simple-icons";

const ORBIT_ITEMS = [
  { name: "React", code: "FIG. 01", Icon: SiReact },
  { name: "Next.js", code: "FIG. 02", Icon: SiNextdotjs },
  { name: "TypeScript", code: "FIG. 03", Icon: SiTypescript },
  { name: "Tailwind", code: "FIG. 04", Icon: SiTailwindcss },
  { name: "Angular", code: "FIG. 05", Icon: SiAngular },
  { name: "TanStack", code: "FIG. 06", Icon: SiReactquery },
  { name: "JavaScript", code: "FIG. 07", Icon: SiJavascript },
  { name: "Git", code: "FIG. 08", Icon: SiGit },
];

export function OrbitCards() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    let rafId = 0;
    let angleOffset = 0.4;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      angleOffset += dt * 0.42; // Smooth continuous circular orbit

      const stage = stageRef.current;
      const width = stage ? stage.clientWidth : 1000;
      const rx = Math.max(135, Math.min(310, width * 0.25));
      const rz = rx * 0.72;
      const ry = Math.max(24, Math.min(44, width * 0.036));

      ORBIT_ITEMS.forEach((_, idx) => {
        const el = cardRefs.current[idx];
        if (!el) return;

        const theta = angleOffset + (idx / ORBIT_ITEMS.length) * Math.PI * 2;
        const x = Math.sin(theta) * rx;
        const z = Math.cos(theta) * rz;
        // Slight tilted orbital plane around the silhouette's head
        const y = Math.sin(theta + 0.65) * ry - Math.cos(theta) * 14;

        const depthNorm = (z / rz + 1) * 0.5; // 0 (back) -> 1 (front)
        const scale = 0.64 + depthNorm * 0.46;
        const opacity = 0.28 + depthNorm * 0.72;
        const rotY = -Math.sin(theta) * 28;
        const rotX = Math.cos(theta) * 10;

        el.style.transform = `translate3d(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px), 0) perspective(700px) rotateY(${rotY.toFixed(1)}deg) rotateX(${rotX.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        // Back half passes behind the silhouette (z-10); front half passes in front (z-25)
        el.style.zIndex = z >= 0 ? "25" : "5";
      });

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <div
      ref={stageRef}
      className="pointer-events-none absolute inset-0"
      aria-hidden="true"
    >
      {/* Orbit pivot centered right around the head of the silhouette */}
      {ORBIT_ITEMS.map(({ name, code, Icon }, idx) => (
        <div
          key={name}
          ref={(el) => {
            cardRefs.current[idx] = el;
          }}
          className="absolute top-[28%] left-1/2 flex h-[78px] w-[72px] flex-col items-center justify-between border border-white/20 bg-[#0d0c13]/95 p-2 shadow-2xl will-change-transform sm:h-[86px] sm:w-[80px] sm:p-2.5"
        >
          <span className="v3-mono self-start text-[8px] text-zinc-500">
            {code}
          </span>
          <Icon className="size-5 text-white sm:size-6" title={name} />
          <span className="v3-mono text-[8px] text-zinc-300 sm:text-[9px]">
            {name}
          </span>
        </div>
      ))}
    </div>
  );
}
