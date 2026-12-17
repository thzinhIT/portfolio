"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export interface FlexCarouselSlide {
  src: string | null;
  label: string;
  sublabel?: string;
  metric?: string;
}

interface V3FlexCarouselProps {
  slides: FlexCarouselSlide[];
  accentColor?: string;
  hovered?: boolean;
  onActiveChange?: (index: number) => void;
}

const VERTEX_SHADER = `
  uniform float uBend;
  uniform float uVelocity;
  uniform float uFocus;
  uniform float uTime;
  varying vec2 vUv;
  varying float vEdge;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);

    // Distance from center of viewport in world X
    float x = worldPos.x;

    // Concave 3D basin curve (\___/): flat & recessed in center, slanted forward (+Z) on both sides
    float activeBend = uBend * (1.0 - uFocus * 0.92);
    float basin = min(pow(abs(x) * 0.42, 2.2) * 1.15, 1.9);
    float curveZ = (basin - 0.34) * activeBend;

    // Velocity-driven liquid wave stretch while dragging
    float wave = sin(uv.y * 3.14159265) * uVelocity * 0.16 * (1.0 - uFocus);
    worldPos.x += wave;
    worldPos.z += curveZ;

    vEdge = clamp(abs(x) * 0.28, 0.0, 1.0);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const FRAGMENT_SHADER = `
  uniform sampler2D uTexture;
  uniform vec2 uImageSize;
  uniform vec2 uPlaneSize;
  uniform float uVelocity;
  uniform float uFocus;
  uniform float uIsActive;
  uniform float uRadius;
  varying vec2 vUv;
  varying float vEdge;

  float sdRoundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
  }

  vec2 coverUv(vec2 uv, vec2 planeSize, vec2 imageSize) {
    float planeAspect = planeSize.x / max(planeSize.y, 0.001);
    float imageAspect = imageSize.x / max(imageSize.y, 0.001);
    vec2 scale = vec2(1.0);
    if (planeAspect > imageAspect) {
      scale.y = imageAspect / planeAspect;
    } else {
      scale.x = planeAspect / imageAspect;
    }
    return (uv - 0.5) * scale + 0.5;
  }

  void main() {
    // Rounded rectangle alpha mask
    vec2 halfSize = vec2(0.5);
    float aspect = uPlaneSize.x / max(uPlaneSize.y, 0.001);
    vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);
    vec2 b = vec2(aspect * 0.5, 0.5);
    float d = sdRoundedBox(p, b, uRadius);
    float alpha = 1.0 - smoothstep(-0.004, 0.004, d);
    if (alpha < 0.01) discard;

    vec2 uv = coverUv(vUv, uPlaneSize, uImageSize);

    // Subtle liquid chromatic dispersion on fast drag
    float disp = clamp(abs(uVelocity) * 0.0085, 0.0, 0.018) * (1.0 - uFocus);
    float r = texture2D(uTexture, uv + vec2(disp, 0.0)).r;
    float g = texture2D(uTexture, uv).g;
    float bCol = texture2D(uTexture, uv - vec2(disp, 0.0)).b;
    vec3 color = vec3(r, g, bCol);

    // Subtle glass rim highlight
    float border = smoothstep(-0.012, -0.002, d) * (1.0 - smoothstep(-0.002, 0.003, d));
    vec3 rimCol = mix(vec3(0.93, 0.925, 0.95), vec3(0.706, 0.631, 0.984), uIsActive);
    color += rimCol * border * (0.24 + uIsActive * 0.32);

    // Soft depth dimming toward far outer edges
    float dim = 1.0 - vEdge * (0.2 * (1.0 - uFocus * 0.6));
    color *= dim;

    gl_FragColor = vec4(color, alpha);
  }
`;

function createPlaceholderTexture(
  slide: FlexCarouselSlide,
  index: number,
  accent: string
): THREE.CanvasTexture {
  const w = 520;
  const h = 760;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    // Rich dark violet editorial gradient
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, "#150e24");
    bg.addColorStop(0.55, "#0d0917");
    bg.addColorStop(1, "#06040b");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Ambient radial glow
    const glow = ctx.createRadialGradient(
      w * 0.5,
      h * 0.34,
      10,
      w * 0.5,
      h * 0.34,
      w * 0.68
    );
    glow.addColorStop(0, `${accent}36`);
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    // Subtle inner grid lines
    ctx.strokeStyle = "rgba(237,236,241,0.05)";
    ctx.lineWidth = 1;
    for (let x = 64; x < w; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 64; y < h; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Top bar metadata
    ctx.fillStyle = "rgba(164,162,169,0.75)";
    ctx.font = "600 18px monospace";
    ctx.fillText(`SCREEN ${String(index + 1).padStart(2, "0")}`, 36, 54);

    // Accent dot
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(w - 42, 48, 6, 0, Math.PI * 2);
    ctx.fill();

    // Center frame box
    ctx.strokeStyle = "rgba(237,236,241,0.14)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(36, 130, w - 72, 340);

    // Metric badge inside frame
    ctx.fillStyle = accent;
    ctx.font = "700 48px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(slide.metric ?? `0${index + 1}`, w / 2, 290);

    ctx.fillStyle = "rgba(237,236,241,0.88)";
    ctx.font = "700 22px monospace";
    ctx.fillText(slide.label.toUpperCase(), w / 2, 344);

    if (slide.sublabel) {
      ctx.fillStyle = "rgba(164,162,169,0.8)";
      ctx.font = "500 16px system-ui, -apple-system, sans-serif";
      ctx.fillText(slide.sublabel, w / 2, 384);
    }

    // Bottom progress accent bar
    ctx.textAlign = "left";
    ctx.fillStyle = "rgba(237,236,241,0.12)";
    ctx.fillRect(36, h - 86, w - 72, 4);
    ctx.fillStyle = accent;
    ctx.fillRect(36, h - 86, (w - 72) * (0.35 + (index % 5) * 0.14), 4);

    ctx.fillStyle = "rgba(164,162,169,0.55)";
    ctx.font = "600 15px monospace";
    ctx.fillText("MEDIA SLOT · DRAG OR CLICK", 36, h - 46);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  return texture;
}

export function V3FlexCarousel({
  slides,
  accentColor = "#B4A1FB",
  hovered = false,
  onActiveChange,
}: V3FlexCarouselProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const onActiveChangeRef = useRef(onActiveChange);
  const hoveredRef = useRef(hovered);

  useEffect(() => {
    onActiveChangeRef.current = onActiveChange;
  }, [onActiveChange]);

  useEffect(() => {
    hoveredRef.current = hovered;
  }, [hovered]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || slides.length === 0) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      36,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      50
    );
    camera.position.z = 5.6;

    const cardWidth = 1.48;
    const cardHeight = 2.18;
    const gap = 0.24;
    const stride = cardWidth + gap;
    const count = slides.length;
    const totalTrack = stride * count;

    const geometry = new THREE.PlaneGeometry(cardWidth, cardHeight, 24, 32);
    const textureLoader = new THREE.TextureLoader();

    const meshes: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>[] = [];
    const disposableTextures: THREE.Texture[] = [];

    slides.forEach((slide, i) => {
      const fallbackTex = createPlaceholderTexture(slide, i, accentColor);
      disposableTextures.push(fallbackTex);

      const material = new THREE.ShaderMaterial({
        vertexShader: VERTEX_SHADER,
        fragmentShader: FRAGMENT_SHADER,
        transparent: true,
        uniforms: {
          uTexture: { value: fallbackTex },
          uImageSize: { value: new THREE.Vector2(520, 760) },
          uPlaneSize: { value: new THREE.Vector2(cardWidth, cardHeight) },
          uBend: { value: 1.0 },
          uVelocity: { value: 0 },
          uFocus: { value: 0 },
          uIsActive: { value: 0 },
          uRadius: { value: 0.048 },
          uTime: { value: 0 },
        },
      });

      if (slide.src) {
        textureLoader.load(slide.src, (loaded) => {
          loaded.colorSpace = THREE.SRGBColorSpace;
          loaded.minFilter = THREE.LinearFilter;
          loaded.magFilter = THREE.LinearFilter;
          disposableTextures.push(loaded);
          material.uniforms.uTexture.value = loaded;
          const img = loaded.image as { width?: number; height?: number };
          if (img?.width && img?.height) {
            material.uniforms.uImageSize.value.set(img.width, img.height);
          }
        });
      }

      const mesh = new THREE.Mesh(geometry, material);
      mesh.userData.slideIndex = i;
      scene.add(mesh);
      meshes.push(mesh);
    });

    // Interaction state: infinite scroll offset, momentum drag, and click-to-focus
    let scrollCurrent = 0;
    let scrollTarget = 0;
    let velocity = 0;
    let isDragging = false;
    let pointerDownX = 0;
    let lastPointerX = 0;
    let dragDistance = 0;
    let focusedIndex: number | null = null;
    let focusProgress = 0;
    let lastReportedIndex = -1;

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();

    const wrapOffset = (val: number) => {
      const half = totalTrack * 0.5;
      return ((((val + half) % totalTrack) + totalTrack) % totalTrack) - half;
    };

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      pointerDownX = e.clientX;
      lastPointerX = e.clientX;
      dragDistance = 0;
      container.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastPointerX;
      lastPointerX = e.clientX;
      dragDistance += Math.abs(dx);

      if (dragDistance > 6 && focusedIndex !== null) {
        focusedIndex = null;
      }

      const pxToWorld = 0.0072;
      scrollTarget -= dx * pxToWorld;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      if (container.hasPointerCapture(e.pointerId)) {
        container.releasePointerCapture(e.pointerId);
      }

      // Treat short click (< 8px drag) as click-to-focus / unfocus
      if (dragDistance < 8) {
        const rect = container.getBoundingClientRect();
        ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(ndc, camera);
        const hits = raycaster.intersectObjects(meshes, false);

        if (hits.length > 0) {
          const hitIdx = hits[0].object.userData.slideIndex as number;
          if (focusedIndex === hitIdx) {
            focusedIndex = null;
          } else {
            focusedIndex = hitIdx;
            // Shortest wrapped delta to bring clicked card to center (x = 0)
            const currentPos = wrapOffset(hitIdx * stride - scrollTarget);
            scrollTarget += currentPos;
          }
        } else {
          focusedIndex = null;
        }
      }
      void pointerDownX;
    };

    const onResize = () => {
      if (!container || !renderer) return;
      const w = container.clientWidth;
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    container.addEventListener("pointerdown", onPointerDown);
    container.addEventListener("pointermove", onPointerMove);
    container.addEventListener("pointerup", onPointerUp);
    container.addEventListener("pointercancel", onPointerUp);
    window.addEventListener("resize", onResize);

    let rafId = 0;
    let lastNow = performance.now();
    let driftSpeed = 0.34;

    const animate = (now: number) => {
      const dt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;

      // Smoothly slow autoplay drift & subtly dolly camera closer on hover
      const targetDrift = hoveredRef.current ? 0.1 : 0.34;
      driftSpeed += (targetDrift - driftSpeed) * 0.08;

      const targetCamZ = hoveredRef.current ? 5.44 : 5.6;
      camera.position.z += (targetCamZ - camera.position.z) * 0.08;

      if (!prefersReduced && !isDragging && focusedIndex === null) {
        scrollTarget += dt * driftSpeed;
      }

      const prevScroll = scrollCurrent;
      scrollCurrent += (scrollTarget - scrollCurrent) * (isDragging ? 0.22 : 0.085);
      const rawVel = (scrollCurrent - prevScroll) / Math.max(dt, 0.008);
      velocity += (rawVel - velocity) * 0.14;

      const targetFocus = focusedIndex !== null ? 1 : 0;
      focusProgress += (targetFocus - focusProgress) * 0.1;

      let closestIdx = 0;
      let closestDist = Infinity;

      meshes.forEach((mesh, i) => {
        const baseX = wrapOffset(i * stride - scrollCurrent);

        // When a card is focused, part neighboring cards smoothly outward
        let partedX = baseX;
        let scale = 1;
        let zOffset = 0;

        if (focusProgress > 0.001) {
          if (i === focusedIndex) {
            scale = 1 + focusProgress * 0.16;
            zOffset = focusProgress * 0.45;
          } else {
            const dir = baseX >= 0 ? 1 : -1;
            partedX = baseX + dir * focusProgress * 0.42;
            scale = 1 - focusProgress * 0.07;
            zOffset = -focusProgress * 0.2;
          }
        }

        mesh.position.x = partedX;
        mesh.position.z = zOffset;
        mesh.scale.set(scale, scale, 1);
        mesh.rotation.y = 0;

        const dist = Math.abs(baseX);
        if (dist < closestDist) {
          closestDist = dist;
          closestIdx = i;
        }

        const isActive = dist < stride * 0.48 ? 1 : 0;
        const uniforms = mesh.material.uniforms;
        uniforms.uVelocity.value = Math.max(-4.5, Math.min(4.5, velocity));
        uniforms.uFocus.value = focusProgress;
        uniforms.uIsActive.value += (isActive - uniforms.uIsActive.value) * 0.12;
        uniforms.uTime.value = now * 0.001;
      });

      if (closestIdx !== lastReportedIndex) {
        lastReportedIndex = closestIdx;
        onActiveChangeRef.current?.(closestIdx);
      }

      renderer!.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      container.removeEventListener("pointerdown", onPointerDown);
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerup", onPointerUp);
      container.removeEventListener("pointercancel", onPointerUp);
      window.removeEventListener("resize", onResize);

      geometry.dispose();
      meshes.forEach((m) => m.material.dispose());
      disposableTextures.forEach((t) => t.dispose());
      renderer?.dispose();
      if (renderer?.domElement && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [slides, accentColor]);

  return (
    <div
      ref={mountRef}
      data-cursor="Drag"
      className="relative h-[340px] w-full cursor-grab touch-pan-y select-none active:cursor-grabbing sm:h-[420px]"
    />
  );
}
