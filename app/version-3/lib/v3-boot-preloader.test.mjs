import test from "node:test";
import assert from "node:assert/strict";
import {
  ALL_CASE_SLUGS,
} from "../data/v3-case-studies.ts";
import {
  V3_CRITICAL_INTRO_IMAGES,
  V3_INTRO_SEEN_KEY,
  buildV3PrePaintBootScript,
  clearBootGatePendingClass,
  formatBootPercent,
  resetBootGateWindowState,
  runV3IntroPreload,
  shouldShowIntroOnBoot,
  syncBootGateDomProgress,
} from "./v3-boot-preloader.ts";

function createClassList(initial = []) {
  const set = new Set(initial);
  return {
    add(...tokens) {
      for (const t of tokens) set.add(t);
    },
    remove(...tokens) {
      for (const t of tokens) set.delete(t);
    },
    contains(token) {
      return set.has(token);
    },
    toArray() {
      return [...set];
    },
  };
}

function createMockBootEnv({
  search = "",
  hash = "",
  reducedMotion = false,
  introSeen = false,
  throwOnStorage = false,
  readyState = "complete",
} = {}) {
  const storageMap = new Map();
  if (introSeen) {
    storageMap.set("v3_intro_seen", "1");
  }

  const sessionStorage = {
    getItem(key) {
      if (throwOnStorage) {
        throw new Error("SecurityError: storage disabled");
      }
      return storageMap.has(key) ? storageMap.get(key) : null;
    },
    setItem(key, value) {
      if (throwOnStorage) {
        throw new Error("SecurityError: storage disabled");
      }
      storageMap.set(key, String(value));
    },
  };

  const headChildren = [];
  const head = {
    children: headChildren,
    appendChild(node) {
      headChildren.push(node);
      return node;
    },
    querySelectorAll(selector) {
      if (selector === 'link[rel="preload"]') {
        return headChildren.filter(
          (n) => n.tagName === "LINK" && n.rel === "preload"
        );
      }
      return [];
    },
  };

  const elementsById = {
    "v3-boot-pct": { textContent: "00%", style: {} },
    "v3-boot-bar": { textContent: "", style: { transform: "scaleX(0)" } },
    "v3-boot-rail": { textContent: "", style: { transform: "scaleX(0)" } },
    "v3-boot-dims": { textContent: "W 184 × H 120", style: {} },
  };

  const skipButton = {
    tagName: "BUTTON",
    attributes: { "data-v3-boot-skip": "" },
    hasAttribute(name) {
      return Object.prototype.hasOwnProperty.call(this.attributes, name);
    },
    closest(selector) {
      if (selector === "[data-v3-boot-skip]") return this;
      return null;
    },
  };

  const docListeners = new Map();
  const winListeners = new Map();
  const rafQueue = [];
  const timeouts = [];

  const documentElement = {
    classList: createClassList(),
  };

  const document = {
    readyState,
    documentElement,
    head,
    fonts: { ready: Promise.resolve() },
    getElementById(id) {
      return elementsById[id] ?? null;
    },
    createElement(tag) {
      const attrs = {};
      return {
        tagName: String(tag).toUpperCase(),
        rel: "",
        as: "",
        href: "",
        fetchPriority: "",
        style: {},
        setAttribute(name, value) {
          attrs[name.toLowerCase()] = String(value);
          if (name === "rel") this.rel = String(value);
          if (name === "as") this.as = String(value);
          if (name === "href") this.href = String(value);
          if (name.toLowerCase() === "fetchpriority") {
            this.fetchPriority = String(value);
          }
        },
        getAttribute(name) {
          if (name === "rel" && this.rel) return this.rel;
          if (name === "as" && this.as) return this.as;
          if (name === "href" && this.href) return this.href;
          if (name.toLowerCase() === "fetchpriority" && this.fetchPriority) {
            return this.fetchPriority;
          }
          return attrs[name.toLowerCase()] ?? null;
        },
      };
    },
    addEventListener(type, fn) {
      if (!docListeners.has(type)) docListeners.set(type, []);
      docListeners.get(type).push(fn);
    },
    removeEventListener(type, fn) {
      const list = docListeners.get(type);
      if (!list) return;
      const idx = list.indexOf(fn);
      if (idx >= 0) list.splice(idx, 1);
    },
    dispatch(type, event) {
      for (const fn of [...(docListeners.get(type) ?? [])]) {
        fn(event);
      }
    },
  };

  const location = { search, hash };
  const matchMedia = (query) => ({
    matches: query.includes("prefers-reduced-motion") ? reducedMotion : false,
  });
  const requestAnimationFrame = (cb) => {
    rafQueue.push(cb);
    return rafQueue.length;
  };
  const mockSetTimeout = (cb, ms) => {
    const entry = { cb, ms, cleared: false };
    timeouts.push(entry);
    return entry;
  };
  const mockClearTimeout = (entry) => {
    if (entry && typeof entry === "object") entry.cleared = true;
  };

  const window = {
    document,
    location,
    sessionStorage,
    matchMedia,
    requestAnimationFrame,
    setTimeout: mockSetTimeout,
    clearTimeout: mockClearTimeout,
    addEventListener(type, fn) {
      if (!winListeners.has(type)) winListeners.set(type, []);
      winListeners.get(type).push(fn);
    },
    removeEventListener(type, fn) {
      const list = winListeners.get(type);
      if (!list) return;
      const idx = list.indexOf(fn);
      if (idx >= 0) list.splice(idx, 1);
    },
    dispatch(type, event) {
      for (const fn of [...(winListeners.get(type) ?? [])]) {
        fn(event);
      }
    },
  };

  return {
    window,
    document,
    location,
    sessionStorage,
    storageMap,
    matchMedia,
    requestAnimationFrame,
    mockSetTimeout,
    mockClearTimeout,
    headChildren,
    elementsById,
    skipButton,
    rafQueue,
    timeouts,
  };
}

function executeBootScriptInEnv(script, env) {
  const runner = new Function(
    "window",
    "document",
    "location",
    "sessionStorage",
    "matchMedia",
    "requestAnimationFrame",
    "setTimeout",
    "clearTimeout",
    script
  );
  runner(
    env.window,
    env.document,
    env.location,
    env.sessionStorage,
    env.matchMedia,
    env.requestAnimationFrame,
    env.mockSetTimeout,
    env.mockClearTimeout
  );
}

test("exports canonical storage key and critical intro images", () => {
  assert.equal(V3_INTRO_SEEN_KEY, "v3_intro_seen");
  assert.deepEqual(V3_CRITICAL_INTRO_IMAGES, [
    "/Firefly_RemoveBackground.png",
    "/avatar.jpg",
  ]);
});

test("shouldShowIntroOnBoot returns true for fresh visit, #top, #, and unknown ?case slug", () => {
  assert.equal(
    shouldShowIntroOnBoot({
      search: "",
      hash: "",
      reducedMotion: false,
      introSeen: false,
    }),
    true
  );
  assert.equal(
    shouldShowIntroOnBoot({
      search: "",
      hash: "#",
      reducedMotion: false,
      introSeen: false,
    }),
    true
  );
  assert.equal(
    shouldShowIntroOnBoot({
      search: "",
      hash: "#top",
      reducedMotion: false,
      introSeen: false,
    }),
    true
  );
  assert.equal(
    shouldShowIntroOnBoot({
      search: "",
      hash: "#TOP",
      reducedMotion: false,
      introSeen: false,
    }),
    true
  );
  assert.equal(
    shouldShowIntroOnBoot({
      search: "?case=unknown-slug",
      hash: "",
      reducedMotion: false,
      introSeen: false,
    }),
    true
  );
});

test("shouldShowIntroOnBoot returns false for all valid case slugs, nointro, section hashes, reducedMotion, and introSeen", () => {
  for (const slug of ALL_CASE_SLUGS) {
    assert.equal(
      shouldShowIntroOnBoot({
        search: `?case=${slug}`,
        hash: "",
        reducedMotion: false,
        introSeen: false,
      }),
      false,
      `expected ?case=${slug} to bypass intro`
    );
  }

  assert.equal(
    shouldShowIntroOnBoot({
      search: "?foo=1&case=y360&bar=2",
      hash: "",
      reducedMotion: false,
      introSeen: false,
    }),
    false
  );

  for (const query of ["?nointro", "?nointro=1", "?foo=1&nointro"]) {
    assert.equal(
      shouldShowIntroOnBoot({
        search: query,
        hash: "",
        reducedMotion: false,
        introSeen: false,
      }),
      false,
      `expected ${query} to bypass intro`
    );
  }

  for (const hash of ["#work", "#about", "#contact"]) {
    assert.equal(
      shouldShowIntroOnBoot({
        search: "",
        hash,
        reducedMotion: false,
        introSeen: false,
      }),
      false,
      `expected ${hash} to bypass intro`
    );
  }

  assert.equal(
    shouldShowIntroOnBoot({
      search: "",
      hash: "",
      reducedMotion: true,
      introSeen: false,
    }),
    false
  );

  assert.equal(
    shouldShowIntroOnBoot({
      search: "",
      hash: "",
      reducedMotion: false,
      introSeen: true,
    }),
    false
  );
});

test("formatBootPercent clamps non-finite/negative to 00% and formats 00%..100%", () => {
  assert.equal(formatBootPercent(Number.NaN), "00%");
  assert.equal(formatBootPercent(Number.POSITIVE_INFINITY), "00%");
  assert.equal(formatBootPercent(Number.NEGATIVE_INFINITY), "00%");
  assert.equal(formatBootPercent(-0.35), "00%");
  assert.equal(formatBootPercent(0), "00%");
  assert.equal(formatBootPercent(0.07), "07%");
  assert.equal(formatBootPercent(0.842), "84%");
  assert.equal(formatBootPercent(1), "100%");
  assert.equal(formatBootPercent(1.5), "100%");
});

test("buildV3PrePaintBootScript compiles cleanly and contains required tokens", () => {
  const script = buildV3PrePaintBootScript();
  assert.doesNotThrow(() => new Function(script));

  const requiredTokens = [
    "v3-intro-pending",
    "v3_intro_seen",
    "/Firefly_RemoveBackground.png",
    "/avatar.jpg",
    "__v3IntroSkippedEarly",
    "v3-booted",
    "[data-v3-boot-skip]",
    "4000",
  ];
  for (const token of requiredTokens) {
    assert.ok(
      script.includes(token),
      `expected boot script to contain ${token}`
    );
  }
});

test("buildV3PrePaintBootScript activates pending class, injects high-priority image preloads, ticks progress, and supports early skip & fail-safe on fresh visit", () => {
  const script = buildV3PrePaintBootScript();
  const env = createMockBootEnv();
  executeBootScriptInEnv(script, env);

  assert.equal(
    env.document.documentElement.classList.contains("v3-intro-pending"),
    true
  );

  const preloadHrefs = env.headChildren
    .filter(
      (node) =>
        node.tagName === "LINK" &&
        node.getAttribute("rel") === "preload" &&
        node.getAttribute("as") === "image" &&
        node.getAttribute("fetchpriority") === "high"
    )
    .map((node) => node.getAttribute("href"));

  assert.deepEqual(preloadHrefs, [
    "/Firefly_RemoveBackground.png",
    "/avatar.jpg",
  ]);

  // Execute a RAF tick to confirm telemetry elements advance monotonically toward <= 78% and dims stay steady at W 184 × H 120
  assert.ok(env.rafQueue.length >= 1);
  const firstTick = env.rafQueue.shift();
  firstTick(50);
  assert.match(env.elementsById["v3-boot-pct"].textContent, /^\d{2}%$/);
  assert.match(
    env.elementsById["v3-boot-bar"].style.transform,
    /^scaleX\(0\.\d+\)$/
  );
  assert.equal(
    env.elementsById["v3-boot-dims"].textContent,
    "W 184 × H 120"
  );

  // Early skip click before hydration sets flag, persists seen key, and clears pending class
  env.document.dispatch("click", { target: env.skipButton });
  assert.equal(env.window.__v3IntroSkippedEarly, true);
  assert.equal(env.storageMap.get("v3_intro_seen"), "1");
  assert.equal(
    env.document.documentElement.classList.contains("v3-intro-pending"),
    false
  );

  // Fail-safe 4000ms timer clears pending class AND records __v3BootTimedOut when v3-booted was never added
  const envFailSafe = createMockBootEnv();
  executeBootScriptInEnv(script, envFailSafe);
  assert.equal(
    envFailSafe.document.documentElement.classList.contains("v3-intro-pending"),
    true
  );
  const failSafeTimer = envFailSafe.timeouts.find((t) => t.ms === 4000);
  assert.ok(failSafeTimer, "expected 4000ms fail-safe timer");
  failSafeTimer.cb();
  assert.equal(
    envFailSafe.document.documentElement.classList.contains("v3-intro-pending"),
    false
  );
  assert.equal(envFailSafe.window.__v3BootTimedOut, true);

  // Existing SSR <link rel="preload"> without fetchpriority gets upgraded to fetchpriority="high"
  const envExistingLink = createMockBootEnv();
  const ssrLink = envExistingLink.document.createElement("link");
  ssrLink.setAttribute("rel", "preload");
  ssrLink.setAttribute("as", "image");
  ssrLink.setAttribute("href", "/Firefly_RemoveBackground.png");
  envExistingLink.headChildren.push(ssrLink);
  executeBootScriptInEnv(script, envExistingLink);
  assert.equal(ssrLink.getAttribute("fetchpriority"), "high");
});

test("buildV3PrePaintBootScript bypasses when ?case=doctor-workspace or v3_intro_seen === 1, and tolerates restricted sessionStorage", () => {
  const script = buildV3PrePaintBootScript();

  const caseEnv = createMockBootEnv({ search: "?case=doctor-workspace" });
  executeBootScriptInEnv(script, caseEnv);
  assert.equal(
    caseEnv.document.documentElement.classList.contains("v3-intro-pending"),
    false
  );
  assert.equal(caseEnv.headChildren.length, 0);

  const seenEnv = createMockBootEnv({ introSeen: true });
  executeBootScriptInEnv(script, seenEnv);
  assert.equal(
    seenEnv.document.documentElement.classList.contains("v3-intro-pending"),
    false
  );

  const unknownCaseEnv = createMockBootEnv({ search: "?case=unknown-slug" });
  executeBootScriptInEnv(script, unknownCaseEnv);
  assert.equal(
    unknownCaseEnv.document.documentElement.classList.contains(
      "v3-intro-pending"
    ),
    true
  );

  const restrictedStorageEnv = createMockBootEnv({ throwOnStorage: true });
  assert.doesNotThrow(() =>
    executeBootScriptInEnv(script, restrictedStorageEnv)
  );
  assert.equal(
    restrictedStorageEnv.document.documentElement.classList.contains(
      "v3-intro-pending"
    ),
    true
  );
});

test("syncBootGateDomProgress and clearBootGatePendingClass update DOM monotonically and guard SSR", () => {
  // SSR no-op safety when globals are absent
  assert.doesNotThrow(() => syncBootGateDomProgress(0.5));
  assert.doesNotThrow(() => clearBootGatePendingClass());

  const env = createMockBootEnv();
  env.document.documentElement.classList.add(
    "v3-intro-pending",
    "v3-boot-handoff"
  );
  env.window.__v3BootProgress = 0.45;

  const prevWindow = globalThis.window;
  const prevDocument = globalThis.document;
  try {
    globalThis.window = env.window;
    globalThis.document = env.document;

    // Lower progress than 0.45 must not regress
    syncBootGateDomProgress(0.2);
    assert.equal(env.window.__v3BootProgress, 0.45);
    assert.equal(env.elementsById["v3-boot-pct"].textContent, "45%");
    assert.equal(
      env.elementsById["v3-boot-bar"].style.transform,
      "scaleX(0.45)"
    );
    assert.equal(
      env.elementsById["v3-boot-dims"].textContent,
      "W 184 × H 120"
    );

    // Higher progress advances cleanly to 100%
    syncBootGateDomProgress(1);
    assert.equal(env.window.__v3BootProgress, 1);
    assert.equal(env.elementsById["v3-boot-pct"].textContent, "100%");
    assert.equal(env.elementsById["v3-boot-bar"].style.transform, "scaleX(1)");
    assert.equal(env.elementsById["v3-boot-rail"].style.transform, "scaleX(1)");

    clearBootGatePendingClass();
    assert.equal(
      env.document.documentElement.classList.contains("v3-intro-pending"),
      false
    );
    assert.equal(
      env.document.documentElement.classList.contains("v3-boot-handoff"),
      false
    );

    env.window.__v3IntroSkippedEarly = true;
    env.window.__v3BootTimedOut = true;
    resetBootGateWindowState();
    assert.equal(env.window.__v3BootProgress, 0);
    assert.equal(env.window.__v3IntroSkippedEarly, false);
    assert.equal(env.window.__v3BootTimedOut, false);
    assert.equal(env.elementsById["v3-boot-pct"].textContent, "00%");
    assert.equal(env.elementsById["v3-boot-bar"].style.transform, "scaleX(0)");
  } finally {
    if (prevWindow === undefined) delete globalThis.window;
    else globalThis.window = prevWindow;
    if (prevDocument === undefined) delete globalThis.document;
    else globalThis.document = prevDocument;
  }
});

test("runV3IntroPreload resolves { skipped: false, timedOut: false } with monotonic progress ending at 1", async () => {
  const loadedSrcs = [];
  const progressLog = [];

  const result = await runV3IntroPreload({
    minDisplayMs: 20,
    maxWaitMs: 500,
    onProgress: (p) => progressLog.push(p),
    loadImage: async (src) => {
      loadedSrcs.push(src);
    },
    waitFonts: async () => {},
  });

  assert.deepEqual(result, { skipped: false, timedOut: false });
  assert.deepEqual(loadedSrcs, [...V3_CRITICAL_INTRO_IMAGES]);
  assert.ok(progressLog.length >= 2, "expected multiple progress updates");
  for (let i = 1; i < progressLog.length; i++) {
    assert.ok(
      progressLog[i] >= progressLog[i - 1],
      `expected monotonic progress at index ${i}: ${progressLog[i - 1]} -> ${progressLog[i]}`
    );
  }
  assert.equal(progressLog[progressLog.length - 1], 1);
});

test("runV3IntroPreload resolves { skipped: false, timedOut: true } within bounded maxWaitMs when assets hang", async () => {
  const progressLog = [];
  const start = performance.now();

  const result = await runV3IntroPreload({
    maxWaitMs: 50,
    onProgress: (p) => progressLog.push(p),
    loadImage: () => new Promise(() => {}),
    waitFonts: () => new Promise(() => {}),
  });

  const elapsed = performance.now() - start;
  assert.deepEqual(result, { skipped: false, timedOut: true });
  assert.ok(
    elapsed <= 110,
    `expected preload timeout within maxWaitMs + 60ms (110ms), took ${elapsed.toFixed(1)}ms`
  );
  assert.equal(progressLog[progressLog.length - 1], 1);
});

test("runV3IntroPreload resolves { skipped: true, timedOut: false } immediately when isCancelled becomes true", async () => {
  // Immediate cancellation before start
  const immediateStart = performance.now();
  const immediate = await runV3IntroPreload({
    minDisplayMs: 200,
    maxWaitMs: 1000,
    isCancelled: () => true,
    loadImage: () => new Promise(() => {}),
    waitFonts: () => new Promise(() => {}),
  });
  assert.deepEqual(immediate, { skipped: true, timedOut: false });
  assert.ok(performance.now() - immediateStart < 40);

  // Mid-flight cancellation
  let cancelled = false;
  setTimeout(() => {
    cancelled = true;
  }, 15);

  const midStart = performance.now();
  const midResult = await runV3IntroPreload({
    minDisplayMs: 400,
    maxWaitMs: 1000,
    isCancelled: () => cancelled,
    loadImage: () => new Promise(() => {}),
    waitFonts: () => new Promise(() => {}),
  });
  const midElapsed = performance.now() - midStart;
  assert.deepEqual(midResult, { skipped: true, timedOut: false });
  assert.ok(
    midElapsed < 120,
    `expected mid-flight cancellation to abort immediately, took ${midElapsed.toFixed(1)}ms`
  );
});

test("runV3IntroPreload never rejects on 404 image decode failure and supports browser skip button / Escape key mid-preload", async () => {
  const prevImage = globalThis.Image;
  const prevWindow = globalThis.window;
  const prevDocument = globalThis.document;

  try {
    // 1. Default loadImage handles 404 decode rejection + onerror without rejecting
    globalThis.Image = class Mock404Image {
      constructor() {
        this.decoding = "auto";
        this.complete = false;
        this.onload = null;
        this.onerror = null;
        this._src = "";
      }
      set src(value) {
        this._src = value;
        queueMicrotask(() => {
          this.complete = true;
          if (typeof this.onerror === "function") this.onerror(new Error("404"));
        });
      }
      get src() {
        return this._src;
      }
      decode() {
        return Promise.reject(new Error("EncodingError"));
      }
    };

    const env404 = createMockBootEnv();
    globalThis.window = env404.window;
    globalThis.document = env404.document;

    const res404 = await runV3IntroPreload({
      minDisplayMs: 10,
      maxWaitMs: 300,
    });
    assert.deepEqual(res404, { skipped: false, timedOut: false });

    // 1b. Default loadImage waits for decode() AFTER onload rather than resolving prematurely on onload
    let decodeResolved = false;
    globalThis.Image = class MockDeferredDecodeImage {
      constructor() {
        this.decoding = "auto";
        this.complete = false;
        this.onload = null;
        this.onerror = null;
        this._src = "";
      }
      set src(value) {
        this._src = value;
        queueMicrotask(() => {
          this.complete = true;
          if (typeof this.onload === "function") this.onload();
        });
      }
      get src() {
        return this._src;
      }
      decode() {
        return new Promise((resolve) => {
          setTimeout(() => {
            decodeResolved = true;
            resolve();
          }, 25);
        });
      }
    };

    const resDecode = await runV3IntroPreload({
      minDisplayMs: 0,
      maxWaitMs: 500,
    });
    assert.deepEqual(resDecode, { skipped: false, timedOut: false });
    assert.equal(
      decodeResolved,
      true,
      "expected defaultLoadImage to await img.decode() after onload"
    );

    // 2. Mid-preload Escape keydown immediately resolves { skipped: true, timedOut: false }
    const envSkip = createMockBootEnv();
    envSkip.document.documentElement.classList.add("v3-intro-pending");
    globalThis.window = envSkip.window;
    globalThis.document = envSkip.document;

    setTimeout(() => {
      envSkip.window.dispatch("keydown", { key: "Escape" });
    }, 15);

    const skipStart = performance.now();
    const skipRes = await runV3IntroPreload({
      minDisplayMs: 400,
      maxWaitMs: 1000,
      loadImage: () => new Promise(() => {}),
      waitFonts: () => new Promise(() => {}),
    });
    assert.deepEqual(skipRes, { skipped: true, timedOut: false });
    assert.ok(performance.now() - skipStart < 120);
    assert.equal(envSkip.window.__v3IntroSkippedEarly, true);
    assert.equal(envSkip.storageMap.get("v3_intro_seen"), "1");
    assert.equal(
      envSkip.document.documentElement.classList.contains("v3-intro-pending"),
      false
    );
  } finally {
    if (prevImage === undefined) delete globalThis.Image;
    else globalThis.Image = prevImage;
    if (prevWindow === undefined) delete globalThis.window;
    else globalThis.window = prevWindow;
    if (prevDocument === undefined) delete globalThis.document;
    else globalThis.document = prevDocument;
  }
});

