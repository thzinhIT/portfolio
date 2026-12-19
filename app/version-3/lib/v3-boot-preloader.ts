/**
 * Pure boot decision helpers, synchronous pre-paint inline boot script builder,
 * and bounded critical-asset preloader for Version 3's frame-0 Figma loader.
 */

export const V3_INTRO_SEEN_KEY = "v3_intro_seen";

export const V3_CRITICAL_INTRO_IMAGES = [
  "/Firefly_RemoveBackground.png",
  "/avatar.jpg",
] as const;

const V3_VALID_CASE_SLUGS = [
  "youmed",
  "doctor-workspace",
  "y360",
  "kcb-portal",
  "ecommerce-ai",
] as const;

export interface V3BootDecisionInput {
  search: string;
  hash: string;
  reducedMotion: boolean;
  introSeen: boolean;
}

export interface V3PreloadResult {
  skipped: boolean;
  timedOut: boolean;
}

export interface V3PreloadOptions {
  minDisplayMs?: number;
  maxWaitMs?: number;
  onProgress?: (progress01: number) => void;
  loadImage?: (src: string) => Promise<void>;
  waitFonts?: () => Promise<void>;
  isCancelled?: () => boolean;
}

interface V3BootWindow extends Window {
  __v3BootHydrated?: boolean;
  __v3BootProgress?: number;
  __v3IntroSkippedEarly?: boolean;
  __v3BootTimedOut?: boolean;
  __v3BootTeardown?: () => void;
}

function clamp01(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

function nowMs(): number {
  if (
    typeof performance !== "undefined" &&
    typeof performance.now === "function"
  ) {
    return performance.now();
  }
  return Date.now();
}

function isKnownCaseSlug(value: string): boolean {
  return (V3_VALID_CASE_SLUGS as readonly string[]).includes(value);
}

/**
 * Evaluates whether the pre-paint boot loader and V3 intro film should run
 * on initial `/version-3` load.
 */
export function shouldShowIntroOnBoot(input: V3BootDecisionInput): boolean {
  if (input.reducedMotion || input.introSeen) {
    return false;
  }

  const hash = input.hash || "";
  if (hash && hash !== "#" && hash.toLowerCase() !== "#top") {
    return false;
  }

  const rawSearch = input.search || "";
  if (rawSearch) {
    const normalizedQuery = rawSearch.startsWith("?")
      ? rawSearch
      : `?${rawSearch}`;

    if (/[?&]nointro(?:=|&|$)/i.test(normalizedQuery)) {
      return false;
    }

    try {
      const params = new URLSearchParams(normalizedQuery.slice(1));
      const caseParam = params.get("case");
      if (caseParam && isKnownCaseSlug(caseParam)) {
        return false;
      }
    } catch {
      // Malformed query strings never block intro boot decision
    }
  }

  return true;
}

/**
 * Formats a normalized `[0, 1]` progress ratio into a zero-padded `"00%"`..`"100%"` readout.
 */
export function formatBootPercent(progress01: number): string {
  const clamped = clamp01(progress01);
  const percent = Math.round(clamped * 100);
  return `${String(percent).padStart(2, "0")}%`;
}

/**
 * Builds the synchronous, self-contained IIFE injected right after `#v3-boot-gate`
 * so `html.v3-intro-pending` activates before first paint of the Hero section.
 */
export function buildV3PrePaintBootScript(): string {
  const imagesJson = JSON.stringify(V3_CRITICAL_INTRO_IMAGES);
  const validSlugsJson = JSON.stringify(V3_VALID_CASE_SLUGS);
  const seenKeyJson = JSON.stringify(V3_INTRO_SEEN_KEY);

  return `(function(){try{
var w=typeof window!=="undefined"?window:null;
var d=typeof document!=="undefined"?document:(w&&w.document);
if(!w||!d||!d.documentElement)return;
var root=d.documentElement;
var loc=(typeof location!=="undefined"&&location)||w.location||{search:"",hash:""};
var mm=(typeof matchMedia==="function"&&matchMedia)||w.matchMedia;
var raf=(typeof requestAnimationFrame==="function"&&requestAnimationFrame)||w.requestAnimationFrame;
var sto=(typeof setTimeout==="function"&&setTimeout)||w.setTimeout;
if(typeof mm==="function"&&mm("(prefers-reduced-motion: reduce)").matches)return;
var hash=String(loc.hash||"");
if(hash&&hash!=="#"&&hash.toLowerCase()!=="#top")return;
var search=String(loc.search||"");
var q=search?(search.charAt(0)==="?"?search:"?"+search):"";
if(q&&/[?&]nointro(?:=|&|$)/i.test(q))return;
var validList=${validSlugsJson};
if(q){
var caseVal=null;
try{
if(typeof URLSearchParams==="function"){caseVal=new URLSearchParams(q.slice(1)).get("case");}
else{var m=q.match(/[?&]case=([^&#]*)/);caseVal=m?decodeURIComponent(m[1]):null;}
}catch(_qErr){caseVal=null;}
if(caseVal&&validList.indexOf(caseVal)!==-1)return;
}
var seenKey=${seenKeyJson};
var seen=false;
try{
var st=(typeof sessionStorage!=="undefined"&&sessionStorage)||w.sessionStorage;
seen=Boolean(st&&st.getItem(seenKey)==="1");
}catch(_sErr){seen=false;}
if(seen)return;
root.classList.add("v3-intro-pending");
var imgs=${imagesJson};
var head=d.head||(typeof d.getElementsByTagName==="function"?d.getElementsByTagName("head")[0]:null);
if(head&&typeof d.createElement==="function"){
var existing=typeof head.querySelectorAll==="function"?head.querySelectorAll('link[rel="preload"]'):[];
for(var i=0;i<imgs.length;i++){
var src=imgs[i];
var exists=false;
for(var j=0;j<existing.length;j++){
var h=(typeof existing[j].getAttribute==="function"&&existing[j].getAttribute("href"))||existing[j].href;
if(h===src){
if(typeof existing[j].setAttribute==="function"){existing[j].setAttribute("fetchpriority","high");}
exists=true;break;
}
}
if(!exists){
var lnk=d.createElement("link");
lnk.rel="preload";
lnk.as="image";
lnk.href=src;
if(typeof lnk.setAttribute==="function"){
lnk.setAttribute("rel","preload");
lnk.setAttribute("as","image");
lnk.setAttribute("href",src);
lnk.setAttribute("fetchpriority","high");
}
head.appendChild(lnk);
}
}
}
if(typeof w.__v3BootTeardown==="function"){try{w.__v3BootTeardown();}catch(_tErr){}}
var tornDown=false;
var teardown=function(){
if(tornDown)return;
tornDown=true;
if(typeof d.removeEventListener==="function"){d.removeEventListener("click",onDocClick,true);}
if(typeof w.removeEventListener==="function"){
w.removeEventListener("keydown",onWinKey,true);
w.removeEventListener("error",onWinError,true);
}
};
w.__v3BootTeardown=teardown;
var dismissEarly=function(){
if(!root.classList.contains("v3-intro-pending"))return;
w.__v3IntroSkippedEarly=true;
try{
var st2=(typeof sessionStorage!=="undefined"&&sessionStorage)||w.sessionStorage;
if(st2)st2.setItem(seenKey,"1");
}catch(_wErr){}
root.classList.remove("v3-intro-pending","v3-boot-handoff");
teardown();
};
var onDocClick=function(ev){
if(!ev||!root.classList.contains("v3-intro-pending"))return;
var t=ev.target;
var hit=t&&(typeof t.closest==="function"?t.closest("[data-v3-boot-skip]"):(typeof t.hasAttribute==="function"&&t.hasAttribute("data-v3-boot-skip")));
if(hit){if(typeof ev.preventDefault==="function")ev.preventDefault();dismissEarly();}
};
var onWinKey=function(ev){
if(!ev||!root.classList.contains("v3-intro-pending"))return;
if(ev.metaKey||ev.ctrlKey||ev.altKey)return;
var k=ev.key;
if(k==="Escape"||k===" "||k==="Spacebar"||k==="Enter"){
if(typeof ev.preventDefault==="function")ev.preventDefault();
dismissEarly();
}
};
if(typeof d.addEventListener==="function"){
d.addEventListener("click",onDocClick,true);
}
if(typeof w.addEventListener==="function"){
w.addEventListener("keydown",onWinKey,true);
}
var startTs=null;
var tick=function(ts){
if(w.__v3BootHydrated||!root.classList.contains("v3-intro-pending"))return;
var now=typeof ts==="number"&&isFinite(ts)?ts:Date.now();
if(startTs===null)startTs=now-16;
var elapsed=Math.max(16,now-startTs);
var p=Math.min(0.78,0.78*(1-Math.exp(-elapsed/600)));
var prev=typeof w.__v3BootProgress==="number"&&isFinite(w.__v3BootProgress)?w.__v3BootProgress:0;
if(p<prev)p=Math.min(0.78,prev);
w.__v3BootProgress=p;
var scale="scaleX("+Number(p.toFixed(4))+")";
var bar=d.getElementById("v3-boot-bar");
if(bar&&bar.style)bar.style.transform=scale;
var rail=d.getElementById("v3-boot-rail");
if(rail&&rail.style)rail.style.transform=scale;
var pct=Math.min(78,Math.max(0,Math.round(p*100)));
var pctEl=d.getElementById("v3-boot-pct");
if(pctEl)pctEl.textContent=(pct<10?"0"+pct:String(pct))+"%";
var dimsEl=d.getElementById("v3-boot-dims");
if(dimsEl)dimsEl.textContent="W 184 × H 120";
if(typeof raf==="function")raf(tick);
};
if(typeof raf==="function")raf(tick);
var clearIfUnbooted=function(){
if(!root.classList.contains("v3-booted")){
w.__v3BootTimedOut=true;
root.classList.remove("v3-intro-pending","v3-boot-handoff");
}
teardown();
};
var onWinError=function(ev){
var t=ev&&ev.target;
var tag=t&&(t.tagName||t.nodeName);
if(tag&&String(tag).toUpperCase()==="SCRIPT")clearIfUnbooted();
};
if(typeof w.addEventListener==="function"){
w.addEventListener("error",onWinError,true);
}
var armFailSafe=function(){if(typeof sto==="function")sto(clearIfUnbooted,4000);};
if(d.readyState==="loading"&&typeof d.addEventListener==="function"){
d.addEventListener("DOMContentLoaded",armFailSafe,{once:true});
}else{armFailSafe();}
}catch(_err){}})();`;
}

/**
 * Synchronizes hydrated preload progress (`[0, 1]`) onto `#v3-boot-gate` DOM nodes,
 * preserving monotonic progress from the pre-paint inline ticker.
 */
export function syncBootGateDomProgress(progress01: number): void {
  if (typeof document === "undefined") {
    return;
  }

  let effective = clamp01(progress01);
  if (typeof window !== "undefined") {
    const bootWin = window as V3BootWindow;
    const prev = bootWin.__v3BootProgress;
    if (typeof prev === "number" && Number.isFinite(prev)) {
      effective = Math.max(effective, clamp01(prev));
    }
    bootWin.__v3BootProgress = effective;
  }

  const scaleTransform = `scaleX(${Number(effective.toFixed(4))})`;

  const pctEl = document.getElementById("v3-boot-pct");
  if (pctEl) {
    pctEl.textContent = formatBootPercent(effective);
  }

  const barEl = document.getElementById("v3-boot-bar");
  if (barEl && barEl.style) {
    barEl.style.transform = scaleTransform;
  }

  const railEl = document.getElementById("v3-boot-rail");
  if (railEl && railEl.style) {
    railEl.style.transform = scaleTransform;
  }

  const dimsEl = document.getElementById("v3-boot-dims");
  if (dimsEl) {
    dimsEl.textContent = "W 184 × H 120";
  }
}

/**
 * Removes `v3-intro-pending` and `v3-boot-handoff` from `document.documentElement`
 * and tears down any remaining pre-paint inline listeners.
 */
export function clearBootGatePendingClass(): void {
  if (typeof window !== "undefined") {
    const bootWin = window as V3BootWindow;
    if (typeof bootWin.__v3BootTeardown === "function") {
      try {
        bootWin.__v3BootTeardown();
      } catch {
        // ignore
      }
    }
  }
  if (typeof document === "undefined" || !document.documentElement) {
    return;
  }
  document.documentElement.classList.remove(
    "v3-intro-pending",
    "v3-boot-handoff"
  );
}

/**
 * Resets transient window-level boot flags and `#v3-boot-gate` DOM progress
 * so SPA route exits/re-entries start cleanly from `00%`.
 */
export function resetBootGateWindowState(): void {
  if (typeof window !== "undefined") {
    const bootWin = window as V3BootWindow;
    bootWin.__v3BootProgress = 0;
    bootWin.__v3BootHydrated = false;
    bootWin.__v3IntroSkippedEarly = false;
    bootWin.__v3BootTimedOut = false;
  }
  if (typeof document === "undefined") {
    return;
  }
  const pctEl = document.getElementById("v3-boot-pct");
  if (pctEl) pctEl.textContent = "00%";
  const barEl = document.getElementById("v3-boot-bar");
  if (barEl && barEl.style) barEl.style.transform = "scaleX(0)";
  const railEl = document.getElementById("v3-boot-rail");
  if (railEl && railEl.style) railEl.style.transform = "scaleX(0)";
  const dimsEl = document.getElementById("v3-boot-dims");
  if (dimsEl) dimsEl.textContent = "W 184 × H 120";
}

function defaultLoadImage(src: string): Promise<void> {
  if (typeof Image === "undefined") {
    return Promise.resolve();
  }

  return new Promise<void>((resolve) => {
    try {
      const img = new Image();
      let settled = false;
      let decodeStarted = false;
      const done = () => {
        if (settled) return;
        settled = true;
        img.onload = null;
        img.onerror = null;
        resolve();
      };
      const decodeOrDone = () => {
        if (settled || decodeStarted) return;
        decodeStarted = true;
        if (typeof img.decode === "function") {
          img.decode().then(done, done);
        } else {
          done();
        }
      };

      img.decoding = "async";
      img.onload = decodeOrDone;
      img.onerror = done;
      img.src = src;

      if (img.complete) {
        decodeOrDone();
      }
    } catch {
      resolve();
    }
  });
}

function defaultWaitFonts(): Promise<void> {
  if (
    typeof document !== "undefined" &&
    document.fonts &&
    document.fonts.ready
  ) {
    return Promise.resolve(document.fonts.ready).then(
      () => undefined,
      () => undefined
    );
  }
  return Promise.resolve();
}

/**
 * Preloads critical V3 intro images and fonts within a strict time budget (`maxWaitMs`),
 * driving monotonic `[0, 1]` progress and supporting instant skip cancellation.
 */
export function runV3IntroPreload(
  options?: V3PreloadOptions
): Promise<V3PreloadResult> {
  const rawMin = options?.minDisplayMs ?? 240;
  const rawMax = options?.maxWaitMs ?? 2200;
  const maxWaitMs = Number.isFinite(rawMax) && rawMax > 0 ? rawMax : 0;
  const minDisplayMs =
    Number.isFinite(rawMin) && rawMin > 0 ? Math.min(rawMin, maxWaitMs) : 0;

  const onProgress = options?.onProgress;
  const loadImage = options?.loadImage ?? defaultLoadImage;
  const waitFonts = options?.waitFonts ?? defaultWaitFonts;
  const isCancelled = options?.isCancelled;

  const checkCancelled = (): boolean => {
    if (isCancelled?.()) return true;
    if (typeof window !== "undefined") {
      const bootWin = window as V3BootWindow;
      if (bootWin.__v3IntroSkippedEarly) return true;
    }
    return false;
  };

  if (checkCancelled()) {
    return Promise.resolve({ skipped: true, timedOut: false });
  }

  return new Promise<V3PreloadResult>((resolve) => {
    const startMs = nowMs();
    const totalTasks = V3_CRITICAL_INTRO_IMAGES.length + 1;
    let completedTasks = 0;
    let minTimeReached = minDisplayMs <= 0;
    let settled = false;
    let lastProgress = -1;

    let minTimer: ReturnType<typeof setTimeout> | null = null;
    let maxTimer: ReturnType<typeof setTimeout> | null = null;
    let tickTimer: ReturnType<typeof setInterval> | null = null;

    const hasBrowserDom =
      typeof window !== "undefined" && typeof document !== "undefined";

    const emitProgress = (candidate: number) => {
      if (settled) return;
      const clamped = clamp01(candidate);
      const monotonic = lastProgress < 0 ? clamped : Math.max(lastProgress, clamped);
      if (monotonic !== lastProgress) {
        lastProgress = monotonic;
        onProgress?.(monotonic);
      }
    };

    const cleanup = () => {
      if (minTimer !== null) {
        clearTimeout(minTimer);
        minTimer = null;
      }
      if (maxTimer !== null) {
        clearTimeout(maxTimer);
        maxTimer = null;
      }
      if (tickTimer !== null) {
        clearInterval(tickTimer);
        tickTimer = null;
      }
      if (hasBrowserDom) {
        if (typeof document.removeEventListener === "function") {
          document.removeEventListener("click", onSkipClick, true);
        }
        if (typeof window.removeEventListener === "function") {
          window.removeEventListener("keydown", onSkipKeyDown, true);
        }
      }
    };

    const settle = (result: V3PreloadResult) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(result);
    };

    const triggerBrowserSkip = () => {
      if (settled) return;
      if (typeof window !== "undefined") {
        const bootWin = window as V3BootWindow;
        bootWin.__v3IntroSkippedEarly = true;
        try {
          window.sessionStorage?.setItem(V3_INTRO_SEEN_KEY, "1");
        } catch {
          // Ignore storage quota / security errors
        }
      }
      clearBootGatePendingClass();
      settle({ skipped: true, timedOut: false });
    };

    function onSkipClick(event: Event) {
      if (settled || !event) return;
      const target = event.target as
        | (Element & {
            closest?: (selector: string) => Element | null;
            hasAttribute?: (name: string) => boolean;
          })
        | null;
      if (!target) return;
      const matched =
        typeof target.closest === "function"
          ? Boolean(target.closest("[data-v3-boot-skip]"))
          : typeof target.hasAttribute === "function" &&
            target.hasAttribute("data-v3-boot-skip");
      if (matched) {
        if (typeof event.preventDefault === "function") {
          event.preventDefault();
        }
        triggerBrowserSkip();
      }
    }

    function onSkipKeyDown(event: KeyboardEvent) {
      if (settled || !event) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const key = event.key;
      if (
        key === "Escape" ||
        key === " " ||
        key === "Spacebar" ||
        key === "Enter"
      ) {
        if (typeof event.preventDefault === "function") {
          event.preventDefault();
        }
        triggerBrowserSkip();
      }
    }

    if (hasBrowserDom) {
      if (typeof document.addEventListener === "function") {
        document.addEventListener("click", onSkipClick, true);
      }
      if (typeof window.addEventListener === "function") {
        window.addEventListener("keydown", onSkipKeyDown, true);
      }
    }

    const computeLiveProgress = (): number => {
      const elapsed = Math.max(0, nowMs() - startMs);
      const assetRatio = completedTasks / totalTasks;
      const minRatio =
        minDisplayMs > 0 ? Math.min(1, elapsed / minDisplayMs) : 1;
      const waitRatio = maxWaitMs > 0 ? Math.min(1, elapsed / maxWaitMs) : 1;
      return Math.min(
        0.96,
        assetRatio * 0.65 + Math.max(minRatio * 0.25, waitRatio * 0.31)
      );
    };

    const evaluateState = () => {
      if (settled) return;
      if (checkCancelled()) {
        settle({ skipped: true, timedOut: false });
        return;
      }

      const elapsed = nowMs() - startMs;
      if (!minTimeReached && elapsed >= minDisplayMs) {
        minTimeReached = true;
      }

      if (completedTasks >= totalTasks && minTimeReached) {
        emitProgress(1);
        settle({ skipped: false, timedOut: false });
        return;
      }

      emitProgress(computeLiveProgress());
    };

    emitProgress(0);

    if (!minTimeReached) {
      minTimer = setTimeout(() => {
        minTimeReached = true;
        evaluateState();
      }, minDisplayMs);
    }

    maxTimer = setTimeout(() => {
      if (settled) return;
      if (checkCancelled()) {
        settle({ skipped: true, timedOut: false });
        return;
      }
      emitProgress(1);
      settle({ skipped: false, timedOut: true });
    }, maxWaitMs);

    tickTimer = setInterval(() => {
      evaluateState();
    }, 16);

    const onTaskSettled = () => {
      completedTasks += 1;
      evaluateState();
    };

    for (const src of V3_CRITICAL_INTRO_IMAGES) {
      Promise.resolve()
        .then(() => loadImage(src))
        .then(onTaskSettled, onTaskSettled);
    }

    Promise.resolve()
      .then(() => waitFonts())
      .then(onTaskSettled, onTaskSettled);
  });
}
