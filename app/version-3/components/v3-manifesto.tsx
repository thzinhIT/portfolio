"use client";

import { Fragment, useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { soundEngine } from "@/app/version-2/components/audio-engine";
import { MANIFESTO_TOOLS } from "../data/v3-data";

gsap.registerPlugin(ScrollTrigger);

interface V3ManifestoProps {
  onLightChange?: (light: boolean) => void;
}

const PROMPT_TEXT = "Anyone can prompt.";
const FAST_TEXT = "AI makes it fast.";
const SCRAMBLE_CHARS = "#%&*+=<>/[]{}_";

// Master timeline timestamps (seconds on virtual 24.85s scrubbed timeline)
const Z = {
  curIn: 3.3,
  marqA: 4.05,
  marqB: 4.75,
  lock: 5.25,
  dbl1: 7.75,
  dbl2: 7.87,
  typeA: 8.2,
  typeI: 8.45,
  enter3: 8.8,
  sel3: 9.05,
  ngc: 9.1,
  typeFrom: 10.75,
  typeTo: 12.05,
  enter4: 12.25,
  l2From: 12.4,
  see: 13.35,
  focusFrom: 13.45,
  focusTo: 14.1,
  lightFrom: 14.25,
  lightTo: 15.55,
  fastFrom: 15.0,
  fastTo: 15.9,
  streakFrom: 17.2,
  streakTo: 18.0,
  penOn: 19.3,
  drawFrom: 19.4,
  drawTo: 20.35,
  sig1From: 21.15,
  sig1To: 21.75,
  sig2From: 21.9,
  sig2To: 22.95,
  sig3From: 23.1,
  sig3To: 23.25,
  sqClick: 23.95,
  closeFrom: 24.0,
  closeTo: 24.65,
  curOut: 24.4,
  end: 24.85,
} as const;

const CLICK_TIMES = [Z.lock, Z.dbl1, Z.dbl2, Z.see, Z.sqClick];
const KEY_TIMES = [Z.typeA, Z.typeI, Z.enter3, Z.enter4, Z.sig3From];
// Distinct hold stops: pause after purple underline (20.55), then scroll further to sign "Vinh" (hold at 23.55)
const HOLD_STOPS = [1.95, 5.5, 9.98, 14.17, 16.6, 20.55, 23.55];
const HOLD_DUR = 1.8;

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const hash01 = (n: number) => {
  const s = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return s - Math.floor(s);
};

function WordMaskLine({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((word, idx) => (
        <Fragment key={`${word}-${idx}`}>
          <span className="mf-w-mask">
            <span className="mf-w">{word}</span>
          </span>
          {idx < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </>
  );
}

function CharMaskText({ text }: { text: string }) {
  return (
    <>
      {Array.from(text).map((ch, idx) => (
        <span key={`${ch}-${idx}`} className="mf-ch-mask">
          <span className="mf-ch">{ch === " " ? "\u00A0" : ch}</span>
        </span>
      ))}
    </>
  );
}

function GlitchChars({ text }: { text: string }) {
  return (
    <>
      {Array.from(text).map((ch, idx) => (
        <span key={`${ch}-${idx}`} className="mf-nc">
          {ch === " " ? "\u00A0" : ch}
        </span>
      ))}
    </>
  );
}

interface Point {
  x: number;
  y: number;
}

type WaypointKey =
  | "in"
  | "mA"
  | "mB"
  | "lock"
  | "rest3"
  | "graphic"
  | "rest4"
  | "see"
  | "rest5"
  | "u0"
  | "u1"
  | "s1a"
  | "s1b"
  | "s2a"
  | "s2b"
  | "s3a"
  | "s3b"
  | "sq"
  | "out";

type CurveKey = "under" | "sig1" | "sig2" | "sig3";

export function V3Manifesto({ onLightChange }: V3ManifestoProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const onLightChangeRef = useRef(onLightChange);

  useEffect(() => {
    onLightChangeRef.current = onLightChange;
  }, [onLightChange]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const qEl = <T extends HTMLElement = HTMLElement>(sel: string) =>
      section.querySelector<T>(sel);
    const qAll = <T extends HTMLElement = HTMLElement>(sel: string) =>
      Array.from(section.querySelectorAll<T>(sel));

    const pin = qEl<HTMLDivElement>(".mf-pin");
    const box = qEl<HTMLElement>(".mf-box");
    const lockText = qEl<HTMLElement>(".mf-lock-t");
    const aiWrap = qEl<HTMLElement>(".mf-ai");
    const aiText = qEl<HTMLElement>(".mf-ai-t");
    const fastTrack = qEl<HTMLElement>(".mf-fast-t");
    const underSvg = section.querySelector<SVGSVGElement>(".mf-under");
    const underPath = section.querySelector<SVGPathElement>(".mf-under path");
    const sigSvg = section.querySelector<SVGSVGElement>(".mf-sig-svg");
    const sigPath1 = section.querySelector<SVGPathElement>(".mf-sig-path--v");
    const sigPath2 = section.querySelector<SVGPathElement>(".mf-sig-path--inh");
    const sigPath3 = section.querySelector<SVGPathElement>(".mf-sig-path--dot");
    const sigCap = qEl<HTMLElement>(".mf-sig-cap");
    const ngc = qEl<HTMLElement>(".mf-ngc");
    const des = qEl<HTMLElement>(".mf-des");

    if (
      !pin ||
      !box ||
      !lockText ||
      !aiWrap ||
      !aiText ||
      !fastTrack ||
      !underSvg ||
      !underPath ||
      !sigSvg ||
      !sigPath1 ||
      !sigPath2 ||
      !sigPath3 ||
      !sigCap ||
      !ngc ||
      !des
    ) {
      return;
    }

    const fitNgc = () => {
      ngc.style.fontSize = "";
      const wNgc = ngc.offsetWidth;
      const wDes = des.offsetWidth;
      if (wNgc > 0 && wDes > 0) {
        const curSize = parseFloat(getComputedStyle(ngc).fontSize);
        ngc.style.fontSize = `${((curSize * wDes) / wNgc).toFixed(2)}px`;
      }
    };

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduced) {
      section.classList.add("is-static");
      box.classList.add("is-sel", "is-locked");
      lockText.textContent = "Locked";
      aiText.textContent = "AI";
      aiWrap.classList.add("is-ai", "is-sel");
      fastTrack.textContent = FAST_TEXT;
      underSvg.setAttribute("viewBox", "0 0 300 24");
      underSvg.setAttribute("preserveAspectRatio", "none");
      underPath.setAttribute(
        "d",
        "M3 15 C 60 7, 120 21, 180 12 S 270 9, 297 13"
      );
      underPath.style.cssText =
        "stroke-width:5px;vector-effect:non-scaling-stroke";
      fitNgc();
      window.addEventListener("resize", fitNgc);
      document.fonts?.ready.then(fitNgc);
      return () => {
        window.removeEventListener("resize", fitNgc);
      };
    }

    const b2 = qEl<HTMLElement>(".mf-b2")!;
    const b3 = qEl<HTMLElement>(".mf-b3")!;
    const b4 = qEl<HTMLElement>(".mf-b4")!;
    const eyebrows = qAll<HTMLElement>(".mf-eb");
    const roll = qEl<HTMLElement>(".mf-roll")!;
    const rollTrack = qEl<HTMLElement>(".mf-roll-track")!;
    const weekHud = qEl<HTMLElement>(".mf-week")!;
    const weekNumEl = qEl<HTMLElement>(".mf-wk")!;
    const weekToolEl = qEl<HTMLElement>(".mf-tool")!;
    const lockBtn = qEl<HTMLElement>(".mf-lock")!;
    const b2Sq = qEl<HTMLElement>(".mf-b2 .mf-sq-dot")!;
    const marquee = qEl<HTMLElement>(".mf-marq")!;
    const aiWord = qEl<HTMLElement>(".mf-ai-w")!;
    const aiHighlight = qEl<HTMLElement>(".mf-hl")!;
    const caret3 = qEl<HTMLElement>(".mf-b3 .mf-caret")!;
    const yearEl = qEl<HTMLElement>(".mf-year")!;
    const promptTypedEl = qEl<HTMLElement>(".mf-ty-t")!;
    const promptGt = qEl<HTMLElement>(".mf-gt")!;
    const caret4 = qEl<HTMLElement>(".mf-b4 .mf-caret")!;
    const enterKey = qEl<HTMLElement>(".mf-enter")!;
    const line2 = qEl<HTMLElement>(".mf-l2")!;
    const focusWord = qEl<HTMLElement>(".mf-see")!;
    const baselineAnchor = qEl<HTMLElement>(".mf-bl")!;
    const autofocus = qEl<HTMLElement>(".mf-af")!;
    const lightLayer = qEl<HTMLElement>(".mf-light")!;
    const goodKey = qEl<HTMLElement>(".mf-key--good")!;
    const goodSq = qEl<HTMLElement>(".mf-b5 .mf-sq-dot")!;
    const endSq = qEl<HTMLElement>(".mf-endsq")!;
    const cursorEl = qEl<HTMLElement>(".mf-cur")!;
    const cursorRipple = qEl<HTMLElement>(".mf-cur-r")!;
    const fastWrap = qEl<HTMLElement>(".mf-fast")!;
    const ngcLine = qEl<HTMLElement>(".mf-ngc-line")!;

    const b1Words = qAll<HTMLElement>(".mf-b1 .mf-w");
    const craftChars = qAll<HTMLElement>(".mf-key-t .mf-ch");
    const doesntChars = qAll<HTMLElement>(".mf-doesnt .mf-ch");
    const goodIntroWords = qAll<HTMLElement>(".mf-good-1 .mf-w");
    const shipChars = qAll<HTMLElement>(".mf-good-t .mf-ch");
    const ngcChars = qAll<HTMLElement>(".mf-ngc .mf-nc");
    const fastClones = qAll<HTMLElement>(".mf-fc");

    const toolCount = MANIFESTO_TOOLS.length;
    const totalReelItems = toolCount + 3;
    const midCloneIdx = 4;
    const blankFast = FAST_TEXT.replace(/./g, " ");

    let cloneStep = 1;
    let midCenterX = 0;
    let midCenterY = 0;
    let isCompact = window.innerWidth <= 760;

    const waypoints: Record<WaypointKey, Point> = {
      in: { x: 0, y: 0 },
      mA: { x: 0, y: 0 },
      mB: { x: 0, y: 0 },
      lock: { x: 0, y: 0 },
      rest3: { x: 0, y: 0 },
      graphic: { x: 0, y: 0 },
      rest4: { x: 0, y: 0 },
      see: { x: 0, y: 0 },
      rest5: { x: 0, y: 0 },
      u0: { x: 0, y: 0 },
      u1: { x: 0, y: 0 },
      s1a: { x: 0, y: 0 },
      s1b: { x: 0, y: 0 },
      s2a: { x: 0, y: 0 },
      s2b: { x: 0, y: 0 },
      s3a: { x: 0, y: 0 },
      s3b: { x: 0, y: 0 },
      sq: { x: 0, y: 0 },
      out: { x: 0, y: 0 },
    };

    let pinW = 1;
    let pinH = 1;
    let lightRadius = 1;
    let closeRadius = 1;
    let pathLen = 1;
    let sig1Len = 1;
    let sig2Len = 1;
    let sig3Len = 1;
    let maxBlur = 16;
    let focusCenter: Point = { x: 0, y: 0 };
    const curves: Record<CurveKey, Point[]> = {
      under: [
        { x: 0, y: 0 },
        { x: 0, y: 0 },
      ],
      sig1: [
        { x: 0, y: 0 },
        { x: 0, y: 0 },
      ],
      sig2: [
        { x: 0, y: 0 },
        { x: 0, y: 0 },
      ],
      sig3: [
        { x: 0, y: 0 },
        { x: 0, y: 0 },
      ],
    };

    // Walk offsetParent up to pin so layout coords ignore GSAP transforms
    const relOffset = (el: HTMLElement) => {
      let x = 0;
      let y = 0;
      let cur: HTMLElement | null = el;
      while (cur && cur !== pin) {
        x += cur.offsetLeft;
        y += cur.offsetTop;
        cur = cur.offsetParent as HTMLElement | null;
      }
      return { x, y, w: el.offsetWidth, h: el.offsetHeight };
    };

    const measureLayout = () => {
      pinW = pin.clientWidth || window.innerWidth;
      pinH = pin.clientHeight || window.innerHeight;
      isCompact = window.innerWidth <= 760;

      fitNgc();

      if (fastClones.length >= 2) {
        cloneStep = fastClones[1].offsetTop - fastClones[0].offsetTop;
        const mid = fastClones[midCloneIdx];
        midCenterX = mid.offsetLeft + mid.offsetWidth / 2;
        midCenterY = mid.offsetTop + mid.offsetHeight / 2;
      }

      const boxRect = relOffset(box);
      const pad = Math.max(10, pinW * 0.014);
      waypoints.in = { x: pinW * 0.88, y: pinH + 40 };
      waypoints.mA = { x: boxRect.x - pad, y: boxRect.y - pad * 0.8 };
      waypoints.mB = {
        x: boxRect.x + boxRect.w + pad,
        y: boxRect.y + boxRect.h + pad * 0.5,
      };

      const lockRect = relOffset(lockBtn);
      waypoints.lock = {
        x: lockRect.x + lockRect.w * 0.4,
        y: lockRect.y + lockRect.h * 0.62,
      };
      waypoints.rest3 = { x: pinW * 0.8, y: pinH * 0.82 };

      const aiRect = relOffset(aiWord);
      waypoints.graphic = {
        x: aiRect.x + aiRect.w * 0.54,
        y: aiRect.y + aiRect.h * 0.52,
      };
      waypoints.rest4 = { x: pinW * 0.76, y: pinH * 0.84 };

      const seeRect = relOffset(focusWord);
      const seeFs = parseFloat(getComputedStyle(focusWord).fontSize);
      const blY = relOffset(baselineAnchor).y;
      const capTop = blY - seeFs * 0.71;
      const afPad = seeFs * 0.14;
      waypoints.see = { x: seeRect.x + seeRect.w * 0.52, y: blY - seeFs * 0.3 };
      focusCenter = {
        x: seeRect.x + seeRect.w * 0.5,
        y: blY - seeFs * 0.355,
      };
      autofocus.style.left = `${(seeRect.x - afPad).toFixed(1)}px`;
      autofocus.style.top = `${(capTop - afPad).toFixed(1)}px`;
      autofocus.style.width = `${(seeRect.w + afPad * 2).toFixed(1)}px`;
      autofocus.style.height = `${(blY - capTop + afPad * 2).toFixed(1)}px`;

      lightRadius =
        Math.hypot(
          Math.max(focusCenter.x, pinW - focusCenter.x),
          Math.max(focusCenter.y, pinH - focusCenter.y)
        ) + 6;
      maxBlur = Math.max(
        5,
        parseFloat(getComputedStyle(line2).fontSize) * 0.14
      );
      waypoints.rest5 = { x: pinW * 0.74, y: pinH * 0.8 };

      const goodKeyRect = relOffset(goodKey);
      const goodDom = goodKey.getBoundingClientRect();
      const underDom = underSvg.getBoundingClientRect();
      const underX = goodKeyRect.x + (underDom.left - goodDom.left);
      const underY = goodKeyRect.y + (underDom.top - goodDom.top);
      const uW = Math.max(1, underDom.width);
      const uH = Math.max(1, underDom.height);
      underSvg.setAttribute("viewBox", `0 0 ${uW.toFixed(1)} ${uH.toFixed(1)}`);
      const sx = (v: number) => ((v / 300) * uW).toFixed(1);
      const sy = (v: number) => ((v / 24) * uH).toFixed(1);
      underPath.setAttribute(
        "d",
        `M${sx(3)} ${sy(15)} C ${sx(60)} ${sy(7)}, ${sx(120)} ${sy(21)}, ${sx(180)} ${sy(12)} S ${sx(270)} ${sy(9)}, ${sx(297)} ${sy(13)}`
      );
      underPath.style.strokeWidth = `${Math.max(3, uH * 0.2).toFixed(1)}px`;
      pathLen = underPath.getTotalLength() || 1;
      underPath.style.strokeDasharray = `${pathLen.toFixed(1)} ${(pathLen + 20).toFixed(1)}`;

      curves.under = [];
      for (let s = 0; s <= 48; s++) {
        const pt = underPath.getPointAtLength((pathLen * s) / 48);
        curves.under.push({ x: underX + pt.x, y: underY + pt.y });
      }
      waypoints.u0 = curves.under[0];
      waypoints.u1 = curves.under[curves.under.length - 1];

      // Measure handwritten "Vinh" SVG signature strokes in pin-relative coords
      const pinDom = pin.getBoundingClientRect();
      const sigDom = sigSvg.getBoundingClientRect();
      const sigOriginX = sigDom.left - pinDom.left;
      const sigOriginY = sigDom.top - pinDom.top;
      const sigScaleX = sigDom.width / 280;
      const sigScaleY = sigDom.height / 96;

      const sampleSigPath = (
        el: SVGPathElement,
        steps: number
      ): { len: number; pts: Point[] } => {
        const len = el.getTotalLength() || 1;
        el.style.strokeDasharray = `${len.toFixed(1)} ${(len + 24).toFixed(1)}`;
        const pts: Point[] = [];
        for (let s = 0; s <= steps; s++) {
          const pt = el.getPointAtLength((len * s) / steps);
          pts.push({
            x: sigOriginX + pt.x * sigScaleX,
            y: sigOriginY + pt.y * sigScaleY,
          });
        }
        return { len, pts };
      };

      const r1 = sampleSigPath(sigPath1, 36);
      sig1Len = r1.len;
      curves.sig1 = r1.pts;
      waypoints.s1a = r1.pts[0];
      waypoints.s1b = r1.pts[r1.pts.length - 1];

      const r2 = sampleSigPath(sigPath2, 64);
      sig2Len = r2.len;
      curves.sig2 = r2.pts;
      waypoints.s2a = r2.pts[0];
      waypoints.s2b = r2.pts[r2.pts.length - 1];

      const r3 = sampleSigPath(sigPath3, 12);
      sig3Len = r3.len;
      curves.sig3 = r3.pts;
      waypoints.s3a = r3.pts[0];
      waypoints.s3b = r3.pts[r3.pts.length - 1];

      const sqRect = relOffset(goodSq);
      waypoints.sq = {
        x: sqRect.x + sqRect.w * 0.5,
        y: sqRect.y + sqRect.h * 0.5,
      };
      closeRadius =
        Math.hypot(
          Math.max(waypoints.sq.x, pinW - waypoints.sq.x),
          Math.max(waypoints.sq.y, pinH - waypoints.sq.y)
        ) + 6;
      endSq.style.left = `${sqRect.x}px`;
      endSq.style.top = `${sqRect.y}px`;
      endSq.style.width = `${sqRect.w}px`;
      endSq.style.height = `${sqRect.h}px`;
      waypoints.out = { x: pinW + 80, y: pinH * 1.12 };
    };

    const easeInOut = gsap.parseEase("power2.inOut");
    const easeOut3 = gsap.parseEase("power3.out");
    const easeIn2 = gsap.parseEase("power2.in");
    const easeExpoOut = gsap.parseEase("expo.out");
    const easeOut2 = gsap.parseEase("power2.out");

    const cursorSegments: Array<{
      a: number;
      b: number;
      from: WaypointKey;
      to: WaypointKey;
      ease: (v: number) => number;
      curve?: CurveKey;
    }> = [
      { a: Z.curIn, b: Z.curIn + 0.7, from: "in", to: "mA", ease: easeOut3 },
      { a: Z.marqA, b: Z.marqB, from: "mA", to: "mB", ease: easeInOut },
      { a: 4.8, b: 5.2, from: "mB", to: "lock", ease: easeInOut },
      { a: 5.85, b: 6.6, from: "lock", to: "rest3", ease: easeInOut },
      { a: 7.1, b: 7.7, from: "rest3", to: "graphic", ease: easeInOut },
      { a: 9.1, b: 9.8, from: "graphic", to: "rest4", ease: easeInOut },
      { a: 12.7, b: 13.3, from: "rest4", to: "see", ease: easeInOut },
      { a: 14.35, b: 15.15, from: "see", to: "rest5", ease: easeInOut },
      { a: 18.65, b: 19.3, from: "rest5", to: "u0", ease: easeInOut },
      {
        a: Z.drawFrom,
        b: Z.drawTo,
        from: "u0",
        to: "u1",
        ease: easeInOut,
        curve: "under",
      },
      // After hold-stop at 20.55, scrolling further glides the pen down and signs "Vinh"
      { a: 20.68, b: 21.12, from: "u1", to: "s1a", ease: easeInOut },
      {
        a: Z.sig1From,
        b: Z.sig1To,
        from: "s1a",
        to: "s1b",
        ease: easeInOut,
        curve: "sig1",
      },
      { a: 21.77, b: 21.88, from: "s1b", to: "s2a", ease: easeInOut },
      {
        a: Z.sig2From,
        b: Z.sig2To,
        from: "s2a",
        to: "s2b",
        ease: easeInOut,
        curve: "sig2",
      },
      { a: 22.97, b: 23.08, from: "s2b", to: "s3a", ease: easeInOut },
      {
        a: Z.sig3From,
        b: Z.sig3To,
        from: "s3a",
        to: "s3b",
        ease: easeInOut,
        curve: "sig3",
      },
      { a: 23.62, b: 23.9, from: "s3b", to: "sq", ease: easeInOut },
      { a: 24.15, b: 24.75, from: "sq", to: "out", ease: easeIn2 },
    ];

    const sampleCurve = (key: CurveKey, p: number): Point => {
      const pts = curves[key];
      const idx = p * (pts.length - 1);
      const i0 = Math.min(pts.length - 2, Math.floor(idx));
      const f = idx - i0;
      const a = pts[i0];
      const b = pts[i0 + 1];
      return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
    };

    const getCursorPos = (t: number): Point => {
      let seg = cursorSegments[0];
      if (t <= seg.a) return waypoints[seg.from];
      for (const s of cursorSegments) {
        if (t >= s.a) seg = s;
        else break;
      }
      if (t >= seg.b) return waypoints[seg.to];
      const u = seg.ease((t - seg.a) / (seg.b - seg.a));
      if (seg.curve) return sampleCurve(seg.curve, u);
      const from = waypoints[seg.from];
      const to = waypoints[seg.to];
      return {
        x: from.x + (to.x - from.x) * u,
        y: from.y + (to.y - from.y) * u,
      };
    };

    const rollState = { roll: 0 };
    const formatPrompt = () =>
      isCompact ? PROMPT_TEXT.replace("can ", "can\n") : PROMPT_TEXT;

    let prevTime = -1;
    let lastToolIdx = -1;
    let lastWeek = -1;
    let lastAiText = "";
    let lastPromptSlice = "";
    let lastFastText = "";
    let lastBlur = -1;
    let lastTypedLen = 0;
    let lastHudLight = false;
    let lastLightFull = false;
    let lastStreakStep = -1;

    const ctx = gsap.context(() => {
      const renderFrame = () => {
        const t = tl.time();

        // 1. Background tool reel + live week/tool counter
        const rPos = rollState.roll * toolCount;
        rollTrack.style.transform = `translate3d(0, ${(-(rPos % toolCount) / totalReelItems * 100).toFixed(3)}%, 0)`;
        const tIdx = Math.round(rPos) % toolCount;
        if (tIdx !== lastToolIdx) {
          lastToolIdx = tIdx;
          weekToolEl.textContent = MANIFESTO_TOOLS[tIdx] || "";
        }
        const wk = Math.min(52, 1 + Math.floor(rollState.roll * 51.999));
        if (wk !== lastWeek) {
          lastWeek = wk;
          weekNumEl.textContent = String(wk).padStart(2, "0");
        }

        // 2. Virtual cursor + click pulse & ripple
        const curPos = getCursorPos(t);
        let clickScale = 1;
        let rippleP = -1;
        for (const ct of CLICK_TIMES) {
          const dt = t - ct;
          if (dt >= 0 && dt < 0.09) clickScale = 0.84;
          if (dt >= 0 && dt < 0.34) rippleP = dt / 0.34;
        }
        const curBaseScale = isCompact ? 0.86 : 1;
        cursorEl.style.transform = `translate3d(${curPos.x.toFixed(1)}px, ${curPos.y.toFixed(1)}px, 0) scale(${(curBaseScale * clickScale).toFixed(3)})`;
        if (rippleP >= 0) {
          cursorRipple.style.opacity = (0.95 * (1 - rippleP)).toFixed(3);
          cursorRipple.style.transform = `scale(${(0.3 + 1.3 * easeExpoOut(rippleP)).toFixed(3)})`;
        } else {
          cursorRipple.style.opacity = "0";
        }
        cursorEl.classList.toggle(
          "is-pen",
          t >= Z.penOn && t < Z.sig3To + 0.14
        );
        cursorEl.classList.toggle("is-flip", curPos.x > pinW - 96);

        // 3. Beat 2 marquee drag + Figma bounding box + Lock toggle
        if (t >= Z.marqA && t < Z.marqB) {
          const mA = waypoints.mA;
          marquee.style.visibility = "visible";
          marquee.style.transform = `translate3d(${Math.min(mA.x, curPos.x).toFixed(1)}px, ${Math.min(mA.y, curPos.y).toFixed(1)}px, 0)`;
          marquee.style.width = `${Math.abs(curPos.x - mA.x).toFixed(1)}px`;
          marquee.style.height = `${Math.abs(curPos.y - mA.y).toFixed(1)}px`;
        } else {
          marquee.style.visibility = "hidden";
        }
        box.classList.toggle("is-sel", t >= Z.marqB);
        const locked = t >= Z.lock;
        if (box.classList.contains("is-locked") !== locked) {
          box.classList.toggle("is-locked", locked);
          lockText.textContent = locked ? "Locked" : "Lock";
        }

        // 4. Beat 3 inline rename ("Frontend" -> "A" -> "AI") + highlight + caret
        const nextAiText =
          t >= Z.typeI ? "AI" : t >= Z.typeA ? "A" : "Frontend";
        if (nextAiText !== lastAiText) {
          lastAiText = nextAiText;
          aiText.textContent = nextAiText;
        }
        aiHighlight.classList.toggle("is-on", t >= Z.dbl2 && t < Z.typeA);
        caret3.classList.toggle("is-on", t >= Z.typeA && t < Z.enter3);
        aiWrap.classList.toggle("is-ai", t >= Z.enter3);
        aiWrap.classList.toggle("is-sel", t >= Z.sel3);

        // 5. Beat 4 terminal prompt typing + Enter key + blur-to-sharp focus + autofocus brackets
        const typedLen = Math.round(
          clamp01((t - Z.typeFrom) / (Z.typeTo - Z.typeFrom)) *
            PROMPT_TEXT.length
        );
        const nextSlice = formatPrompt().slice(0, typedLen);
        if (nextSlice !== lastPromptSlice) {
          lastPromptSlice = nextSlice;
          promptTypedEl.textContent = nextSlice;
        }
        caret4.classList.toggle(
          "is-on",
          t >= Z.typeFrom - 0.2 && t < Z.enter4
        );
        enterKey.classList.toggle(
          "is-on",
          t >= Z.typeTo && t < Z.enter4 + 0.45
        );
        enterKey.classList.toggle("is-hit", t >= Z.enter4);

        const focusP = easeOut2(
          clamp01((t - Z.focusFrom) / (Z.focusTo - Z.focusFrom))
        );
        line2.style.opacity = (
          clamp01((t - Z.l2From) / 0.45) *
          (0.45 + 0.55 * focusP)
        ).toFixed(3);
        const blurPx = Math.round((1 - focusP) * maxBlur * 2) / 2;
        if (blurPx !== lastBlur) {
          lastBlur = blurPx;
          line2.style.filter = blurPx > 0 ? `blur(${blurPx}px)` : "none";
        }

        const afDt = t - Z.see;
        if (afDt < 0 || afDt > 1.15) {
          autofocus.style.opacity = "0";
        } else {
          autofocus.style.opacity = (
            afDt > 0.9 ? 1 - (afDt - 0.9) / 0.25 : 1
          ).toFixed(3);
          autofocus.style.transform = `scale(${(1.4 - 0.4 * easeExpoOut(clamp01(afDt / 0.2))).toFixed(3)})`;
        }

        // 6. Circular iris light takeover (open from "architect", close into Beat 5 square dot)
        const openP = easeInOut(
          clamp01((t - Z.lightFrom) / (Z.lightTo - Z.lightFrom))
        );
        const closeP = easeInOut(
          clamp01((t - Z.closeFrom) / (Z.closeTo - Z.closeFrom))
        );
        if (openP <= 0 || closeP >= 1) {
          lightLayer.style.visibility = "hidden";
        } else {
          lightLayer.style.visibility = "visible";
          lightLayer.style.clipPath =
            closeP > 0
              ? `circle(${(closeRadius * (1 - closeP)).toFixed(1)}px at ${waypoints.sq.x.toFixed(1)}px ${waypoints.sq.y.toFixed(1)}px)`
              : `circle(${(openP * lightRadius).toFixed(1)}px at ${focusCenter.x.toFixed(1)}px ${focusCenter.y.toFixed(1)}px)`;
        }
        const lightFull = openP >= 1 && closeP <= 0;
        if (lightFull !== lastLightFull) {
          lastLightFull = lightFull;
          section.classList.toggle("is-lightfull", lightFull);
        }
        const wantHudLight = openP > 0.6 && closeP < 0.6;
        if (wantHudLight !== lastHudLight) {
          lastHudLight = wantHudLight;
          onLightChangeRef.current?.(wantHudLight);
        }

        // 7. Beat 5 cipher decode + 9-line speed streak upward + SVG pen underline
        const fastP = clamp01((t - Z.fastFrom) / (Z.fastTo - Z.fastFrom));
        let fastStr = blankFast;
        if (fastP > 0) {
          fastStr = "";
          const head = fastP * (FAST_TEXT.length + 7);
          const tick = Math.floor(t * 40);
          for (let idx = 0; idx < FAST_TEXT.length; idx++) {
            const ch = FAST_TEXT[idx];
            if (ch === " " || idx < head - 7) fastStr += ch;
            else if (idx < head)
              fastStr +=
                SCRAMBLE_CHARS[(idx * 7 + tick) % SCRAMBLE_CHARS.length];
            else fastStr += " ";
          }
        }
        if (fastStr !== lastFastText) {
          lastFastText = fastStr;
          if (fastClones[midCloneIdx]) {
            fastClones[midCloneIdx].textContent = fastStr;
          }
        }

        const streakP = clamp01(
          (t - Z.streakFrom) / (Z.streakTo - Z.streakFrom)
        );
        const streakBucket = Math.round(streakP * 100) / 100;
        if (streakBucket !== lastStreakStep) {
          lastStreakStep = streakBucket;
          fastClones.forEach((clone, idx) => {
            if (idx !== midCloneIdx) {
              const dist = Math.abs(idx - midCloneIdx);
              clone.style.opacity = clamp01(
                (streakP - (dist - 1) * 0.1) / 0.14
              ).toFixed(2);
            }
          });
        }
        fastTrack.style.transform = `translate3d(${(-midCenterX).toFixed(1)}px, ${(-midCenterY - streakP * streakP * cloneStep * 0.4).toFixed(1)}px, 0)`;
        fastWrap.style.opacity = (1 - clamp01((streakP - 0.5) / 0.5)).toFixed(
          3
        );

        const drawP = easeInOut(
          clamp01((t - Z.drawFrom) / (Z.drawTo - Z.drawFrom))
        );
        underPath.style.visibility = drawP > 0 ? "inherit" : "hidden";
        underPath.style.strokeDashoffset = (pathLen * (1 - drawP)).toFixed(2);

        // Live handwritten "Vinh" signature stroke draw synchronized with pen nib
        const s1P = easeInOut(
          clamp01((t - Z.sig1From) / (Z.sig1To - Z.sig1From))
        );
        sigPath1.style.visibility = s1P > 0 ? "inherit" : "hidden";
        sigPath1.style.strokeDashoffset = (sig1Len * (1 - s1P)).toFixed(2);

        const s2P = easeInOut(
          clamp01((t - Z.sig2From) / (Z.sig2To - Z.sig2From))
        );
        sigPath2.style.visibility = s2P > 0 ? "inherit" : "hidden";
        sigPath2.style.strokeDashoffset = (sig2Len * (1 - s2P)).toFixed(2);

        const s3P = easeInOut(
          clamp01((t - Z.sig3From) / (Z.sig3To - Z.sig3From))
        );
        sigPath3.style.visibility = s3P > 0 ? "inherit" : "hidden";
        sigPath3.style.strokeDashoffset = (sig3Len * (1 - s3P)).toFixed(2);

        const sigCapP = easeOut2(clamp01((t - Z.sig3To) / 0.22));
        sigCap.style.opacity = sigCapP.toFixed(3);
        sigCap.style.transform = `translate3d(0, ${((1 - sigCapP) * 6).toFixed(1)}px, 0)`;

        // 8. Tactile Web Audio cues when scrolling forward
        if (prevTime >= 0 && t > prevTime && t - prevTime < 1.2) {
          if (CLICK_TIMES.some((ct) => prevTime < ct && t >= ct)) {
            soundEngine.playClick();
          } else if (
            t - prevTime < 0.25 &&
            (typedLen > lastTypedLen ||
              KEY_TIMES.some((kt) => prevTime < kt && t >= kt))
          ) {
            soundEngine.playKey();
          }
        }
        prevTime = t;
        lastTypedLen = typedLen;
      };

      const tl = gsap.timeline({
        paused: true,
        defaults: { ease: "none" },
        onUpdate: renderFrame,
      });

      const maskIn = (
        targets: HTMLElement[],
        at: number,
        duration = 0.8,
        stagger = 0.06
      ) =>
        tl.fromTo(
          targets,
          { yPercent: 125 },
          {
            yPercent: 0,
            duration,
            ease: "expo.out",
            stagger,
            immediateRender: true,
          },
          at
        );

      const maskOut = (
        targets: HTMLElement[],
        at: number,
        duration = 0.5,
        stagger = 0.03
      ) =>
        tl.to(
          targets,
          { yPercent: -125, duration, ease: "power3.in", stagger },
          at
        );

      const fadeUp = (target: HTMLElement, at: number, duration = 0.35) =>
        tl.fromTo(
          target,
          { autoAlpha: 0, y: 10 },
          {
            autoAlpha: 1,
            y: 0,
            duration,
            ease: "power2.out",
            immediateRender: true,
          },
          at
        );

      const riseIn = (target: HTMLElement, at: number, duration = 0.7) =>
        tl.fromTo(
          target,
          { yPercent: 110, autoAlpha: 0 },
          {
            yPercent: 0,
            autoAlpha: 1,
            duration,
            ease: "expo.out",
            immediateRender: true,
          },
          at
        );

      // Initial hidden beats
      gsap.set([b2, b3, b4], { autoAlpha: 0 });

      // Beat 1: Tool reel + Week HUD + "THE TOOLS CHANGE EVERY WEEK."
      tl.fromTo(
        [roll, weekHud],
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: 0.5, immediateRender: true },
        0
      );
      fadeUp(eyebrows[0], 0.45);
      maskIn(b1Words, 0.55, 0.9, 0.08);
      tl.to(rollState, { roll: 0.4, duration: 2.6 }, 0);
      maskOut(b1Words, 2.1, 0.5, 0.04);
      tl.to(eyebrows[0], { autoAlpha: 0, duration: 0.3 }, 2.2);

      // Beat 2: "CRAFT DOESN'T." + Marquee + Lock + Reel accelerates
      tl.set(b2, { autoAlpha: 1 }, 2.6);
      fadeUp(eyebrows[1], 2.7);
      maskIn(craftChars, 2.65, 0.9, 0.06);
      maskIn(doesntChars, 3.0, 0.8, 0.04);
      tl.fromTo(
        b2Sq,
        { scale: 0 },
        { scale: 1, duration: 0.35, ease: "back.out(3)", immediateRender: true },
        3.6
      );
      tl.to(rollState, { roll: 1, duration: 3.3, ease: "power1.in" }, 2.7);
      tl.to([roll, weekHud], { autoAlpha: 0, duration: 0.5 }, 5.6);
      maskOut([...craftChars, ...doesntChars], 5.65, 0.5, 0.012);
      tl.to([box, b2Sq, eyebrows[1]], { autoAlpha: 0, duration: 0.3 }, 5.65);

      // Beat 3: "NEXT GEN WEB / FRONTEND -> AI / ENGINEER / 2026—"
      tl.set(b3, { autoAlpha: 1 }, 6.3);
      fadeUp(eyebrows[2], 6.34);
      riseIn(aiWrap, 6.3, 0.8);
      riseIn(des, 6.45, 0.8);
      tl.fromTo(
        ngcLine,
        { scaleX: 0, transformOrigin: "0% 50%" },
        {
          scaleX: 1,
          duration: 0.24,
          ease: "power3.inOut",
          immediateRender: true,
        },
        Z.ngc
      );
      tl.set(ngcLine, { transformOrigin: "100% 50%" }, Z.ngc + 0.26);
      tl.to(
        ngcLine,
        { scaleX: 0, duration: 0.3, ease: "power3.inOut" },
        Z.ngc + 0.26
      );

      ngcChars.forEach((chEl, idx) => {
        const r1 = hash01(idx);
        const r2 = hash01(idx + 31);
        const at =
          Z.ngc +
          0.06 +
          0.42 * (0.55 * (idx / Math.max(1, ngcChars.length - 1)) + 0.45 * r1);
        const glitch = r2 > 0.22;
        const offset = -(5 + 9 * r2);
        tl.fromTo(
          chEl,
          { autoAlpha: 0, yPercent: glitch ? offset : 0 },
          { autoAlpha: glitch ? 0.3 : 1, duration: 0.02, immediateRender: true },
          at
        );
        if (glitch) {
          tl.to(
            chEl,
            { autoAlpha: 1, yPercent: 0, duration: 0.07, ease: "power3.out" },
            at + 0.07 + 0.12 * r2
          );
        }
      });

      fadeUp(yearEl, 9.6);
      tl.to(
        [eyebrows[2], ngc, aiWrap, des, yearEl],
        {
          yPercent: -40,
          autoAlpha: 0,
          duration: 0.5,
          ease: "power3.in",
          stagger: 0.04,
        },
        10.1
      );

      // Beat 4: "> ANYONE CAN PROMPT. / FEW CAN ARCHITECT."
      tl.set(b4, { autoAlpha: 1 }, 10.7);
      fadeUp(eyebrows[3], 10.75);
      tl.fromTo(
        promptGt,
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: 0.2, immediateRender: true },
        10.7
      );
      tl.set(b4, { autoAlpha: 0 }, Z.lightTo);

      // Beat 5: Light Takeover + "AI MAKES IT FAST." + "I MAKE IT SHIP."
      fadeUp(eyebrows[4], 15.0);
      tl.to(eyebrows[4], { autoAlpha: 0, duration: 0.2 }, Z.streakFrom - 0.05);
      tl.to(eyebrows[4], { autoAlpha: 1, duration: 0.3 }, 18.1);
      maskIn(goodIntroWords, 18.1, 0.9, 0.07);
      maskIn(shipChars, 18.3, 1.15, 0.08);
      tl.fromTo(
        goodSq,
        { scale: 0 },
        { scale: 1, duration: 0.35, ease: "back.out(3)", immediateRender: true },
        19.1
      );
      tl.fromTo(
        endSq,
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: 0.01, immediateRender: true },
        Z.lightTo
      );
      tl.to(
        endSq,
        { scale: 0, autoAlpha: 0, duration: 0.2, ease: "power3.in" },
        Z.closeTo - 0.06
      );

      // Cursor enter / exit & timeline end pad
      tl.fromTo(
        cursorEl,
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: 0.25, immediateRender: true },
        Z.curIn
      );
      tl.to(cursorEl, { autoAlpha: 0, duration: 0.3 }, Z.curOut);
      tl.to({}, { duration: 0.01 }, Z.end - 0.01);

      const baseDur = tl.duration();
      const totalWithHolds = baseDur + HOLD_STOPS.length * HOLD_DUR;
      const mapScrollTime = (raw: number) => {
        let acc = 0;
        for (const stop of HOLD_STOPS) {
          const start = stop + acc;
          if (raw < start) return raw - acc;
          if (raw < start + HOLD_DUR) return stop;
          acc += HOLD_DUR;
        }
        return Math.min(baseDur, raw - acc);
      };

      measureLayout();

      ScrollTrigger.create({
        trigger: section,
        start: "top 55%",
        end: "bottom bottom",
        refreshPriority: 0,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          tl.time(mapScrollTime(self.progress * totalWithHolds));
        },
        onRefresh: (self) => {
          measureLayout();
          tl.time(mapScrollTime(self.progress * totalWithHolds));
          renderFrame();
        },
      });

      let lastW = window.innerWidth;
      let disposed = false;
      const onResize = () => {
        if (window.innerWidth === lastW) return;
        lastW = window.innerWidth;
        measureLayout();
        renderFrame();
      };
      window.addEventListener("resize", onResize);
      document.fonts?.ready.then(() => {
        if (disposed) return;
        measureLayout();
        ScrollTrigger.sort();
        ScrollTrigger.refresh();
        renderFrame();
      });

      renderFrame();

      return () => {
        disposed = true;
        window.removeEventListener("resize", onResize);
      };
    }, section);

    const raf = requestAnimationFrame(() => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    });

    return () => {
      cancelAnimationFrame(raf);
      onLightChangeRef.current?.(false);
      section.classList.remove("is-lightfull");
      ctx.revert();
    };
  }, []);

  const reelItems = [
    MANIFESTO_TOOLS[MANIFESTO_TOOLS.length - 1],
    ...MANIFESTO_TOOLS,
    MANIFESTO_TOOLS[0],
    MANIFESTO_TOOLS[1],
  ];

  return (
    <section
      ref={sectionRef}
      id="manifesto"
      aria-labelledby="h-manifesto"
      className="mf-section relative isolate z-30 border-t border-[#EDECF1]/12 bg-transparent"
    >
      <div className="mf-pin">
        {/* Accessible screen-reader manifesto summary */}
        <h2 className="sr-only" id="h-manifesto">
          Manifesto
        </h2>
        <div className="sr-only">
          <h3>The tools change every week.</h3>
          <h3>Craft doesn&rsquo;t.</h3>
          <p>Next gen web: Frontend renamed to AI Engineer, 2026.</p>
          <h3>Anyone can prompt. Few can architect.</h3>
          <p>AI makes it fast.</p>
          <h3>I make it ship.</h3>
        </div>

        {/* Giant masked vertical wireframe tool reel */}
        <div className="mf-roll" aria-hidden="true">
          <div className="mf-roll-track">
            {reelItems.map((tool, idx) => (
              <span key={`${tool}-${idx}`}>{tool}</span>
            ))}
          </div>
        </div>

        {/* Bottom live Week + New Tool counter HUD */}
        <p className="mf-week v3-mono" aria-hidden="true">
          <span>
            Week <b className="mf-wk">01</b>
          </span>
          <span className="mf-new">
            New: <b className="mf-tool">{MANIFESTO_TOOLS[0]}</b>
          </span>
        </p>

        {/* Beat 01 / 05 — THE TOOLS CHANGE EVERY WEEK. */}
        <div className="mf-beat mf-b1" aria-hidden="true">
          <p className="v3-mono mf-eb">01 / 05</p>
          <h3 className="mf-h">
            <WordMaskLine text="The tools change" />
            <br />
            <WordMaskLine text="every week." />
          </h3>
        </div>

        {/* Beat 02 / 05 — CRAFT DOESN'T. (with Figma marquee + bounding box + Lock) */}
        <div className="mf-beat mf-b2" aria-hidden="true">
          <p className="v3-mono mf-eb">02 / 05</p>
          <h3 className="mf-h mf-h--xl">
            <span className="mf-key">
              <span className="mf-key-t">
                <CharMaskText text="Craft" />
              </span>
              <i className="mf-box" aria-hidden="true">
                <i className="mf-frame" />
                <i className="mf-hd tl" />
                <i className="mf-hd tr" />
                <i className="mf-hd bl" />
                <i className="mf-hd br" />
                <b className="mf-tag v3-mono">Craft</b>
                <b className="mf-lock v3-mono">
                  <svg viewBox="0 0 12 12" aria-hidden="true">
                    <path
                      className="mf-lock-sh"
                      d="M3.5 5.2V3.6a2.5 2.5 0 0 1 5 0v1.6"
                    />
                    <path d="M2.5 5.2h7v4.8h-7z" />
                  </svg>
                  <span className="mf-lock-t">Lock</span>
                </b>
              </i>
            </span>
            <br />
            <span className="mf-doesnt">
              <CharMaskText text="doesn’t" />
            </span>
            <i className="mf-sq-dot" aria-hidden="true" />
          </h3>
        </div>

        {/* Beat 03 / 05 — NEXT GEN WEB / FRONTEND -> AI / ENGINEER / 2026— */}
        <div className="mf-beat mf-b3" aria-hidden="true">
          <p className="v3-mono mf-eb">03 / 05</p>
          <div className="mf-lockup">
            <span className="mf-ngc">
              <GlitchChars text="Next gen web" />
              <i className="mf-ngc-line" aria-hidden="true" />
            </span>
            <span className="mf-ai">
              <span className="mf-ai-w">
                <i className="mf-hl" />
                <span className="mf-ai-t">Frontend</span>
                <i className="mf-cw">
                  <i className="mf-caret" />
                </i>
              </span>
              <i className="mf-frame" />
              <i className="mf-hd tl" />
              <i className="mf-hd tr" />
              <i className="mf-hd bl" />
              <i className="mf-hd br" />
              <b className="mf-tag v3-mono">AI engineer</b>
            </span>
            <span className="mf-des">Engineer</span>
            <span className="mf-year v3-mono">2026&mdash;</span>
          </div>
        </div>

        {/* Beat 04 / 05 — > ANYONE CAN PROMPT. / FEW CAN ARCHITECT. */}
        <div className="mf-beat mf-b4" aria-hidden="true">
          <p className="v3-mono mf-eb">04 / 05</p>
          <h3 className="mf-h">
            <span className="mf-l1">
              <span className="mf-ty-g" aria-hidden="true">
                Anyone can
                <br className="mf-br" /> prompt.
              </span>
              <span className="mf-ty" aria-hidden="true">
                <b className="mf-gt v3-mono">&gt;</b>
                <span className="mf-ty-t" />
                <i className="mf-cw">
                  <i className="mf-caret" />
                  <b className="mf-enter v3-mono">&crarr;</b>
                </i>
              </span>
            </span>
            <br />
            <span className="mf-l2">
              Few can{" "}
              <em className="mf-see">
                architect
                <i className="mf-bl" aria-hidden="true" />
              </em>
              .
            </span>
          </h3>
        </div>

        {/* Camera autofocus corner brackets around "architect" */}
        <i className="mf-af" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </i>

        {/* Shrinking square anchor for reverse iris close */}
        <i className="mf-endsq" aria-hidden="true" />

        {/* Beat 05 / 05 — Light-canvas iris layer: AI MAKES IT FAST. / I MAKE IT SHIP. */}
        <div className="mf-light">
          <div
            className="v3-bg-grid-light pointer-events-none absolute inset-0 z-0"
            aria-hidden="true"
          />
          <div className="mf-beat mf-b5" aria-hidden="true">
            <p className="v3-mono mf-eb">05 / 05</p>
            <p className="mf-fast v3-mono">
              <span className="mf-fast-t" aria-hidden="true">
                {Array.from({ length: 9 }).map((_, idx) => (
                  <span
                    key={idx}
                    className={idx === 4 ? "mf-fc is-mid" : "mf-fc"}
                  >
                    {idx === 4 ? FAST_TEXT.replace(/./g, " ") : FAST_TEXT}
                  </span>
                ))}
              </span>
            </p>
            <h3 className="mf-h mf-good">
              <span className="mf-good-1">
                <WordMaskLine text="I make it" />
              </span>
              <br />
              <span className="mf-key mf-key--good">
                <span className="mf-good-t">
                  <CharMaskText text="ship" />
                </span>
                <svg className="mf-under" aria-hidden="true">
                  <path />
                </svg>
              </span>
              <i className="mf-sq-dot" aria-hidden="true" />
            </h3>

            {/* Handwritten "Vinh" Signature drawn live by the virtual pen cursor */}
            <div className="mf-sig-wrap" aria-hidden="true">
              <svg
                className="mf-sig-svg"
                viewBox="0 0 280 96"
                fill="none"
                aria-hidden="true"
              >
                {/* Stroke 1: Sweeping calligraphic capital "V" */}
                <path
                  className="mf-sig-path mf-sig-path--v"
                  d="M22 24 C32 14, 38 22, 46 42 C53 60, 58 74, 64 76 C72 74, 92 34, 114 14"
                />
                {/* Stroke 2: Connected cursive "inh" + confident signature flourish */}
                <path
                  className="mf-sig-path mf-sig-path--inh"
                  d="M96 54 C102 44, 108 42, 106 52 C104 62, 104 68, 112 66 C118 64, 124 46, 130 44 C136 42, 132 62, 132 66 C134 56, 144 43, 152 44 C158 45, 154 62, 156 66 C160 70, 168 62, 176 50 C186 34, 198 16, 194 12 C190 9, 180 26, 176 52 L173 68 C178 52, 190 42, 198 44 C204 46, 200 62, 204 66 C210 70, 224 62, 258 56"
                />
                {/* Stroke 3: Crisp lavender accent dot over "i" */}
                <path
                  className="mf-sig-path mf-sig-path--dot"
                  d="M111 32 C113 30, 116 30, 118 32"
                />
              </svg>
              <span className="mf-sig-cap v3-mono">— Signed · Vinh</span>
            </div>
          </div>
        </div>

        {/* Marquee drag selection overlay */}
        <i className="mf-marq" aria-hidden="true" />

        {/* Virtual Figma cursor ("Vinh") — Arrow + Pen Tool + Click Ripple */}
        <div className="mf-cur" aria-hidden="true">
          <svg className="mf-cur-a" viewBox="0 0 24 24">
            <path d="M3 2.5l7.2 18.2 2.5-7.6 7.6-2.5z" />
          </svg>
          <svg className="mf-cur-p" viewBox="0 0 24 24">
            <path d="M2.6 21.4l3.1-8.5 9.7-9.7 5.4 5.4-9.7 9.7z" />
            <path className="ln" d="M2.6 21.4l6.6-6.6" />
            <circle cx="10.4" cy="13.6" r="1.3" />
          </svg>
          <b className="mf-cur-n v3-mono">Vinh</b>
          <i className="mf-cur-r" />
        </div>
      </div>
    </section>
  );
}
