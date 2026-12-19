"use client";

import { Fragment, useEffect, useId, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { soundEngine } from "@/app/version-2/components/audio-engine";
import { CONTACT_DATA } from "@/app/version-2/data/v2-portfolio";
import { FlipText } from "./flip-text";
import { SignatureAudioController, normalizeX } from "./signature-sound";
import { SplitTextReveal } from "./v3-text-fx";

gsap.registerPlugin(ScrollTrigger);

interface V3ContactSignatureProps {
  onBackToTop: () => void;
}

const MARQUEE_WORDS = ["Frontend", "Healthcare", "AI systems", "Motion"];
const CURVED_TEXT =
  "Let\u2019s work \u2726 Available for work \u2726 Ho Chi Minh City \u2726 ";
const ROTATE_ROLES = [
  "Web applications",
  "Healthcare SaaS",
  "Real-time UI",
  "AI workflows",
  "Creative frontend",
];
const CTA_SUB =
  "Full-time roles, freelance builds or product collabs. Tell me what you\u2019re shipping and I\u2019ll help make it fast and sharp.";
const SIG_NAME = "THANH VINH";

// Little-endian ABGR packed colors matching #EDECF1 and #FFFFFF
const PARTICLE_REST_ABGR = 0xfff1eced;
const PARTICLE_HOT_ABGR = 0xffffffff;

export function V3ContactSignature({ onBackToTop }: V3ContactSignatureProps) {
  const curveId = useId().replace(/:/g, "");
  const sectionRef = useRef<HTMLElement | null>(null);
  const mqWrapRef = useRef<HTMLDivElement | null>(null);
  const mqRowRef = useRef<HTMLDivElement | null>(null);
  const clWrapRef = useRef<HTMLDivElement | null>(null);
  const clMeasureRef = useRef<SVGTextElement | null>(null);
  const clPathRef = useRef<SVGPathElement | null>(null);
  const clTextPathRef = useRef<SVGTextPathElement | null>(null);
  const sigInnerRef = useRef<HTMLDivElement | null>(null);
  const subRef = useRef<HTMLParagraphElement | null>(null);
  const rotateMaskRef = useRef<HTMLSpanElement | null>(null);
  const mailBoxRef = useRef<HTMLDivElement | null>(null);
  const stampRef = useRef<HTMLSpanElement | null>(null);
  const lockupRef = useRef<HTMLDivElement | null>(null);
  const sigNameRef = useRef<HTMLParagraphElement | null>(null);
  const measureRef = useRef<HTMLSpanElement | null>(null);
  const measureValRef = useRef<HTMLElement | null>(null);

  const [copied, setCopied] = useState(false);
  const [sgnTime, setSgnTime] = useState("SGN --:--");
  const copyTimerRef = useRef<number>(0);

  // Live Ho Chi Minh City clock (Asia/Ho_Chi_Minh)
  useEffect(() => {
    const fmt = () => {
      try {
        const str = new Intl.DateTimeFormat("en-GB", {
          timeZone: "Asia/Ho_Chi_Minh",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }).format(new Date());
        setSgnTime(`SGN ${str}`);
      } catch {
        setSgnTime("SGN +07");
      }
    };
    fmt();
    const id = window.setInterval(fmt, 15000);
    return () => window.clearInterval(id);
  }, []);

  // 1. Velocity-skewed infinite marquee (reverses & tilts with scroll velocity)
  useEffect(() => {
    const wrap = mqWrapRef.current;
    const row = mqRowRef.current;
    if (!wrap || !row) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const firstTrack = row.firstElementChild as HTMLElement | null;
    if (!firstTrack) return;

    let trackW = firstTrack.offsetWidth || 1;
    let x = 0;
    let skew = 0;
    let active = false;
    let lastY = window.scrollY;
    let smoothVel = 0;

    const onResize = () => {
      trackW = firstTrack.offsetWidth || 1;
    };
    window.addEventListener("resize", onResize);
    document.fonts?.ready.then(onResize);

    const st = ScrollTrigger.create({
      trigger: wrap,
      start: "top bottom",
      end: "bottom top",
      onToggle: (self) => {
        active = self.isActive;
      },
    });

    const tick = (_time: number, deltaMs: number) => {
      const dt = Math.min(50, deltaMs);
      const sy = window.scrollY;
      const rawVel = (sy - lastY) / Math.max(8, dt);
      lastY = sy;
      smoothVel += (rawVel - smoothVel) * 0.16;

      if (!active || !trackW) return;

      const vel = smoothVel * 14;
      const targetSkew = Math.max(-9, Math.min(9, vel * 0.45));
      skew += (targetSkew - skew) * 0.12;
      const speedMul = 1 + Math.min(12, Math.abs(vel) * 0.5);
      const dir = vel < -0.05 ? 1 : -1;

      x += dir * 0.048 * dt * speedMul;
      if (x <= -trackW) x += trackW;
      if (x > 0) x -= trackW;

      row.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0) skewX(${skew.toFixed(2)}deg)`;
    };

    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      st.kill();
      window.removeEventListener("resize", onResize);
    };
  }, []);

  // 2. Draggable Curved SVG Text Loop
  useEffect(() => {
    const wrap = clWrapRef.current;
    const measureText = clMeasureRef.current;
    const pathEl = clPathRef.current;
    const textPath = clTextPathRef.current;
    if (!wrap || !measureText || !pathEl || !textPath) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let unitLen = 0;
    let offset = 0;
    let speed = -64;
    let dir = -1;
    let inView = false;
    let dragging = false;
    let dragStartX = 0;
    let dragDelta = 0;
    let lastOffsetStr = "";
    let lastY = window.scrollY;
    let scrollVel = 0;

    const setupText = () => {
      unitLen = measureText.getComputedTextLength();
      if (!unitLen) return;
      const totalPath = pathEl.getTotalLength();
      const count = Math.ceil(totalPath / unitLen) + 2;
      textPath.textContent = Array(count).fill(CURVED_TEXT).join("");
      offset = -unitLen;
      lastOffsetStr = "";
      textPath.setAttribute("startOffset", `${offset}px`);
    };

    setupText();
    document.fonts?.ready.then(setupText);
    window.addEventListener("resize", setupText);

    if (reduced) {
      return () => {
        window.removeEventListener("resize", setupText);
      };
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
      },
      { rootMargin: "15% 0px" }
    );
    io.observe(wrap);

    const onDown = (e: PointerEvent) => {
      dragging = true;
      dragStartX = e.clientX;
      dragDelta = 0;
      try {
        wrap.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    };

    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = (e.clientX - dragStartX) * (1440 / Math.max(1, wrap.clientWidth));
      dragStartX = e.clientX;
      offset += dx;
      dragDelta = dx;
    };

    const onUp = () => {
      if (!dragging) return;
      dragging = false;
      if (Math.abs(dragDelta) > 0.4) {
        dir = dragDelta > 0 ? 1 : -1;
      }
    };

    wrap.addEventListener("pointerdown", onDown);
    wrap.addEventListener("pointermove", onMove);
    wrap.addEventListener("pointerup", onUp);
    wrap.addEventListener("pointercancel", onUp);

    const tick = (_time: number, deltaMs: number) => {
      const dt = Math.min(0.05, deltaMs / 1000);
      const sy = window.scrollY;
      const raw = Math.abs(sy - lastY) / Math.max(0.016, dt) / 60;
      lastY = sy;
      scrollVel += (raw - scrollVel) * Math.min(1, dt * 8);

      if (!inView || !unitLen) return;

      const targetSpeed = dir * 64 * (1 + Math.min(6, scrollVel * 0.14));
      speed += (targetSpeed - speed) * (1 - Math.exp(-dt * 3));
      if (!dragging) offset += speed * dt;

      if (offset <= -unitLen * 2) offset += unitLen;
      if (offset > 0) offset -= unitLen;

      const str = offset.toFixed(1);
      if (str !== lastOffsetStr) {
        lastOffsetStr = str;
        textPath.setAttribute("startOffset", `${str}px`);
      }
    };

    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      io.disconnect();
      wrap.removeEventListener("pointerdown", onDown);
      wrap.removeEventListener("pointermove", onMove);
      wrap.removeEventListener("pointerup", onUp);
      wrap.removeEventListener("pointercancel", onUp);
      window.removeEventListener("resize", setupText);
    };
  }, []);

  // 3. Parallax curtain entry + Scroll-scrubbed highlight on CTA subcopy
  useEffect(() => {
    const section = sectionRef.current;
    const inner = sigInnerRef.current;
    const sub = subRef.current;
    if (!section || !inner) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        inner,
        { yPercent: -6 },
        {
          yPercent: 0,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top bottom",
            end: "top 25%",
            scrub: true,
          },
        }
      );
    }, section);

    let io: IntersectionObserver | null = null;
    let updateSub: (() => void) | null = null;
    if (sub) {
      const words = Array.from(sub.querySelectorAll<HTMLElement>(".svc-hl-w"));
      const prev = new Array<number>(words.length).fill(-1);
      let visible = false;
      io = new IntersectionObserver(
        ([e]) => {
          visible = e.isIntersecting;
        },
        { rootMargin: "20% 0px" }
      );
      io.observe(sub);

      updateSub = () => {
        if (!visible) return;
        const r = sub.getBoundingClientRect();
        const vh = window.innerHeight || 1;
        const mid = r.top + r.height * 0.5;
        const start = vh * 0.92;
        const end = vh * 0.56;
        const prog =
          Math.min(1, Math.max(0, (start - mid) / Math.max(1, start - end))) *
          (words.length + 2);
        for (let i = 0; i < words.length; i++) {
          const op =
            Math.round((0.2 + 0.8 * Math.min(1, Math.max(0, prog - i))) * 100) /
            100;
          if (op !== prev[i]) {
            prev[i] = op;
            words[i].style.opacity = String(op);
          }
        }
      };
      gsap.ticker.add(updateSub);
      updateSub();
    }

    return () => {
      if (updateSub) gsap.ticker.remove(updateSub);
      io?.disconnect();
      ctx.revert();
    };
  }, []);

  // 4. Kinetic char-flipping role rotator ("Available for [ ... ]")
  useEffect(() => {
    const mask = rotateMaskRef.current;
    if (!mask) return;

    const makeWord = (text: string) => {
      const w = document.createElement("span");
      w.className = "sig-rt-word";
      for (const ch of text) {
        const s = document.createElement("span");
        s.className = "sig-rt-ch";
        s.textContent = ch === " " ? "\u00A0" : ch;
        w.appendChild(s);
      }
      return w;
    };

    mask.textContent = "";
    let idx = 0;
    let current = makeWord(ROTATE_ROLES[0]);
    mask.appendChild(current);

    const raf = requestAnimationFrame(() => {
      mask.style.width = `${current.offsetWidth}px`;
    });

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return () => cancelAnimationFrame(raf);
    }

    let timer = 0;
    const rotate = () => {
      if (document.hidden) return;
      idx = (idx + 1) % ROTATE_ROLES.length;
      const next = makeWord(ROTATE_ROLES[idx]);
      next.style.position = "absolute";
      next.style.left = "0";
      next.style.top = "0";
      mask.appendChild(next);

      const nextW = next.offsetWidth;
      const prev = current;
      gsap.set(next.children, { yPercent: 115 });
      gsap.to(prev.children, {
        yPercent: -120,
        duration: 0.26,
        ease: "power2.in",
        stagger: { amount: 0.1, from: "end" },
        onComplete: () => prev.remove(),
      });
      gsap.to(mask, {
        width: nextW,
        duration: 0.5,
        ease: "power3.inOut",
        delay: 0.12,
      });
      gsap.to(next.children, {
        yPercent: 0,
        duration: 0.55,
        ease: "back.out(1.4)",
        stagger: { amount: 0.16 },
        delay: 0.36,
        onComplete: () => {
          next.style.position = "";
          next.style.left = "";
          next.style.top = "";
        },
      });
      current = next;
    };

    const io = new IntersectionObserver(([entry]) => {
      window.clearInterval(timer);
      if (entry.isIntersecting) {
        timer = window.setInterval(rotate, 2400);
      }
    });
    io.observe(mask);

    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(timer);
      io.disconnect();
      gsap.killTweensOf(mask);
    };
  }, []);

  // 5. Giant Interactive Pixel-Particle Signature ("THANH VINH.") + Cap-Height Guides
  useEffect(() => {
    const lockup = lockupRef.current;
    const nameEl = sigNameRef.current;
    const measureEl = measureRef.current;
    if (!lockup || !nameEl) return;

    const guides = Array.from(lockup.querySelectorAll<HTMLElement>(".sig-guide"));
    const chars = Array.from(nameEl.querySelectorAll<HTMLElement>(".sg-ch"));

    const updateMeasure = () => {
      if (!measureEl || getComputedStyle(measureEl).display === "none") return;
      if (measureValRef.current) {
        measureValRef.current.textContent = String(
          Math.round(measureEl.offsetHeight)
        );
      }
      const lRect = lockup.getBoundingClientRect();
      const nRect = nameEl.getBoundingClientRect();
      const margin = window.innerWidth * 0.05;
      const left = Math.max(
        -margin + 4,
        Math.round(nRect.left - lRect.left - measureEl.offsetWidth - 12)
      );
      measureEl.style.left = `${left}px`;
    };

    updateMeasure();
    document.fonts?.ready.then(updateMeasure);
    window.addEventListener("resize", updateMeasure);

    const sigAudio = new SignatureAudioController();

    const onVisibilityChange = () => {
      if (document.hidden) sigAudio.reset();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    let onVisualBurst: ((clientX: number, clientY: number) => void) | null =
      null;
    const onClick = (e: MouseEvent) => {
      const rect = nameEl.getBoundingClientRect();
      const normX = normalizeX(e.clientX, rect.left, rect.width);
      const burst = sigAudio.evaluateBurst({
        nowMs: performance.now(),
        normX,
        hidden: document.hidden,
      });
      if (burst) {
        soundEngine.playParticleBurst(burst.chordHz);
      }
      onVisualBurst?.(e.clientX, e.clientY);
    };
    nameEl.addEventListener("click", onClick);

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) {
      return () => {
        sigAudio.reset();
        document.removeEventListener("visibilitychange", onVisibilityChange);
        nameEl.removeEventListener("click", onClick);
        window.removeEventListener("resize", updateMeasure);
      };
    }

    const finePointer = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;

    const ctx = gsap.context(() => {
      const guideTl = gsap.timeline({ paused: true });
      if (!finePointer) {
        guideTl.from(
          chars,
          {
            yPercent: 100,
            opacity: 0,
            duration: 0.9,
            ease: "expo.out",
            stagger: { each: 0.04, from: "random" },
          },
          0
        );
      }
      guideTl
        .from(
          guides,
          {
            scaleX: 0,
            transformOrigin: "50% 50%",
            duration: 0.9,
            ease: "expo.out",
          },
          0.1
        )
        .from(measureEl, { opacity: 0, duration: 0.3 }, 0.4);

      ScrollTrigger.create({
        trigger: lockup,
        start: "top 82%",
        onEnter: () => guideTl.play(),
        onLeaveBack: () => guideTl.reverse(),
      });
    }, lockup);

    if (!finePointer) {
      onVisualBurst = () => {
        if (!chars.length) return;
        gsap.fromTo(
          chars,
          { scale: 1, opacity: 1 },
          {
            scale: 1.07,
            opacity: 0.72,
            duration: 0.16,
            yoyo: true,
            repeat: 1,
            ease: "power2.out",
            stagger: { amount: 0.18, from: "center" },
            overwrite: "auto",
          }
        );
      };
      return () => {
        sigAudio.reset();
        gsap.killTweensOf(chars);
        document.removeEventListener("visibilitychange", onVisibilityChange);
        nameEl.removeEventListener("click", onClick);
        window.removeEventListener("resize", updateMeasure);
        ctx.revert();
      };
    }

    // Desktop Pixel-Particle Engine (scroll-to-form + mouse repulsion + spring return)
    const canvas = document.createElement("canvas");
    canvas.className = "pt-canvas";
    canvas.setAttribute("aria-hidden", "true");
    nameEl.appendChild(canvas);
    const pCtx = canvas.getContext("2d");
    if (!pCtx) {
      canvas.remove();
      return () => {
        sigAudio.reset();
        document.removeEventListener("visibilitychange", onVisibilityChange);
        nameEl.removeEventListener("click", onClick);
        window.removeEventListener("resize", updateMeasure);
        ctx.revert();
      };
    }

    let disposed = false;

    let cw = 0;
    let ch = 0;
    let leftOff = 0;
    let topOff = 0;
    let padX = 0;
    let padY = 0;
    let step = 3;
    let count = 0;
    let tx = new Float32Array(0);
    let ty = new Float32Array(0);
    let px = new Float32Array(0);
    let py = new Float32Array(0);
    let vx = new Float32Array(0);
    let vy = new Float32Array(0);
    let sx = new Float32Array(0);
    let sy = new Float32Array(0);
    let delayArr = new Float32Array(0);
    let imgData: ImageData | null = null;
    let buf32: Uint32Array | null = null;
    let lastW = 0;
    let lastH = 0;
    let lastFs = 0;
    let built = false;
    let forming = false;
    let physicsOn = false;
    let settledDots = false;
    let ptrX = -1e4;
    let ptrY = -1e4;
    let prevPtrX = -1e4;
    let prevPtrY = -1e4;
    let velX = 0;
    let velY = 0;
    let pointerInside = false;
    let hadPrev = false;
    let idleFrames = 0;
    let lastFormP = -1;

    const sampleGlyphs = () => {
      const rect = nameEl.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2 || !chars.length) return;
      padX = rect.width * 0.04;
      padY = rect.height * 0.42;
      cw = Math.round(rect.width + padX * 2);
      ch = Math.round(rect.height + padY * 2);
      leftOff = rect.left - padX;
      topOff = rect.top - padY;

      canvas.width = cw;
      canvas.height = ch;
      canvas.style.left = `${-padX}px`;
      canvas.style.top = `${-padY}px`;
      canvas.style.width = `${cw}px`;
      canvas.style.height = `${ch}px`;

      const off = document.createElement("canvas");
      off.width = cw;
      off.height = ch;
      const oCtx = off.getContext("2d", { willReadFrequently: true });
      if (!oCtx) return;

      const cs = getComputedStyle(chars[0]);
      const fs = parseFloat(cs.fontSize);
      oCtx.font = `${cs.fontWeight} ${fs}px ${cs.fontFamily}`;
      oCtx.fillStyle = "#fff";
      oCtx.textBaseline = "alphabetic";

      const m = oCtx.measureText("T");
      const asc = m.fontBoundingBoxAscent || fs * 0.72;
      const desc = m.fontBoundingBoxDescent || fs * 0.2;

      for (const chEl of chars) {
        const cr = chEl.getBoundingClientRect();
        oCtx.fillText(
          chEl.textContent || "",
          cr.left - leftOff,
          cr.top - topOff + (cr.height - (asc + desc)) / 2 + asc
        );
      }

      step = Math.max(2, Math.round(fs / 68));
      const data = oCtx.getImageData(0, 0, cw, ch).data;
      const pts: number[] = [];
      for (let y = 0; y < ch; y += step) {
        for (let x = 0; x < cw; x += step) {
          const alpha = data[((y + (step >> 1)) * cw + x + (step >> 1)) * 4 + 3];
          if (alpha > 110) pts.push(x, y);
        }
      }

      count = pts.length / 2;
      tx = new Float32Array(count);
      ty = new Float32Array(count);
      px = new Float32Array(count);
      py = new Float32Array(count);
      vx = new Float32Array(count);
      vy = new Float32Array(count);
      sx = new Float32Array(count);
      sy = new Float32Array(count);
      delayArr = new Float32Array(count);

      for (let i = 0; i < count; i++) {
        tx[i] = px[i] = pts[i * 2];
        ty[i] = py[i] = pts[i * 2 + 1];
        sx[i] = Math.random() * cw;
        sy[i] = Math.random() * ch;
        delayArr[i] = Math.random() * 0.4 + (tx[i] / Math.max(1, cw)) * 0.12;
      }

      imgData = pCtx.createImageData(cw, ch);
      buf32 = new Uint32Array(imgData.data.buffer);
      lastW = rect.width;
      lastH = rect.height;
      lastFs = fs;
      built = true;
    };

    const needsRebuild = () => {
      const r = nameEl.getBoundingClientRect();
      return (
        Math.abs(r.width - lastW) > 1 ||
        Math.abs(r.height - lastH) > 1 ||
        parseFloat(getComputedStyle(chars[0]).fontSize) !== lastFs
      );
    };

    const drawSettled = () => {
      if (physicsOn || forming) return;
      if (!built || needsRebuild()) {
        sampleGlyphs();
        settledDots = false;
      }
      if (settledDots || !buf32 || !imgData) return;
      const dot = Math.max(1, step - 1);
      buf32.fill(0);
      for (let i = 0; i < count; i++) {
        px[i] = tx[i];
        py[i] = ty[i];
        vx[i] = vy[i] = 0;
        const ix = tx[i] | 0;
        const iy = ty[i] | 0;
        for (let dy = 0; dy < dot; dy++) {
          const row = (iy + dy) * cw + ix;
          for (let dx = 0; dx < dot; dx++) buf32[row + dx] = PARTICLE_REST_ABGR;
        }
      }
      pCtx.putImageData(imgData, 0, 0);
      settledDots = true;
      nameEl.classList.add("is-dots");
    };

    const renderForm = (progress: number, force = false) => {
      if (disposed) return;
      if (progress >= 0.985) {
        lastFormP = 1;
        const wasForming = forming;
        if (forming) {
          forming = false;
          nameEl.classList.remove("is-forming");
          settledDots = false;
        }
        drawSettled();
        if (
          sigAudio.evaluateSettle({
            nowMs: performance.now(),
            wasForming,
            isSettled: true,
            hidden: document.hidden,
          })
        ) {
          soundEngine.playParticleSettle();
        }
        return;
      }
      if (
        physicsOn ||
        (!force && Math.abs(progress - lastFormP) < 0.002) ||
        (force && progress <= 0 && !forming)
      ) {
        return;
      }
      lastFormP = progress;
      if (!built || (!forming && needsRebuild())) sampleGlyphs();
      if (!buf32 || !imgData) return;

      if (!forming) {
        forming = true;
        settledDots = false;
        nameEl.classList.add("is-forming");
      }

      const dot = Math.max(1, step - 1);
      buf32.fill(0);
      for (let i = 0; i < count; i++) {
        const u = Math.min(1, Math.max(0, (progress - delayArr[i]) / 0.48));
        const ease = 1 - (1 - u) * (1 - u) * (1 - u);
        const ix = (sx[i] + (tx[i] - sx[i]) * ease) | 0;
        const iy = (sy[i] + (ty[i] - sy[i]) * ease) | 0;
        if (ix < 0 || iy < 0 || ix + step > cw || iy + step > ch) continue;
        const col = u < 0.9 ? PARTICLE_HOT_ABGR : PARTICLE_REST_ABGR;
        for (let dy = 0; dy < dot; dy++) {
          const row = (iy + dy) * cw + ix;
          for (let dx = 0; dx < dot; dx++) buf32[row + dx] = col;
        }
      }
      pCtx.putImageData(imgData, 0, 0);
    };

    let formSt: ScrollTrigger | null = null;
    const atBottom = () =>
      document.documentElement.scrollHeight -
        window.innerHeight -
        window.scrollY <
      4;
    const getFormProgress = () => {
      if (!formSt) return 0;
      if (atBottom()) return 1;
      return Math.min(
        1,
        Math.max(
          0,
          (formSt.scroll() - formSt.start) / Math.max(1, formSt.end - formSt.start)
        )
      );
    };

    const stopPhysics = () => {
      if (!physicsOn) return;
      physicsOn = false;
      gsap.ticker.remove(stepPhysics);
      nameEl.classList.remove("is-particles");
      renderForm(getFormProgress(), true);
    };

    const stepPhysics = () => {
      if (!buf32 || !imgData) return;
      const rect = nameEl.getBoundingClientRect();
      leftOff = rect.left - padX;
      topOff = rect.top - padY;

      const rad = Math.max(90, lastFs * 0.6);
      const rad2 = rad * rad;
      const mx = ptrX - leftOff;
      const my = ptrY - topOff;
      const dotRest = Math.max(1, step - 1);
      const active =
        pointerInside &&
        ptrX >= rect.left - padX &&
        ptrX <= rect.right + padX &&
        ptrY >= rect.top - padY &&
        ptrY <= rect.bottom + padY;

      if (active && hadPrev) {
        const dx = Math.max(-45, Math.min(45, ptrX - prevPtrX));
        const dy = Math.max(-45, Math.min(45, ptrY - prevPtrY));
        velX = velX * 0.45 + dx * 0.55;
        velY = velY * 0.45 + dy * 0.55;
      } else {
        velX = velY = 0;
      }
      prevPtrX = ptrX;
      prevPtrY = ptrY;
      hadPrev = active;

      buf32.fill(0);
      let moving = 0;
      let interacted = 0;
      for (let i = 0; i < count; i++) {
        const dx = px[i] - mx;
        const dy = py[i] - my;
        const d2 = dx * dx + dy * dy;
        if (active && d2 < rad2 && d2 > 0.01) {
          const dist = Math.sqrt(d2);
          const f = 1 - dist / rad;
          const f2 = f * f;
          vx[i] += velX * f2 * 0.34 + (dx / dist) * f * 1.1;
          vy[i] += velY * f2 * 0.34 + (dy / dist) * f * 1.1;
          interacted++;
        }
        vx[i] = (vx[i] + (tx[i] - px[i]) * 0.045) * 0.925;
        vy[i] = (vy[i] + (ty[i] - py[i]) * 0.045) * 0.925;
        px[i] += vx[i];
        py[i] += vy[i];

        const spd = Math.abs(vx[i]) + Math.abs(vy[i]);
        const disp = Math.abs(px[i] - tx[i]) + Math.abs(py[i] - ty[i]);
        if (spd > 0.05 || disp > 0.3) moving++;

        const hot = spd > 1.2;
        const col = hot ? PARTICLE_HOT_ABGR : PARTICLE_REST_ABGR;
        const sz = hot ? step : dotRest;
        const ix = px[i] | 0;
        const iy = py[i] | 0;
        if (ix < 0 || iy < 0 || ix + step > cw || iy + step > ch) continue;
        for (let oy = 0; oy < sz; oy++) {
          const row = (iy + oy) * cw + ix;
          for (let ox = 0; ox < sz; ox++) buf32[row + ox] = col;
        }
      }

      if (active && interacted > 0) {
        const pointerSpeedPx = Math.hypot(velX, velY);
        const normX = normalizeX(ptrX, rect.left, rect.width);
        const grain = sigAudio.evaluateBrush({
          nowMs: performance.now(),
          normX,
          pointerSpeedPx,
          displacedCount: interacted,
          hidden: document.hidden,
        });
        if (grain) {
          soundEngine.playParticleGrain(grain);
        }
      }

      pCtx.putImageData(imgData, 0, 0);
      idleFrames = !active && moving === 0 ? idleFrames + 1 : 0;
      if (idleFrames > 10) stopPhysics();
    };

    const startPhysics = () => {
      if (forming && !physicsOn) renderForm(getFormProgress(), true);
      if (forming && getFormProgress() >= 0.9) renderForm(1, true);
      if (physicsOn || forming) return;
      if (!built || needsRebuild()) sampleGlyphs();
      physicsOn = true;
      idleFrames = 0;
      settledDots = false;
      hadPrev = false;
      nameEl.classList.add("is-dots");
      stepPhysics();
      nameEl.classList.add("is-particles");
      gsap.ticker.add(stepPhysics);
    };

    const applyShockwave = (clientX: number, clientY: number) => {
      startPhysics();
      if (!physicsOn || !built) return;
      const rect = nameEl.getBoundingClientRect();
      leftOff = rect.left - padX;
      topOff = rect.top - padY;
      const cx = clientX - leftOff;
      const cy = clientY - topOff;
      const shockRad = Math.max(140, lastFs * 0.95);
      const shockRad2 = shockRad * shockRad;
      idleFrames = 0;

      for (let i = 0; i < count; i++) {
        const dx = px[i] - cx;
        const dy = py[i] - cy;
        const d2 = dx * dx + dy * dy;
        if (d2 >= shockRad2) continue;
        const dist = Math.sqrt(d2);
        if (dist < 0.01) {
          const angle = Math.random() * Math.PI * 2;
          vx[i] += Math.cos(angle) * 6;
          vy[i] += Math.sin(angle) * 6;
        } else {
          const impulse = (1 - dist / shockRad) * 14;
          vx[i] += (dx / dist) * impulse;
          vy[i] += (dy / dist) * impulse;
        }
      }
    };
    onVisualBurst = applyShockwave;

    const resetParticles = () => {
      stopPhysics();
      built = false;
      settledDots = false;
      nameEl.classList.remove("is-dots");
    };

    const onEnter = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointerInside = true;
      startPhysics();
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      ptrX = e.clientX;
      ptrY = e.clientY;
      pointerInside = true;
      if (!physicsOn) startPhysics();
    };
    const onLeave = () => {
      pointerInside = false;
      ptrX = ptrY = -1e4;
      sigAudio.reset();
    };

    nameEl.addEventListener("pointerenter", onEnter);
    nameEl.addEventListener("pointermove", onMove);
    nameEl.addEventListener("pointerleave", onLeave);
    window.addEventListener("resize", resetParticles);

    formSt = ScrollTrigger.create({
      trigger: lockup,
      start: "top 98%",
      end: "top 44%",
      scrub: 0.7,
      onUpdate: (self) => renderForm(atBottom() ? 1 : self.progress),
      onRefresh: (self) => renderForm(atBottom() ? 1 : self.progress),
    });

    const fontsReady = document.fonts?.ready.then(() => {
      if (disposed) return;
      sampleGlyphs();
      renderForm(getFormProgress(), true);
    });
    void fontsReady;

    return () => {
      disposed = true;
      sigAudio.reset();
      stopPhysics();
      formSt?.kill();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      nameEl.removeEventListener("click", onClick);
      nameEl.removeEventListener("pointerenter", onEnter);
      nameEl.removeEventListener("pointermove", onMove);
      nameEl.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", resetParticles);
      window.removeEventListener("resize", updateMeasure);
      nameEl.classList.remove("is-dots", "is-particles", "is-forming");
      canvas.remove();
      ctx.revert();
    };
  }, []);

  // Cleanup copy timer on unmount
  useEffect(() => {
    return () => window.clearTimeout(copyTimerRef.current);
  }, []);

  const handleCopyEmail = async () => {
    soundEngine.playClick();
    let ok = false;
    try {
      await navigator.clipboard.writeText(CONTACT_DATA.email);
      ok = true;
    } catch {
      ok = false;
    }

    setCopied(true);
    const stamp = stampRef.current;
    if (stamp) {
      stamp.textContent = ok ? "COPIED" : "EMAIL";
      gsap.killTweensOf(stamp);
      gsap.fromTo(
        stamp,
        { scale: 2, rotate: -6, opacity: 0, yPercent: -50 },
        {
          scale: 1,
          rotate: -6,
          opacity: 1,
          yPercent: -50,
          duration: 0.34,
          ease: "back.out(1.8)",
        }
      );
    }

    window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => {
      setCopied(false);
      if (stamp) {
        gsap.to(stamp, {
          opacity: 0,
          scale: 0.85,
          duration: 0.28,
          ease: "power2.in",
        });
      }
    }, 2000);
  };

  const subWords = CTA_SUB.split(" ");

  return (
    <section
      ref={sectionRef}
      id="contact"
      aria-labelledby="h-contact"
      className="v3-sig-section relative z-10 bg-transparent"
    >
      {/* Top Transition: Velocity-Skewed Marquee + Draggable Curved SVG Text */}
      <div ref={mqWrapRef} className="sig-mq" aria-hidden="true">
        <div ref={mqRowRef} className="sig-mq-row">
          {[0, 1].map((dup) => (
            <div key={dup} className="sig-mq-track">
              {MARQUEE_WORDS.map((word) => (
                <Fragment key={`${dup}-${word}`}>
                  <span>{word}</span>
                  <i className="sig-mq-sq" />
                </Fragment>
              ))}
            </div>
          ))}
        </div>

        <div ref={clWrapRef} className="sig-cl" data-cursor="Drag">
          <svg
            viewBox="0 0 1440 222"
            className="sig-cl-svg"
            aria-hidden="true"
          >
            <path
              ref={clPathRef}
              id={curveId}
              d="M-100,80 Q720,320 1540,80"
              fill="none"
            />
            <text ref={clMeasureRef} className="sig-cl-text" opacity="0">
              {CURVED_TEXT}
            </text>
            <text className="sig-cl-text">
              <textPath ref={clTextPathRef} href={`#${curveId}`} />
            </text>
          </svg>
        </div>
      </div>

      {/* Contact CTA + Email Rubber Stamp + Socials + Particle Signature + Footer */}
      <div className="sig-clip">
        <div ref={sigInnerRef} className="sig-inner">
          {/* 08 · CTA Header */}
          <div className="sig-cta">
            <div className="sig-cta-eyebrow v3-mono flex items-center gap-3 text-[11px] tracking-[0.2em] text-[#A4A2A9] uppercase">
              <span className="border border-[#EDECF1]/20 px-2 py-0.5 text-[#EDECF1]/80">
                08
              </span>
              <span>Contact</span>
            </div>

            <h2 id="h-contact" className="sig-cta-title">
              <SplitTextReveal
                as="span"
                text="Next frame:"
                mode="chars"
                className="block"
              />
              <span className="inline-block">
                <SplitTextReveal
                  as="span"
                  text="yours"
                  mode="chars"
                  className="inline"
                />
                <span
                  className="ml-2 inline-block size-[0.14em] bg-[#B4A1FB] align-baseline"
                  aria-hidden="true"
                />
              </span>
            </h2>

            <p ref={subRef} className="sig-cta-sub">
              {subWords.map((word, idx) => (
                <Fragment key={`${word}-${idx}`}>
                  <span className="svc-hl-w">{word}</span>
                  {idx < subWords.length - 1 ? " " : null}
                </Fragment>
              ))}
            </p>
          </div>

          {/* Available-for Rotator + Giant Figma Email Copy + 4-Col Socials */}
          <div className="sig-contact">
            <p className="sig-contact-eyebrow v3-mono">
              <i className="sig-live" aria-hidden="true" />
              <span>Available for</span>
              <span className="sig-rt">
                <span className="sr-only">{ROTATE_ROLES.join(", ")}</span>
                <span
                  ref={rotateMaskRef}
                  className="sig-rt-mask"
                  aria-hidden="true"
                />
              </span>
            </p>

            <div
              ref={mailBoxRef}
              className={`sig-mail${copied ? " is-copied" : ""}`}
            >
              <span className="sig-mail-tag v3-mono" aria-hidden="true">
                Text / Email &mdash; click to copy
              </span>
              <button
                type="button"
                onClick={handleCopyEmail}
                data-cursor="Copy"
                className="sig-mail-btn"
              >
                {CONTACT_DATA.email}
              </button>
              <i className="sig-mail-hd tl" aria-hidden="true" />
              <i className="sig-mail-hd tr" aria-hidden="true" />
              <i className="sig-mail-hd bl" aria-hidden="true" />
              <i className="sig-mail-hd br" aria-hidden="true" />
              <span
                ref={stampRef}
                className="sig-mail-stamp v3-mono"
                aria-hidden="true"
              >
                COPIED
              </span>
              <span className="sr-only" role="status" aria-live="polite">
                {copied ? "Email address copied to clipboard" : ""}
              </span>
            </div>

            <ul className="sig-socials v3-mono">
              <li>
                <a
                  href="https://github.com/thzinhIT"
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="GitHub"
                >
                  <span>GH</span>
                  <span>@thzinhIT</span>
                  <i aria-hidden="true">&#8599;</i>
                </a>
              </li>
              <li>
                <a
                  href="https://www.linkedin.com/in/thanh-vinh-dev/"
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="LinkedIn"
                >
                  <span>IN</span>
                  <span>Nguyen Thanh Vinh</span>
                  <i aria-hidden="true">&#8599;</i>
                </a>
              </li>
              <li>
                <a
                  href="/cv-nguyen-thanh-vinh.pdf"
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="PDF"
                >
                  <span>CV</span>
                  <span>Download r&eacute;sum&eacute;</span>
                  <i aria-hidden="true">&#8599;</i>
                </a>
              </li>
              <li>
                <a href={`mailto:${CONTACT_DATA.email}`} data-cursor="Email">
                  <span>@</span>
                  <span>Write an email</span>
                  <i aria-hidden="true">&#8599;</i>
                </a>
              </li>
            </ul>
          </div>

          {/* Giant Interactive Particle Signature Lockup */}
          <div ref={lockupRef} className="sig-lockup">
            <span
              ref={measureRef}
              className="sig-measure v3-mono"
              aria-hidden="true"
            >
              <i />
              <b ref={measureValRef}>94</b>
            </span>
            <p ref={sigNameRef} className="sig-name" aria-label={SIG_NAME}>
              {Array.from(SIG_NAME).map((ch, idx) => (
                <span key={`${ch}-${idx}`} className="sg-ch">
                  {ch === " " ? "\u00A0" : ch}
                </span>
              ))}
              <i className="sig-name-sq" aria-hidden="true" />
            </p>
            <i className="sig-guide sig-guide--top" aria-hidden="true" />
            <i className="sig-guide sig-guide--base" aria-hidden="true" />
            <p className="sig-line v3-mono">
              Frontend engineer &amp; AI web builder
            </p>
            <p className="sig-line2 v3-mono">
              Human craft &nbsp;&times;&nbsp; Modern speed
            </p>
          </div>

          {/* Minimal 3-Column Footer with Live Ho Chi Minh City Clock */}
          <footer className="sig-foot v3-mono">
            <span>&copy; 2026 Nguyen Thanh Vinh</span>
            <span className="sig-foot-time" aria-hidden="true">
              {sgnTime}
            </span>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onBackToTop();
              }}
              data-cursor="Top"
              className="sig-foot-top v3-flip-trigger"
            >
              <FlipText text="Back to top ↑" backClassName="text-[#B4A1FB]" />
            </button>
          </footer>
        </div>
      </div>
    </section>
  );
}
