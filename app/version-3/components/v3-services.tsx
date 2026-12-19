"use client";

import { Fragment, useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  SiAngular,
  SiFigma,
  SiGit,
  SiGooglegemini,
  SiGreensock,
  SiNextdotjs,
  SiReact,
  SiReactquery,
  SiSocketdotio,
  SiTailwindcss,
  SiThreedotjs,
  SiTypescript,
  SiVercel,
} from "@icons-pack/react-simple-icons";
import { soundEngine } from "@/app/version-2/components/audio-engine";
import { V3_SERVICES } from "../data/v3-data";
import { SplitTextReveal } from "./v3-text-fx";

gsap.registerPlugin(ScrollTrigger);

interface V3ServicesProps {
  onHoverSound?: () => void;
  onOpenCase?: (slug: string) => void;
}

interface TrailCardSpec {
  badge: string;
  title: string;
  metric: string;
  tint: string;
  img?: string;
  imgMode?: "cover" | "contain";
}

const SERVICE_TRAILS: Array<{ tall?: boolean; cards: TrailCardSpec[] }> = [
  // 01 · YouMed (5 cards: 1 official logo + 4 real YouMed screens)
  {
    cards: [
      {
        badge: "FIG. 01 · BRAND MARK",
        title: "YouMed",
        metric: "< 1.1s FCP",
        tint: "#B4A1FB",
        img: "/logo-ym.svg",
        imgMode: "contain",
      },
      {
        badge: "NEXT.JS · TRIAGE",
        title: "Home & Search",
        metric: "98 LIGHTHOUSE",
        tint: "#B4A1FB",
        img: "/work/youmed-1.png",
        imgMode: "cover",
      },
      {
        badge: "HOSPITAL QUEUE",
        title: "Booking Flow",
        metric: "OFFICIAL SLOTS",
        tint: "#8CE9FF",
        img: "/work/youmed-2.png",
        imgMode: "cover",
      },
      {
        badge: "TELEMEDICINE",
        title: "Video Consult",
        metric: "LIVE 2-WAY",
        tint: "#C6B7FF",
        img: "/work/youmed-4.png",
        imgMode: "cover",
      },
      {
        badge: "HEALTH STORE",
        title: "Pharmacy Hub",
        metric: "100% TS",
        tint: "#D8B4FE",
        img: "/work/youmed-5.png",
        imgMode: "cover",
      },
    ],
  },
  // 02 · Doctor Workspace (5 cards: 1 official logo + 4 real clinical console screens)
  {
    cards: [
      {
        badge: "FIG. 02 · BRAND MARK",
        title: "Doctor Workspace",
        metric: "0ms SWITCH",
        tint: "#8CE9FF",
        img: "/logo-DW.svg",
        imgMode: "contain",
      },
      {
        badge: "CLINICAL SAAS",
        title: "Overview Charts",
        metric: "LIVE ANALYTICS",
        tint: "#8CE9FF",
        img: "/work/dw-show-1.png",
        imgMode: "cover",
      },
      {
        badge: "EMR RECORDS",
        title: "Patient Records",
        metric: "MULTI-ROLE",
        tint: "#B4A1FB",
        img: "/work/dw-show-2.png",
        imgMode: "cover",
      },
      {
        badge: "SCHEDULING",
        title: "Clinic Calendar",
        metric: "REAL-TIME",
        tint: "#A5F3FC",
        img: "/work/dw-show-3.png",
        imgMode: "cover",
      },
      {
        badge: "DIAGNOSTICS",
        title: "EMR & Lab PDF",
        metric: "ZERO RELOAD",
        tint: "#C6B7FF",
        img: "/work/dw-show-4.png",
        imgMode: "cover",
      },
    ],
  },
  // 03 · Y360 (5 cards: 1 official logo + 4 real Y360 mobile & web screens, tall 9:16)
  {
    tall: true,
    cards: [
      {
        badge: "FIG. 03 · BRAND MARK",
        title: "Y360 Platform",
        metric: "2-WAY RTC",
        tint: "#C6B7FF",
        img: "/work/y360/y360-logo.png",
        imgMode: "contain",
      },
      {
        badge: "MOBILE LMS",
        title: "Pharmacist App",
        metric: "Y360.VN",
        tint: "#C6B7FF",
        img: "/work/y360/y360-gal-13.png",
        imgMode: "cover",
      },
      {
        badge: "CME COURSES",
        title: "Accredited LMS",
        metric: "INTERACTIVE",
        tint: "#8CE9FF",
        img: "/work/y360/y360-gal-14.png",
        imgMode: "cover",
      },
      {
        badge: "TELEHEALTH",
        title: "Doctor Consult",
        metric: "VIDEO / VOICE",
        tint: "#D8B4FE",
        img: "/work/y360/y360-gal-15.png",
        imgMode: "cover",
      },
      {
        badge: "WEB PORTAL",
        title: "Y360 Web LMS",
        metric: "REACT + TS",
        tint: "#B4A1FB",
        img: "/work/y360/y360-web-1.png",
        imgMode: "cover",
      },
    ],
  },
  // 04 · KCB Portal (5 cards: 1 official MOH logo + 4 real thongtinkcb.gov.vn screens)
  {
    cards: [
      {
        badge: "FIG. 04 · MOH EMBLEM",
        title: "KCB Portal",
        metric: "63+ PROVINCES",
        tint: "#A5F3FC",
        img: "/work/kcb/moh-logo.svg",
        imgMode: "contain",
      },
      {
        badge: "GOVTECH · MOH",
        title: "Facility Search",
        metric: "RXJS STREAMS",
        tint: "#A5F3FC",
        img: "/work/kcb/kcb-screen-1.png",
        imgMode: "cover",
      },
      {
        badge: "DIRECTORY & MAP",
        title: "Nearby Clinics",
        metric: "PRIMENG UI",
        tint: "#8CE9FF",
        img: "/work/kcb/kcb-screen-2.png",
        imgMode: "cover",
      },
      {
        badge: "PUBLIC HEALTH",
        title: "MOH Newsroom",
        metric: "VERIFIED DATA",
        tint: "#B4A1FB",
        img: "/work/kcb/kcb-screen-3.png",
        imgMode: "cover",
      },
      {
        badge: "AUTH PORTAL",
        title: "Facility Login",
        metric: "ANGULAR",
        tint: "#C6B7FF",
        img: "/work/kcb/kcb-screen-4.png",
        imgMode: "cover",
      },
    ],
  },
];

const STACK_ITEMS = [
  { name: "Next.js", Icon: SiNextdotjs },
  { name: "React 19", Icon: SiReact },
  { name: "TypeScript", Icon: SiTypescript },
  { name: "Tailwind", Icon: SiTailwindcss },
  { name: "Angular", Icon: SiAngular },
  { name: "TanStack", Icon: SiReactquery },
  { name: "GSAP", Icon: SiGreensock },
  { name: "Three.js", Icon: SiThreedotjs },
  { name: "Socket.io", Icon: SiSocketdotio },
  { name: "Gemini AI", Icon: SiGooglegemini },
  { name: "Figma", Icon: SiFigma },
  { name: "Vercel", Icon: SiVercel },
  { name: "Git", Icon: SiGit },
];

const INTRO_COPY =
  "I architect fast web apps, clinical consoles, real-time flows and expressive motion — everything a modern product needs to feel effortless and ship at speed.";

function SlotRollTitle({ text }: { text: string }) {
  let charIdx = 0;
  const tokens = text.split(/(\s+)/);
  return (
    <span className="svc-t-in" aria-label={text}>
      {tokens.map((token, tIdx) => {
        if (!token) return null;
        if (/^\s+$/.test(token)) {
          return <Fragment key={`sp-${tIdx}`}> </Fragment>;
        }
        return (
          <span key={`w-${tIdx}`} className="svc-ch-w" aria-hidden="true">
            {Array.from(token).map((ch, cIdx) => {
              const i = charIdx++;
              return (
                <span
                  key={`${ch}-${cIdx}`}
                  className="svc-ch"
                  style={{ ["--i" as string]: i }}
                >
                  <span>{ch}</span>
                  <span className="svc-ch-b">{ch}</span>
                </span>
              );
            })}
          </span>
        );
      })}
    </span>
  );
}

function buildTrailCardDom(spec: TrailCardSpec, tall?: boolean) {
  const el = document.createElement("div");
  el.className = `svc-trail-i${tall ? " svc-trail-i--tall" : ""}`;

  const bg = document.createElement("div");
  bg.style.cssText = `position:absolute;inset:0;background:radial-gradient(circle at 30% 20%, ${spec.tint}33, #090612 72%);`;
  el.appendChild(bg);

  const grid = document.createElement("div");
  grid.style.cssText =
    "position:absolute;inset:0;background-image:linear-gradient(to right,rgba(237,236,241,0.06) 1px,transparent 1px),linear-gradient(to bottom,rgba(237,236,241,0.06) 1px,transparent 1px);background-size:24px 24px;";
  el.appendChild(grid);

  if (spec.img) {
    const isLogo = spec.imgMode === "contain";
    const imgWrap = document.createElement("div");
    imgWrap.style.cssText = isLogo
      ? "position:absolute;left:12%;right:12%;top:22%;bottom:30%;display:flex;align-items:center;justify-content:center;padding:14px 16px;border-radius:10px;background:rgba(246,244,241,0.96);box-shadow:0 14px 32px rgba(0,0,0,0.45);"
      : "position:absolute;inset:0;opacity:0.92;";
    const img = document.createElement("img");
    img.src = spec.img;
    img.alt = "";
    img.decoding = "async";
    img.style.cssText = isLogo
      ? "max-width:100%;max-height:100%;object-fit:contain;display:block;"
      : "width:100%;height:100%;object-fit:cover;object-position:50% 0%;display:block;";
    imgWrap.appendChild(img);
    el.appendChild(imgWrap);
  }

  const overlay = document.createElement("div");
  overlay.style.cssText =
    spec.imgMode === "contain"
      ? "position:absolute;inset:0;display:flex;flex-direction:column;justify-content:space-between;padding:12px;background:linear-gradient(180deg,rgba(4,3,6,0.38) 0%,transparent 30%,transparent 65%,rgba(4,3,6,0.88) 100%);"
      : "position:absolute;inset:0;display:flex;flex-direction:column;justify-content:space-between;padding:12px;background:linear-gradient(180deg,rgba(4,3,6,0.68) 0%,rgba(4,3,6,0.06) 26%,rgba(4,3,6,0.08) 58%,rgba(4,3,6,0.92) 100%);";

  const top = document.createElement("span");
  top.className = "v3-mono";
  top.textContent = spec.badge;
  top.style.cssText = `font-size:9px;letter-spacing:0.14em;color:${spec.tint};text-transform:uppercase;`;

  const bottom = document.createElement("div");
  const metric = document.createElement("div");
  metric.className = "v3-mono";
  metric.textContent = spec.metric;
  metric.style.cssText =
    "font-size:10px;letter-spacing:0.12em;color:rgba(237,236,241,0.72);margin-bottom:2px;";

  const title = document.createElement("div");
  title.textContent = spec.title;
  title.style.cssText =
    "font-size:15px;font-weight:800;line-height:1.1;letter-spacing:-0.02em;color:#EDECF1;text-transform:uppercase;";

  bottom.append(metric, title);
  overlay.append(top, bottom);
  el.appendChild(overlay);

  return el;
}

export function V3Services({ onHoverSound, onOpenCase }: V3ServicesProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const introRef = useRef<HTMLParagraphElement | null>(null);
  const listRef = useRef<HTMLOListElement | null>(null);
  const loopViewRef = useRef<HTMLDivElement | null>(null);
  const loopTrackRef = useRef<HTMLDivElement | null>(null);

  // 1. Scroll-scrubbed word highlight on intro copy (0.2 -> 1.0 opacity)
  useEffect(() => {
    const intro = introRef.current;
    if (!intro) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const words = Array.from(intro.querySelectorAll<HTMLElement>(".svc-hl-w"));
    if (!words.length) return;

    const prevOp = new Array<number>(words.length).fill(-1);
    let inView = false;

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
      },
      { rootMargin: "20% 0px" }
    );
    io.observe(intro);

    const update = () => {
      if (!inView) return;
      const rect = intro.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const midY = rect.top + rect.height * 0.5;
      const startY = vh * 0.92;
      const endY = vh * 0.54;
      const progress =
        Math.min(1, Math.max(0, (startY - midY) / Math.max(1, startY - endY))) *
        (words.length + 2);

      for (let i = 0; i < words.length; i++) {
        const op =
          Math.round((0.2 + 0.8 * Math.min(1, Math.max(0, progress - i))) * 100) /
          100;
        if (op !== prevOp[i]) {
          prevOp[i] = op;
          words[i].style.opacity = String(op);
        }
      }
    };

    gsap.ticker.add(update);
    update();

    return () => {
      gsap.ticker.remove(update);
      io.disconnect();
    };
  }, []);

  // 2. Batch row reveal + Directional Curtain Fill (--fo) + Mouse Floating Trail
  useEffect(() => {
    const section = sectionRef.current;
    const list = listRef.current;
    if (!section || !list) return;

    const rows = Array.from(list.querySelectorAll<HTMLLIElement>(".svc"));
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const finePointer = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;

    const ctx = gsap.context(() => {
      if (!reduced) {
        gsap.set(rows, { opacity: 0, y: 40 });
        ScrollTrigger.batch(rows, {
          start: "top 92%",
          onEnter: (batch) =>
            gsap.to(batch, {
              opacity: 1,
              y: 0,
              duration: 1,
              ease: "expo.out",
              stagger: 0.08,
              overwrite: true,
            }),
        });
      }
    }, section);

    if (!finePointer || reduced) {
      return () => {
        ctx.revert();
      };
    }

    // Preload trail images when approaching section
    const preloadIo = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          preloadIo.disconnect();
          SERVICE_TRAILS.forEach((group) => {
            group.cards.forEach((c) => {
              if (!c.img) return;
              const img = new Image();
              img.decoding = "async";
              img.src = c.img;
            });
          });
        }
      },
      { rootMargin: "100% 0px" }
    );
    preloadIo.observe(list);

    // Fixed floating trail layer on document.body
    const trailLayer = document.createElement("div");
    trailLayer.className = "svc-trail";
    trailLayer.setAttribute("aria-hidden", "true");
    document.body.appendChild(trailLayer);

    let dropCount = 0;
    const rowDropCounts = SERVICE_TRAILS.map(() => 0);
    let lastDropX = -999;
    let lastDropY = -999;
    let ptrX = -1;
    let ptrY = -1;
    let activeRow: HTMLLIElement | null = null;
    let rafId = 0;

    const spawnTrail = (rowIdx: number, dx: number) => {
      const safeRowIdx =
        rowIdx >= 0 && rowIdx < SERVICE_TRAILS.length ? rowIdx : 0;
      const group = SERVICE_TRAILS[safeRowIdx];
      const cardIdx = rowDropCounts[safeRowIdx] % group.cards.length;
      rowDropCounts[safeRowIdx] += 1;
      const spec = group.cards[cardIdx];
      soundEngine.playDrop(dropCount);
      dropCount += 1;

      const card = buildTrailCardDom(spec, group.tall);
      trailLayer.appendChild(card);

      while (trailLayer.children.length > 7) {
        const oldest = trailLayer.firstElementChild;
        if (!oldest) break;
        gsap.killTweensOf(oldest);
        oldest.remove();
      }

      const w = card.offsetWidth;
      const h = card.offsetHeight;
      const rot =
        Math.max(-12, Math.min(12, dx * 0.08)) + (Math.random() - 0.5) * 8;
      const dir = Math.sign(dx || 1);

      gsap.fromTo(
        card,
        {
          x: ptrX - w / 2,
          y: ptrY - h / 2 + 24,
          rotate: rot * 1.6,
          scale: 0.55,
          opacity: 0,
        },
        {
          y: ptrY - h / 2,
          rotate: rot,
          scale: 1,
          opacity: 1,
          duration: 0.45,
          ease: "expo.out",
        }
      );

      gsap.to(card, {
        opacity: 0,
        scale: 0.6,
        y: ptrY - h / 2 - 54,
        x: ptrX - w / 2 + dir * 40,
        rotate: rot + dir * 14,
        duration: 0.42,
        ease: "power3.in",
        delay: 0.5,
        onComplete: () => card.remove(),
      });
    };

    const setActiveRow = (next: HTMLLIElement | null) => {
      if (next === activeRow) return;
      activeRow?.classList.remove("is-hover");
      activeRow = next;
      list.classList.toggle("has-hover", !!next);
      if (!next) return;
      next.classList.add("is-hover");
      const idx = rows.indexOf(next);
      lastDropX = ptrX;
      lastDropY = ptrY;
      spawnTrail(idx, 0);
    };

    const syncHover = () => {
      rafId = 0;
      if (ptrX < 0) {
        setActiveRow(null);
        return;
      }
      const listRect = list.getBoundingClientRect();
      if (
        ptrX < listRect.left ||
        ptrX > listRect.right ||
        ptrY < listRect.top ||
        ptrY > listRect.bottom
      ) {
        setActiveRow(null);
        return;
      }
      const hit =
        rows.find((row) => {
          const r = row.getBoundingClientRect();
          return ptrY >= r.top && ptrY < r.bottom;
        }) || null;

      if (hit && hit !== activeRow) {
        const r = hit.getBoundingClientRect();
        // Set directional wipe origin: entering from top half -> 0%, bottom half -> 100%
        hit.style.setProperty("--fo", ptrY < r.top + r.height / 2 ? "0%" : "100%");
      }
      setActiveRow(hit);
    };

    const scheduleSync = () => {
      if (!rafId) rafId = requestAnimationFrame(syncHover);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      ptrX = e.clientX;
      ptrY = e.clientY;
      scheduleSync();
      if (activeRow && Math.hypot(ptrX - lastDropX, ptrY - lastDropY) > 120) {
        const dx = ptrX - lastDropX;
        lastDropX = ptrX;
        lastDropY = ptrY;
        spawnTrail(rows.indexOf(activeRow), dx);
      }
    };

    const onClear = () => {
      ptrX = -1;
      scheduleSync();
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", scheduleSync, { passive: true });
    window.addEventListener("blur", onClear);
    document.documentElement.addEventListener("pointerleave", onClear);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", scheduleSync);
      window.removeEventListener("blur", onClear);
      document.documentElement.removeEventListener("pointerleave", onClear);
      preloadIo.disconnect();
      Array.from(trailLayer.children).forEach((c) => gsap.killTweensOf(c));
      trailLayer.remove();
      ctx.revert();
    };
  }, []);

  // 3. Velocity-accelerated infinite stack logo loop (slows on hover, speeds up on scroll)
  useEffect(() => {
    const view = loopViewRef.current;
    const track = loopTrackRef.current;
    if (!view || !track) return;

    const firstList = track.firstElementChild as HTMLElement | null;
    if (!firstList) return;

    let loopWidth = 0;
    let offset = 0;

    const fillClones = () => {
      while (track.children.length > 1) {
        track.lastElementChild?.remove();
      }
      loopWidth = firstList.offsetWidth;
      if (!loopWidth) return;
      const copies = Math.ceil((view.offsetWidth * 2) / loopWidth) + 1;
      for (let i = 1; i < copies; i++) {
        const clone = firstList.cloneNode(true) as HTMLElement;
        clone.setAttribute("aria-hidden", "true");
        track.appendChild(clone);
      }
    };

    fillClones();
    document.fonts?.ready.then(fillClones);

    const onResize = () => {
      fillClones();
      offset = loopWidth ? offset % loopWidth : 0;
    };
    window.addEventListener("resize", onResize);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return () => {
        window.removeEventListener("resize", onResize);
      };
    }

    const baseSpeed = 46;
    const hoverSpeed = 8;
    let curSpeed = baseSpeed;
    let targetSpeed = baseSpeed;
    let inView = false;
    let lastScrollY = window.scrollY;
    let smoothScrollVel = 0;

    const onEnter = () => {
      targetSpeed = hoverSpeed;
    };
    const onLeave = () => {
      targetSpeed = baseSpeed;
    };
    view.addEventListener("pointerenter", onEnter);
    view.addEventListener("pointerleave", onLeave);

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView && !loopWidth) fillClones();
      },
      { rootMargin: "15% 0px" }
    );
    io.observe(view);

    const tick = (_time: number, deltaMs: number) => {
      const dt = Math.min(0.05, deltaMs / 1000);
      const sy = window.scrollY;
      const rawVel = Math.abs(sy - lastScrollY) / Math.max(0.016, dt) / 60;
      lastScrollY = sy;
      smoothScrollVel += (rawVel - smoothScrollVel) * Math.min(1, dt * 8);

      if (!inView || !loopWidth) return;

      const boost = Math.min(10, smoothScrollVel * 0.32) * baseSpeed;
      const desired = targetSpeed === hoverSpeed ? hoverSpeed : targetSpeed + boost;
      curSpeed += (desired - curSpeed) * (1 - Math.exp(-dt * 4));
      offset -= curSpeed * dt;
      if (offset <= -loopWidth) offset += loopWidth;
      track.style.transform = `translate3d(${offset.toFixed(2)}px, 0, 0)`;
    };

    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      io.disconnect();
      view.removeEventListener("pointerenter", onEnter);
      view.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  const introWords = INTRO_COPY.split(" ");

  return (
    <section
      ref={sectionRef}
      id="services"
      aria-labelledby="h-services"
      className="v3-svc-section relative z-10 border-t border-[#EDECF1]/10 bg-transparent"
    >
      <div className="relative z-10">
        {/* 12-Column Editorial Header */}
        <header className="svc-head">
          <div className="svc-head-eyebrow v3-mono flex items-center gap-3 text-[11px] tracking-[0.2em] text-[#A4A2A9] uppercase">
            <span className="border border-[#EDECF1]/20 px-2 py-0.5 text-[#EDECF1]/80">
              06
            </span>
            <span>Services</span>
          </div>

          <h2 id="h-services" className="svc-head-title">
            <SplitTextReveal
              as="span"
              text="What I do"
              mode="chars"
              className="inline"
            />
            <span
              className="ml-2 inline-block size-[0.16em] bg-[#B4A1FB] align-baseline"
              aria-hidden="true"
            />
          </h2>

          <p ref={introRef} className="svc-intro">
            {introWords.map((word, idx) => (
              <Fragment key={`${word}-${idx}`}>
                <span className="svc-hl-w">{word}</span>
                {idx < introWords.length - 1 ? " " : null}
              </Fragment>
            ))}
          </p>
        </header>

        {/* Full-Width 4-Column Interactive Service Rows */}
        <ol ref={listRef} className="svc-list">
          {V3_SERVICES.map((svc) => (
            <li key={svc.id} className="svc">
              <span className="svc-n v3-mono">{svc.num}</span>
              <h3 className="svc-t">
                <SlotRollTitle text={svc.title} />
              </h3>
              <p className="svc-d">{svc.subtitle}</p>
              <p className="svc-tags v3-mono">{svc.tags.join(", ")}</p>
              <i className="svc-i" aria-hidden="true">
                &#8599;
              </i>
              <button
                type="button"
                className="svc-link"
                data-cursor={svc.cursorLabel}
                onClick={() => {
                  onHoverSound?.();
                  onOpenCase?.(svc.caseSlug);
                }}
              >
                <span className="sr-only">
                  {svc.cursorLabel}, an example of {svc.title}
                </span>
              </button>
            </li>
          ))}
        </ol>

        {/* Bottom Stack / Daily Drivers Velocity Logo Loop */}
        <div className="ll" role="group" aria-label="Tools I work with">
          <p className="ll-label v3-mono">
            <span>Stack</span>Daily drivers
          </p>
          <div ref={loopViewRef} className="ll-view">
            <div ref={loopTrackRef} className="ll-track">
              <ul className="ll-list">
                {STACK_ITEMS.map(({ name, Icon }) => (
                  <li key={name}>
                    <span className="ll-icon" aria-hidden="true">
                      <Icon color="currentColor" />
                    </span>
                    <span>{name}</span>
                  </li>
                ))}
                <li>
                  <span className="ll-node" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                  </span>
                  <span>AI workflows</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
