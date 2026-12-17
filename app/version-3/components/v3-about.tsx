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
} from "@icons-pack/react-simple-icons";
import { EXPERIENCE_DATA } from "@/app/version-2/data/v2-portfolio";

gsap.registerPlugin(ScrollTrigger);

const BAYER_4X4 = [
  0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5,
].map((v) => (v + 0.5) / 16);

const INK_RGB: [number, number, number] = [11, 9, 17];
const PAPER_RGB: [number, number, number] = [237, 236, 241];

const LOOP_PHRASES = [
  "Web platforms",
  "Healthcare SaaS",
  "Real-time UI",
  "AI experiences",
  "Motion craft",
];

const DISCIPLINES = [
  "Frontend architecture",
  "Healthcare & clinical UI",
  "Real-time Socket.io & WebRTC",
  "AI vision & workflows",
  "Interactive motion & WebGL",
  "Design systems & performance",
];

const ABOUT_TOOLS = [
  { name: "React 19", Icon: SiReact },
  { name: "Next.js", Icon: SiNextdotjs },
  { name: "TypeScript", Icon: SiTypescript },
  { name: "Tailwind CSS", Icon: SiTailwindcss },
  { name: "Angular", Icon: SiAngular },
  { name: "TanStack Query", Icon: SiReactquery },
  { name: "Socket.io", Icon: SiSocketdotio },
  { name: "GSAP", Icon: SiGreensock },
  { name: "Three.js", Icon: SiThreedotjs },
  { name: "Gemini Vision", Icon: SiGooglegemini },
  { name: "Figma", Icon: SiFigma },
  { name: "Git / GitHub", Icon: SiGit },
];

const LEDE_TEXT =
  "Hi, I’m Thanh Vinh. A frontend engineer from Ho Chi Minh City turning complex products into fast, tactile web interfaces.";

function Mark({ children }: { children: string }) {
  return (
    <mark>
      <span className="mk">{children}</span>
    </mark>
  );
}

export function V3About() {
  const aboutRef = useRef<HTMLDivElement | null>(null);
  const figRef = useRef<HTMLElement | null>(null);
  const mediaRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const dimWRef = useRef<HTMLElement | null>(null);
  const dimHRef = useRef<HTMLElement | null>(null);
  const ledeRef = useRef<HTMLParagraphElement | null>(null);
  const loopWrapRef = useRef<HTMLSpanElement | null>(null);
  const loopListRef = useRef<HTMLSpanElement | null>(null);
  const loopSelRef = useRef<HTMLSpanElement | null>(null);
  const bodyRef = useRef<HTMLParagraphElement | null>(null);
  const colsRef = useRef<HTMLDivElement | null>(null);

  // 1. Portrait clip-path curtain reveal + live W x H pixel readout
  useEffect(() => {
    const about = aboutRef.current;
    const fig = figRef.current;
    const img = imgRef.current;
    if (!about || !fig || !img) return;

    const updateDims = () => {
      if (dimWRef.current) {
        dimWRef.current.textContent = String(Math.round(img.clientWidth) || 480);
      }
      if (dimHRef.current) {
        dimHRef.current.textContent = String(Math.round(img.clientHeight) || 600);
      }
    };

    const ro = new ResizeObserver(updateDims);
    ro.observe(img);
    img.addEventListener("load", updateDims);
    updateDims();

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      about.classList.add("is-in");
      return () => {
        ro.disconnect();
        img.removeEventListener("load", updateDims);
      };
    }

    const trigger = ScrollTrigger.create({
      trigger: fig,
      start: "top 94%",
      onEnter: () => about.classList.add("is-in"),
      onLeaveBack: () => about.classList.remove("is-in"),
    });

    return () => {
      trigger.kill();
      ro.disconnect();
      img.removeEventListener("load", updateDims);
    };
  }, []);

  // 2. Bayer 4x4 Ordered Dither Organic Blob Lens (Canvas 2D on hover)
  useEffect(() => {
    const media = mediaRef.current;
    const img = imgRef.current;
    if (!media || !img) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const finePointer = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;
    if (reduced || !finePointer) return;

    const canvas = document.createElement("canvas");
    canvas.className = "dl-canvas";
    canvas.setAttribute("aria-hidden", "true");
    media.appendChild(canvas);

    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const srcCanvas = document.createElement("canvas");
    const srcCtx = srcCanvas.getContext("2d", { willReadFrequently: true });
    if (!ctx || !srcCtx) {
      canvas.remove();
      return;
    }

    const pixelScale = 2;
    let cw = 1;
    let ch = 1;
    let ptrX = -1;
    let ptrY = -1;
    let hovering = false;
    let radiusFactor = 0;
    let rafId = 0;
    const startTime = performance.now();

    const resize = () => {
      const r = media.getBoundingClientRect();
      cw = Math.max(1, Math.round(r.width / pixelScale));
      ch = Math.max(1, Math.round(r.height / pixelScale));
      canvas.width = srcCanvas.width = cw;
      canvas.height = srcCanvas.height = ch;
    };

    const ro = new ResizeObserver(resize);
    ro.observe(media);
    resize();

    const renderLens = (now: number) => {
      rafId = 0;
      radiusFactor += ((hovering ? 1 : 0) - radiusFactor) * 0.14;
      if (radiusFactor < 0.01 && !hovering) {
        ctx.clearRect(0, 0, cw, ch);
        radiusFactor = 0;
        return;
      }

      if (!img.complete || !img.naturalWidth) {
        rafId = requestAnimationFrame(renderLens);
        return;
      }

      const natW = img.naturalWidth;
      const natH = img.naturalHeight;
      const fit = Math.max(cw / natW, ch / natH);
      const drawW = natW * fit;
      const drawH = natH * fit;

      try {
        srcCtx.drawImage(
          img,
          (cw - drawW) * 0.5,
          (ch - drawH) * 0.24,
          drawW,
          drawH
        );
      } catch {
        rafId = requestAnimationFrame(renderLens);
        return;
      }

      const srcData = srcCtx.getImageData(0, 0, cw, ch).data;
      const outImg = ctx.createImageData(cw, ch);
      const outData = outImg.data;

      const t = (now - startTime) / 1000;
      const cx = ptrX / pixelScale;
      const cy = ptrY / pixelScale;
      const baseR = Math.min(cw, ch) * 0.34 * radiusFactor;

      const x0 = Math.max(0, Math.floor(cx - baseR * 1.4));
      const x1 = Math.min(cw, Math.ceil(cx + baseR * 1.4));
      const y0 = Math.max(0, Math.floor(cy - baseR * 1.4));
      const y1 = Math.min(ch, Math.ceil(cy + baseR * 1.4));

      const frameJitter = Math.floor(t * 14);
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          const dx = x - cx;
          const dy = y - cy;
          const ang = Math.atan2(dy, dx);
          const blobR =
            baseR *
              (1 +
                0.16 * Math.sin(ang * 5 + t * 1.7) +
                0.09 * Math.sin(ang * 11 - t * 2.6)) +
            (((x * 7 + y * 13 + frameJitter) % 5) - 2) * 0.6;
          if (dx * dx + dy * dy > blobR * blobR) continue;

          const idx = (y * cw + x) * 4;
          let lum =
            (srcData[idx] * 0.299 +
              srcData[idx + 1] * 0.587 +
              srcData[idx + 2] * 0.114) /
            255;
          lum = Math.min(1, Math.max(0, (lum - 0.5) * 1.15 + 0.55));
          const col =
            lum > BAYER_4X4[(y & 3) * 4 + (x & 3)] ? PAPER_RGB : INK_RGB;
          outData[idx] = col[0];
          outData[idx + 1] = col[1];
          outData[idx + 2] = col[2];
          outData[idx + 3] = 255;
        }
      }

      ctx.putImageData(outImg, 0, 0);
      rafId = requestAnimationFrame(renderLens);
    };

    const wake = () => {
      if (!rafId) rafId = requestAnimationFrame(renderLens);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = media.getBoundingClientRect();
      ptrX = e.clientX - r.left;
      ptrY = e.clientY - r.top;
      hovering = true;
      wake();
    };

    const onLeave = () => {
      hovering = false;
      wake();
    };

    media.addEventListener("pointermove", onMove);
    media.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      media.removeEventListener("pointermove", onMove);
      media.removeEventListener("pointerleave", onLeave);
      canvas.remove();
    };
  }, []);

  // 3. Dynamic-width vertical slot-machine loop ("I build [ ... ]")
  useEffect(() => {
    const wrap = loopWrapRef.current;
    const list = loopListRef.current;
    const sel = loopSelRef.current;
    if (!wrap || !list || !sel) return;

    const items = Array.from(list.children) as HTMLElement[];
    const count = LOOP_PHRASES.length;
    if (items.length < count + 2) return;

    let idx = 0;
    let timerId = 0;
    let inView = false;

    const fitFont = () => {
      wrap.style.fontSize = "";
      const parentRect = wrap.parentElement?.getBoundingClientRect();
      if (!parentRect) return;
      const avail = parentRect.right - wrap.getBoundingClientRect().left - 12;
      const maxW = Math.max(...items.map((el) => el.offsetWidth));
      if (maxW > avail && avail > 80) {
        const curFs = parseFloat(getComputedStyle(wrap).fontSize);
        wrap.style.fontSize = `${((curFs * avail) / maxW).toFixed(1)}px`;
      }
    };

    const syncBracket = (immediate = false) => {
      const target = items[idx + 1];
      if (!target) return;
      gsap.to(sel, {
        width: target.offsetWidth,
        duration: immediate ? 0 : 0.75,
        ease: "expo.inOut",
        overwrite: true,
      });
    };

    const layout = () => {
      fitFont();
      gsap.set(list, { y: -idx * items[0].offsetHeight });
      syncBracket(true);
    };

    layout();
    document.fonts?.ready.then(layout);
    window.addEventListener("resize", layout);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return () => {
        window.removeEventListener("resize", layout);
      };
    }

    const step = () => {
      if (!inView || document.hidden) return;
      idx += 1;
      gsap.to(list, {
        y: -idx * items[0].offsetHeight,
        duration: 0.9,
        ease: "expo.inOut",
        overwrite: true,
        onComplete: () => {
          if (idx === count) {
            idx = 0;
            gsap.set(list, { y: 0 });
          }
        },
      });
      syncBracket(false);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView && !timerId) {
          timerId = window.setInterval(step, 2100);
        } else if (!inView && timerId) {
          window.clearInterval(timerId);
          timerId = 0;
        }
      },
      { rootMargin: "10% 0px" }
    );
    io.observe(wrap);

    return () => {
      io.disconnect();
      window.clearInterval(timerId);
      window.removeEventListener("resize", layout);
      gsap.killTweensOf([list, sel]);
    };
  }, []);

  // 4. Reveal triggers: word-blur stagger lede, sweeping highlight bio, and staggered rows
  useEffect(() => {
    const lede = ledeRef.current;
    const body = bodyRef.current;
    const cols = colsRef.current;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduced) {
      lede?.classList.add("is-on");
      body?.classList.add("bh-on", "bh-swept");
      cols?.classList.add("is-drawn");
      return;
    }

    const observers: IntersectionObserver[] = [];
    let sweepTimer = 0;

    if (lede) {
      const io = new IntersectionObserver(
        ([e]) => {
          if (e.isIntersecting) {
            lede.classList.add("is-on");
            io.disconnect();
          }
        },
        { threshold: 0.15 }
      );
      io.observe(lede);
      observers.push(io);
    }

    if (body) {
      const io = new IntersectionObserver(
        ([e]) => {
          if (e.isIntersecting) {
            body.classList.add("bh-on");
            sweepTimer = window.setTimeout(() => {
              body.classList.add("bh-swept");
            }, 450);
            io.disconnect();
          }
        },
        { threshold: 0.15 }
      );
      io.observe(body);
      observers.push(io);
    }

    if (cols) {
      const io = new IntersectionObserver(
        ([e]) => {
          if (e.isIntersecting) {
            cols.classList.add("is-drawn");
            io.disconnect();
          }
        },
        { threshold: 0.12 }
      );
      io.observe(cols);
      observers.push(io);
    }

    return () => {
      window.clearTimeout(sweepTimer);
      observers.forEach((io) => io.disconnect());
    };
  }, []);

  const ledeWords = LEDE_TEXT.split(" ");
  const wordDelayStep = Math.min(0.035, 0.6 / Math.max(1, ledeWords.length));
  const loopRenderItems = [
    LOOP_PHRASES[LOOP_PHRASES.length - 1],
    ...LOOP_PHRASES,
    LOOP_PHRASES[0],
    LOOP_PHRASES[1],
  ];

  return (
    <section
      id="about"
      aria-labelledby="h-about"
      className="v3-about-section relative z-10 border-t border-[#EDECF1]/10 bg-transparent"
    >
      <h2 className="sr-only" id="h-about">
        About Nguyen Thanh Vinh
      </h2>

      <div ref={aboutRef} className="v3-about">
        {/* Right Column: Figma Portrait Frame + Live Bayer 4x4 Dither Blob Lens */}
        <div className="about-frame">
          <span className="about-loc">Ho Chi Minh City, VN</span>
          <figure
            ref={figRef}
            className="about-fig"
            data-cursor="@thanhvinh"
          >
            <span className="about-tag v3-mono">Thanh Vinh / Portrait</span>
            <div ref={mediaRef} className="about-media">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                ref={imgRef}
                src="/avatar.png"
                width={800}
                height={1000}
                loading="lazy"
                decoding="async"
                alt="Nguyen Thanh Vinh portrait"
              />
            </div>
            <i className="about-hd tl" aria-hidden="true" />
            <i className="about-hd tr" aria-hidden="true" />
            <i className="about-hd bl" aria-hidden="true" />
            <i className="about-hd br" aria-hidden="true" />
            <figcaption className="about-dims v3-mono">
              <b ref={dimWRef}>480</b> &times; <b ref={dimHRef}>600</b>
            </figcaption>
          </figure>
        </div>

        {/* Left Column: Editorial Bio + Dynamic Slot Loop + Highlight Sweep + Experience/Stack */}
        <div className="about-copy">
          <div className="v3-mono flex items-center gap-3 text-[11px] tracking-[0.2em] text-[#A4A2A9] uppercase">
            <span className="border border-[#EDECF1]/20 px-2 py-0.5 text-[#EDECF1]/80">
              07
            </span>
            <span>About</span>
          </div>

          {/* Word-by-word blur stagger lead */}
          <p ref={ledeRef} className="about-lede">
            {ledeWords.map((word, idx) => (
              <Fragment key={`${word}-${idx}`}>
                <span
                  className="ab-stw"
                  style={{
                    ["--ab-d" as string]: `${(idx * wordDelayStep).toFixed(3)}s`,
                  }}
                >
                  {word}
                </span>
                {idx < ledeWords.length - 1 ? " " : null}
              </Fragment>
            ))}
          </p>

          {/* Dynamic-width slot-machine loop with 4-corner bracket */}
          <p className="about-loop">
            <span className="about-loop-k v3-mono">I build</span>
            <span ref={loopWrapRef} className="lw">
              <span className="sr-only">{LOOP_PHRASES.join(", ")}</span>
              <span className="lw-mask" aria-hidden="true">
                <span ref={loopListRef} className="lw-list">
                  {loopRenderItems.map((phrase, idx) => (
                    <span key={`${phrase}-${idx}`} className="lw-item">
                      {phrase}
                    </span>
                  ))}
                </span>
              </span>
              <span ref={loopSelRef} className="lw-sel" aria-hidden="true">
                <i className="lw-c tl" />
                <i className="lw-c tr" />
                <i className="lw-c bl" />
                <i className="lw-c br" />
              </span>
            </span>
          </p>

          {/* Blur-in + sweeping dual-layer highlighter bio */}
          <p ref={bodyRef} className="about-body">
            Based in <Mark>Ho Chi Minh City</Mark> and completing my Software
            Engineering degree at UTH, I craft{" "}
            <Mark>production healthcare platforms</Mark> at YouMed. From
            multi-role clinical consoles to{" "}
            <Mark>real-time Socket.io flows</Mark> and Gemini Vision search, I
            treat frontend engineering as a craft where{" "}
            <Mark>clean architecture</Mark> meets tactile UI. Teams want faster
            releases without sacrificing polish — I deliver{" "}
            <Mark>both speed and craft.</Mark>
          </p>

          {/* Editorial 2-column Experience & Disciplines / Tools */}
          <div ref={colsRef} className="about-cols">
            <div>
              <h3 className="v3-mono ab-row" style={{ ["--ab-rd" as string]: "0.08s" }}>
                Experience
              </h3>
              <dl className="about-xp v3-mono">
                {EXPERIENCE_DATA.map((item, idx) => (
                  <div
                    key={item.company}
                    className="ab-row"
                    style={{
                      ["--ab-rd" as string]: `${(0.14 + idx * 0.07).toFixed(2)}s`,
                    }}
                  >
                    <dt>{item.period.replace(/\s*—\s*/, "–")}</dt>
                    <dd>
                      {item.linkUrl ? (
                        <a
                          href={item.linkUrl}
                          target="_blank"
                          rel="noreferrer"
                          data-cursor="Visit"
                          className="transition hover:text-[#B4A1FB]"
                        >
                          {item.company}
                        </a>
                      ) : (
                        item.company
                      )}
                      <span>{item.role}</span>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div>
              <h3 className="v3-mono ab-row" style={{ ["--ab-rd" as string]: "0.12s" }}>
                Disciplines
              </h3>
              <ul className="about-plain v3-mono">
                {DISCIPLINES.map((disc, idx) => (
                  <li
                    key={disc}
                    className="ab-row"
                    style={{
                      ["--ab-rd" as string]: `${(0.16 + idx * 0.045).toFixed(2)}s`,
                    }}
                  >
                    {disc}
                  </li>
                ))}
              </ul>

              <h3
                className="about-sub-h v3-mono ab-row"
                style={{ ["--ab-rd" as string]: "0.34s" }}
              >
                Tools
              </h3>
              <ul className="about-tools v3-mono">
                {ABOUT_TOOLS.map(({ name, Icon }, idx) => (
                  <li
                    key={name}
                    className="ab-row"
                    style={{
                      ["--ab-rd" as string]: `${(0.38 + idx * 0.03).toFixed(2)}s`,
                    }}
                  >
                    <Icon color="currentColor" aria-hidden="true" />
                    <span>{name}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
