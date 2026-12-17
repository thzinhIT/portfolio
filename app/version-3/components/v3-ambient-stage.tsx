"use client";

import { useEffect, useRef } from "react";

const VERT_SRC = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

// Raycasted infinite purple space corridor (floor + ceiling 3D grid, exponential fog,
// horizon violet glow, mouse look tilt, scroll travel & 30fps cinematic film grain)
const FRAG_SRC = `#version 300 es
precision highp float;

uniform vec2 uRes;
uniform float uTravel;
uniform vec2 uLook;
uniform float uTime;
uniform float uGrain;

in vec2 vUv;
out vec4 fragColor;

float hash21(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

void main() {
  vec2 p = vUv;
  float asp = uRes.x / max(1.0, uRes.y);

  vec3 glow = vec3(0.118, 0.072, 0.205);
  vec3 mid  = vec3(0.058, 0.036, 0.106);
  vec3 edge = vec3(0.043, 0.027, 0.078);

  vec2 v = p - 0.5;
  v.x *= asp * 0.62;
  float vig = smoothstep(0.25, 0.98, length(v));
  vec3 deep = mix(mix(edge, mid, 0.58), edge, vig * 0.5);

  // Raycast into infinite parallel floor (rd.y < 0) & ceiling (rd.y > 0) planes
  vec2 sp = (p - 0.5 - uLook) * vec2(asp, 1.0);
  vec3 rd = normalize(vec3(sp * 1.2, -1.0));
  float ay = abs(rd.y);
  float t = 1.0 / max(ay, 1e-3);
  vec3 hp = rd * t;

  vec2 gg = vec2(hp.x, hp.z - uTravel) * 1.5;
  vec2 fw = max(fwidth(gg), vec2(1e-4));
  vec2 gl = abs(fract(gg + 0.5) - 0.5) / fw;
  float ln = 1.0 - min(min(gl.x, gl.y), 1.0);

  // Exponential space fog + smooth horizon fade
  float fog = exp(-t * 0.17) * smoothstep(0.0, 0.07, ay);
  float side = rd.y < 0.0 ? 1.0 : 0.52;

  deep += vec3(0.70, 0.66, 0.95) * ln * fog * side * 0.25;

  // Soft violet nebula glow anchored at the vanishing point
  deep += glow * 0.62 * exp(-dot(sp, sp) * 2.5);

  // Subtle 30fps film grain to eliminate dark-violet banding
  if (uGrain > 0.5) {
    deep += (hash21(p * uRes + floor(uTime * 30.0)) - 0.5) * 0.026;
  }

  fragColor = vec4(deep, 1.0);
}
`;

function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  source: string
) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function V3AmbientStage() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
      preserveDrawingBuffer: false,
    });

    if (!gl) return;

    const vert = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const frag = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vert || !frag) {
      if (vert) gl.deleteShader(vert);
      if (frag) gl.deleteShader(frag);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      gl.deleteShader(vert);
      gl.deleteShader(frag);
      return;
    }

    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.linkProgram(program);
    gl.deleteShader(vert);
    gl.deleteShader(frag);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return;
    }

    const vao = gl.createVertexArray();
    const vbo = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW
    );

    const aPos = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);

    const uRes = gl.getUniformLocation(program, "uRes");
    const uTravel = gl.getUniformLocation(program, "uTravel");
    const uLook = gl.getUniformLocation(program, "uLook");
    const uTime = gl.getUniformLocation(program, "uTime");
    const uGrain = gl.getUniformLocation(program, "uGrain");

    let width = 1;
    let height = 1;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      width = Math.max(1, Math.round(window.innerWidth * dpr));
      height = Math.max(1, Math.round(window.innerHeight * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, width, height);
    };
    resize();

    let targetLookX = 0;
    let targetLookY = 0;
    let lookX = 0;
    let lookY = 0;

    const onPointerMove = (e: PointerEvent) => {
      if (reduced || e.pointerType !== "mouse") return;
      const nx = e.clientX / Math.max(1, window.innerWidth) - 0.5;
      const ny = 0.5 - e.clientY / Math.max(1, window.innerHeight);
      targetLookX = nx * 0.09;
      targetLookY = ny * 0.065;
    };

    const onPointerLeave = () => {
      targetLookX = 0;
      targetLookY = 0;
    };

    let rafId = 0;
    let lastNow = performance.now();
    let elapsed = 0;
    let visible = false;
    let drawnReduced = false;
    let hiddenTab = document.hidden;

    const checkZoneVisible = () => {
      const manifesto = document.getElementById("manifesto");
      if (!manifesto) return true;
      return manifesto.getBoundingClientRect().top <= window.innerHeight + 140;
    };

    const setCanvasVisible = (next: boolean) => {
      if (next === visible) return;
      visible = next;
      canvas.style.opacity = next ? "1" : "0";
      canvas.style.visibility = next ? "visible" : "hidden";
    };

    const draw = (dt: number) => {
      elapsed += dt;
      const damp = reduced ? 1 : 1 - Math.exp(-dt * 3.0);
      lookX += (targetLookX - lookX) * damp;
      lookY += (targetLookY - lookY) * damp;

      const travel = reduced
        ? 0
        : (window.scrollY / Math.max(1, window.innerHeight)) * 1.15;

      gl.useProgram(program);
      gl.bindVertexArray(vao);
      gl.uniform2f(uRes, width, height);
      gl.uniform1f(uTravel, travel);
      gl.uniform2f(uLook, lookX, lookY);
      gl.uniform1f(uTime, elapsed);
      gl.uniform1f(uGrain, reduced ? 0 : 1);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindVertexArray(null);
    };

    const loop = (now: number) => {
      rafId = requestAnimationFrame(loop);
      if (hiddenTab) return;

      const dt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;

      const shouldShow = checkZoneVisible();
      setCanvasVisible(shouldShow);
      if (!shouldShow) return;

      if (reduced) {
        if (!drawnReduced) {
          drawnReduced = true;
          draw(0);
        }
        return;
      }

      draw(dt);
    };

    const onVisibilityChange = () => {
      hiddenTab = document.hidden;
      if (!hiddenTab) lastNow = performance.now();
    };

    const onResize = () => {
      resize();
      drawnReduced = false;
    };

    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onPointerLeave);
    document.addEventListener("visibilitychange", onVisibilityChange);

    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener(
        "pointerleave",
        onPointerLeave
      );
      document.removeEventListener("visibilitychange", onVisibilityChange);
      gl.deleteBuffer(vbo);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] h-screen w-screen transition-opacity duration-500"
      style={{
        opacity: 0,
        visibility: "hidden",
        background:
          "radial-gradient(120% 90% at 50% 50%, #1B112F 0%, #140C23 42%, #0C0815 100%)",
      }}
    />
  );
}
