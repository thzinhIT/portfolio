"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import {
  CASE_STUDIES,
  EXPERIENCE_DATA,
  SKILL_WALL_ITEMS,
  TOTAL_METERS,
} from "../data/v2-portfolio";

export interface ProjectedSkill {
  name: string;
  clusterId: string;
  relatedSlugs: string[];
  x: number;
  y: number;
  visible: boolean;
  opacity: number;
}

interface SceneCanvasProps {
  targetMeterRef: React.MutableRefObject<number>;
  activeClusterId: string;
  onMeterUpdate: (meter: number) => void;
  onProjectedSkills: (skills: ProjectedSkill[]) => void;
  onReady: () => void;
}

function createTextPlaneTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    draw(ctx, width, height);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createGroundRoughnessTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#888888";
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 900; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const r = 4 + Math.random() * 18;
      const v = Math.floor(60 + Math.random() * 150);
      const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, `rgba(${v},${v},${v},0.35)`);
      grad.addColorStop(1, `rgba(${v},${v},${v},0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 20);
  return tex;
}

function getPathX(z: number): number {
  if (z > -28) return 0; // Straight grand stone pathway at Home -> Cave Mouth
  return Math.sin((z + 28) * 0.055) * 0.65;
}

function createSmoothBoulderGeometry(
  radius: number,
  seed: number
): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(radius, 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const noise =
      1 +
      0.15 * Math.sin(x * 1.9 + seed) * Math.cos(y * 1.7 - seed) +
      0.09 * Math.sin(z * 2.3 + seed * 0.5);
    pos.setXYZ(i, x * noise, y * noise, z * noise);
  }
  geo.computeVertexNormals();
  return geo;
}

function buildSkyDome() {
  const uniforms = {
    uTopColor: { value: new THREE.Color(0x3e4b49) },
    uHorizonColor: { value: new THREE.Color(0x96a6a1) },
    uCaveFactor: { value: 0.0 },
    uExitFactor: { value: 0.0 },
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uTopColor;
      uniform vec3 uHorizonColor;
      uniform float uCaveFactor;
      uniform float uExitFactor;
      varying vec3 vWorldPos;
      void main() {
        vec3 dir = normalize(vWorldPos - cameraPosition);
        float h = clamp(dir.y * 1.35 + 0.14, 0.0, 1.0);
        vec3 mistySky = mix(uHorizonColor, uTopColor, pow(h, 0.68));
        vec3 caveCol = vec3(0.015, 0.02, 0.036);
        vec3 nightCol = mix(vec3(0.05, 0.08, 0.15), vec3(0.015, 0.025, 0.06), h);
        vec3 col = mix(mistySky, caveCol, uCaveFactor);
        col = mix(col, nightCol, uExitFactor);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const dome = new THREE.Mesh(new THREE.SphereGeometry(180, 32, 24), mat);
  return { dome, uniforms };
}

function buildGiantStoneWord(word: string): THREE.Mesh {
  const tex = createTextPlaneTexture(1024, 340, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.font = "900 240px Sora, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    // Subtle bevel/shadow depth
    ctx.fillStyle = "#161c24";
    ctx.fillText(word, w / 2 + 6, h / 2 + 8);
    const grad = ctx.createLinearGradient(0, 40, 0, h - 40);
    grad.addColorStop(0, "#3d4854");
    grad.addColorStop(0.55, "#262e38");
    grad.addColorStop(1, "#181f26");
    ctx.fillStyle = grad;
    ctx.fillText(word, w / 2, h / 2);
  });

  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    alphaTest: 0.08,
    side: THREE.DoubleSide,
  });
  return new THREE.Mesh(new THREE.PlaneGeometry(10.5, 3.5), mat);
}

function buildLanternBollard(x: number, z: number): THREE.Group {
  const g = new THREE.Group();
  const post = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.72, 0.18),
    new THREE.MeshStandardMaterial({ color: 0x1e252d, roughness: 0.7 })
  );
  post.position.y = 0.36;
  g.add(post);

  const glow = new THREE.Mesh(
    new THREE.BoxGeometry(0.13, 0.18, 0.13),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.45, 0.55) })
  );
  glow.position.y = 0.78;
  g.add(glow);

  const cap = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.06, 0.22),
    new THREE.MeshStandardMaterial({ color: 0x151a20, roughness: 0.6 })
  );
  cap.position.y = 0.9;
  g.add(cap);

  g.position.set(x, 0, z);
  return g;
}

function buildTorchExplorer() {
  const explorer = new THREE.Group();

  const cloakMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.65,
    metalness: 0.1,
  });
  const tunicMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.6,
    metalness: 0.1,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xf1c27d,
    roughness: 0.55,
  });
  const bootMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.75,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x5c3a21,
    roughness: 0.85,
  });

  const legGeo = new THREE.CapsuleGeometry(0.105, 0.44, 6, 12);
  legGeo.translate(0, -0.32, 0);
  const leftLeg = new THREE.Mesh(legGeo, bootMat);
  leftLeg.position.set(-0.14, 0.7, 0);
  const rightLeg = new THREE.Mesh(legGeo, bootMat);
  rightLeg.position.set(0.14, 0.7, 0);
  explorer.add(leftLeg, rightLeg);

  const torso = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.26, 0.4, 8, 16),
    cloakMat
  );
  torso.position.set(0, 1.08, 0);
  torso.scale.set(1.05, 1.0, 0.72);
  explorer.add(torso);

  const pack = new THREE.Mesh(
    new THREE.BoxGeometry(0.4, 0.48, 0.2),
    tunicMat
  );
  pack.position.set(0, 1.12, 0.22);
  explorer.add(pack);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 16, 16), skinMat);
  head.position.set(0, 1.66, -0.02);
  explorer.add(head);

  const hood = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.62),
    cloakMat
  );
  hood.position.set(0, 1.69, 0.02);
  hood.rotation.x = -0.2;
  explorer.add(hood);

  const armGeo = new THREE.CapsuleGeometry(0.08, 0.4, 6, 10);
  armGeo.translate(0, -0.22, 0);
  const leftArm = new THREE.Mesh(armGeo, tunicMat);
  leftArm.position.set(-0.36, 1.4, 0);
  explorer.add(leftArm);

  const rightArmGroup = new THREE.Group();
  rightArmGroup.position.set(0.36, 1.4, 0);
  const rightArm = new THREE.Mesh(armGeo, tunicMat);
  rightArm.rotation.x = 0.78;
  rightArmGroup.add(rightArm);

  const torchStick = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.026, 0.76, 12),
    woodMat
  );
  torchStick.position.set(0.02, -0.24, -0.56);
  torchStick.rotation.x = -0.35;
  rightArmGroup.add(torchStick);

  const outerFlame = new THREE.Mesh(
    new THREE.ConeGeometry(0.14, 0.38, 14),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(2.5, 1.0, 0.24),
      transparent: true,
      opacity: 0.94,
    })
  );
  outerFlame.position.set(0.02, 0.14, -0.72);
  rightArmGroup.add(outerFlame);

  const innerFlame = new THREE.Mesh(
    new THREE.ConeGeometry(0.075, 0.24, 12),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.6, 1.3) })
  );
  innerFlame.position.set(0.02, 0.1, -0.72);
  rightArmGroup.add(innerFlame);

  const torchLight = new THREE.PointLight(0xff8c42, 20, 24, 1.35);
  torchLight.position.set(0.02, 0.28, -0.78);
  rightArmGroup.add(torchLight);

  explorer.add(rightArmGroup);

  return {
    explorer,
    leftLeg,
    rightLeg,
    leftArm,
    rightArmGroup,
    outerFlame,
    innerFlame,
    torchLight,
  };
}

function buildMistyForestAndPathway(
  scene: THREE.Scene,
  roughnessMap: THREE.CanvasTexture
) {
  const forestGroup = new THREE.Group();

  // Mossy grass forest floor
  const groundMat = new THREE.MeshStandardMaterial({
    color: 0x29372e,
    roughness: 0.75,
    metalness: 0.06,
    roughnessMap,
    bumpMap: roughnessMap,
    bumpScale: 0.07,
  });
  const forestFloor = new THREE.Mesh(new THREE.PlaneGeometry(110, 62), groundMat);
  forestFloor.rotation.x = -Math.PI / 2;
  forestFloor.position.set(0, -0.04, -5);
  forestGroup.add(forestFloor);

  // Stone-paved pathway leading from foreground into Cave Mouth (z=18 to z=-22)
  const stoneTileMat = new THREE.MeshStandardMaterial({
    color: 0x454e52,
    roughness: 0.6,
    metalness: 0.12,
    roughnessMap,
  });
  for (let z = 16; z >= -22; z -= 1.35) {
    for (let col = -1; col <= 1; col++) {
      const tile = new THREE.Mesh(
        new THREE.BoxGeometry(1.15, 0.08, 1.18),
        stoneTileMat
      );
      tile.position.set(col * 1.25 + ((z % 2) * 0.08), -0.01, z);
      tile.rotation.y = ((col + z) % 3) * 0.02;
      forestGroup.add(tile);
    }
  }

  // Lantern bollards lining the stone pathway into the cave
  for (let z = 10; z >= -16; z -= 6.5) {
    forestGroup.add(buildLanternBollard(-2.5, z));
    forestGroup.add(buildLanternBollard(2.5, z));
  }
  // Extra warm entrance light inside cave mouth
  const entranceWarmLight = new THREE.PointLight(0xff9b4a, 14, 24);
  entranceWarmLight.position.set(0, 2.5, -24);
  forestGroup.add(entranceWarmLight);

  // Tall misty pine trees framing the clearing & behind the cave arch
  const trunkMat = new THREE.MeshStandardMaterial({
    color: 0x261d17,
    roughness: 0.9,
  });
  const leafMatA = new THREE.MeshStandardMaterial({
    color: 0x1d352e,
    roughness: 0.78,
  });
  const leafMatB = new THREE.MeshStandardMaterial({
    color: 0x264239,
    roughness: 0.78,
  });

  const makePine = (x: number, z: number, scale: number) => {
    const tree = new THREE.Group();
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18 * scale, 0.32 * scale, 4.2 * scale, 12),
      trunkMat
    );
    trunk.position.y = 2.1 * scale;
    tree.add(trunk);

    const c1 = new THREE.Mesh(
      new THREE.ConeGeometry(1.7 * scale, 3.6 * scale, 16),
      leafMatA
    );
    c1.position.y = 4.5 * scale;
    const c2 = new THREE.Mesh(
      new THREE.ConeGeometry(1.35 * scale, 3.1 * scale, 16),
      leafMatB
    );
    c2.position.y = 6.2 * scale;
    const c3 = new THREE.Mesh(
      new THREE.ConeGeometry(0.95 * scale, 2.5 * scale, 16),
      leafMatA
    );
    c3.position.y = 7.7 * scale;
    tree.add(c1, c2, c3);
    tree.position.set(x, 0, z);
    return tree;
  };

  // Foreground & mid-clearing framing trees (left and right)
  const treeCoords = [
    [-7.5, 8, 1.3],
    [7.8, 7, 1.35],
    [-11.5, 2, 1.45],
    [11.5, 1, 1.4],
    [-13.5, -6, 1.5],
    [13.5, -7, 1.5],
    [-9.5, -13, 1.25],
    [9.5, -13, 1.3],
    [-16, -15, 1.6],
    [16, -16, 1.55],
    [-6.5, -22, 1.45],
    [6.8, -22, 1.5],
    [-12, -25, 1.65],
    [12, -25, 1.6],
    [-3.8, -24, 1.35],
    [3.8, -24, 1.35],
  ];
  treeCoords.forEach(([x, z, s]) => forestGroup.add(makePine(x, z, s)));

  scene.add(forestGroup);
}

function buildCaveEnvironment(
  scene: THREE.Scene,
  roughnessMap: THREE.CanvasTexture
) {
  const caveGroup = new THREE.Group();

  const rockMat = new THREE.MeshStandardMaterial({
    color: 0x32393d,
    roughness: 0.76,
    metalness: 0.12,
    roughnessMap,
  });
  const darkRockMat = new THREE.MeshStandardMaterial({
    color: 0x161b22,
    roughness: 0.72,
    metalness: 0.16,
    roughnessMap,
    bumpMap: roughnessMap,
    bumpScale: 0.08,
  });
  const mossCapMat = new THREE.MeshStandardMaterial({
    color: 0x2c4232,
    roughness: 0.85,
  });

  // Cave floor (z = -20 to -198)
  const caveFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(26, 180),
    darkRockMat
  );
  caveFloor.rotation.x = -Math.PI / 2;
  caveFloor.position.set(0, -0.03, -110);
  caveGroup.add(caveFloor);

  // Grand Circular Cave Mouth Arch at z = -20 (visible right from Home!)
  const archRocks = [
    { x: -5.5, y: 1.6, r: 2.8, moss: false },
    { x: -4.8, y: 4.1, r: 2.6, moss: true },
    { x: -2.6, y: 5.9, r: 2.5, moss: true },
    { x: 0.0, y: 6.4, r: 2.6, moss: true },
    { x: 2.7, y: 5.8, r: 2.5, moss: true },
    { x: 4.9, y: 4.0, r: 2.6, moss: true },
    { x: 5.5, y: 1.6, r: 2.8, moss: false },
  ];
  archRocks.forEach((b, idx) => {
    const boulder = new THREE.Mesh(
      createSmoothBoulderGeometry(b.r, idx + 2.1),
      rockMat
    );
    boulder.position.set(b.x, b.y, -20);
    caveGroup.add(boulder);

    if (b.moss) {
      const cap = new THREE.Mesh(
        createSmoothBoulderGeometry(b.r * 0.65, idx + 9.4),
        mossCapMat
      );
      cap.position.set(b.x, b.y + b.r * 0.55, -20);
      cap.scale.set(1.1, 0.45, 0.95);
      caveGroup.add(cap);
    }
  });

  // Cave Tunnel Walls, Roof, Lanterns & Crystals (z = -24 to -194)
  const stalactiteGeo = new THREE.ConeGeometry(0.42, 2.0, 14);
  const crystalMatAmber = new THREE.MeshBasicMaterial({
    color: new THREE.Color(2.1, 1.35, 0.75),
  });
  const crystalMatCyan = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0.45, 1.65, 2.3),
  });

  for (let z = -25; z >= -194; z -= 6.5) {
    const px = getPathX(z);
    const leftWall = new THREE.Mesh(
      createSmoothBoulderGeometry(3.2, z * 0.3),
      darkRockMat
    );
    leftWall.position.set(px - 6.6, 2.7, z);
    leftWall.scale.set(0.95, 1.65, 1.3);
    caveGroup.add(leftWall);

    const rightWall = new THREE.Mesh(
      createSmoothBoulderGeometry(3.2, z * 0.7),
      darkRockMat
    );
    rightWall.position.set(px + 6.6, 2.7, z);
    rightWall.scale.set(0.95, 1.65, 1.3);
    caveGroup.add(rightWall);

    const roof = new THREE.Mesh(
      createSmoothBoulderGeometry(4.5, z * 0.5),
      darkRockMat
    );
    roof.position.set(px, 7.6, z);
    roof.scale.set(1.9, 0.68, 1.25);
    caveGroup.add(roof);

    // Warm wall lanterns inside tunnel entrance (z=-25..-55)
    if (z >= -56 && Math.abs(z) % 13 < 6) {
      caveGroup.add(buildLanternBollard(px - 3.3, z));
      caveGroup.add(buildLanternBollard(px + 3.3, z));
    }

    const stalL = new THREE.Mesh(stalactiteGeo, darkRockMat);
    stalL.position.set(px - 2.3, 5.7, z - 1.5);
    stalL.rotation.x = Math.PI;
    caveGroup.add(stalL);

    const stalR = new THREE.Mesh(stalactiteGeo, darkRockMat);
    stalR.position.set(px + 2.5, 5.5, z - 3.2);
    stalR.rotation.x = Math.PI;
    caveGroup.add(stalR);

    if (z <= -118 && z >= -186) {
      const crystalMat =
        Math.abs(z) % 2 === 0 ? crystalMatCyan : crystalMatAmber;
      const crystal = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.45, 0),
        crystalMat
      );
      const side = Math.abs(z) % 13 < 6 ? -1 : 1;
      crystal.position.set(px + side * 4.4, 1.4, z - 1.2);
      crystal.scale.set(0.6, 1.8, 0.6);
      crystal.rotation.z = side * 0.35;
      caveGroup.add(crystal);
    }
  }

  scene.add(caveGroup);
}

function buildForestSpiritMascot(): THREE.Group {
  const mascot = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.7,
    roughness: 0.25,
  });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
  const glowMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(2.0, 1.4, 0.8),
  });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.45, 20, 20), bodyMat);
  body.position.y = 1.05;
  mascot.add(body);

  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), eyeMat);
  eyeL.position.set(-0.14, 1.1, 0.4);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.14;
  mascot.add(eyeL, eyeR);

  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(0.32, 0.03, 12, 32),
    glowMat
  );
  halo.rotation.x = Math.PI / 2;
  halo.position.y = 1.72;
  mascot.add(halo);

  return mascot;
}

export function SceneCanvas({
  targetMeterRef,
  activeClusterId,
  onMeterUpdate,
  onProjectedSkills,
  onReady,
}: SceneCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const activeClusterRef = useRef(activeClusterId);
  activeClusterRef.current = activeClusterId;

  const onMeterUpdateRef = useRef(onMeterUpdate);
  onMeterUpdateRef.current = onMeterUpdate;
  const onProjectedSkillsRef = useRef(onProjectedSkills);
  onProjectedSkillsRef.current = onProjectedSkills;
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const mistyFogColor = new THREE.Color(0x748580);
    const caveFogColor = new THREE.Color(0x04060c);
    const exitFogColor = new THREE.Color(0x060b18);

    scene.fog = new THREE.FogExp2(0x748580, 0.017);

    const camera = new THREE.PerspectiveCamera(
      52,
      container.clientWidth / container.clientHeight,
      0.1,
      240
    );
    camera.position.set(0, 2.35, 14.0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.appendChild(renderer.domElement);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.35;

    const composer = new EffectComposer(renderer);
    composer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    composer.setSize(container.clientWidth, container.clientHeight);
    composer.addPass(new RenderPass(scene, camera));
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(container.clientWidth, container.clientHeight),
      0.48,
      0.55,
      0.82
    );
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass());

    const { dome: skyDome, uniforms: skyUniforms } = buildSkyDome();
    scene.add(skyDome);

    const ambientLight = new THREE.AmbientLight(0xdce7e3, 0.95);
    scene.add(ambientLight);

    const overcastLight = new THREE.DirectionalLight(0xf1f5f9, 1.15);
    overcastLight.position.set(-8, 22, 16);
    scene.add(overcastLight);

    // 3rd-person Torch Explorer
    const {
      explorer,
      leftLeg,
      rightLeg,
      leftArm,
      rightArmGroup,
      outerFlame,
      innerFlame,
      torchLight,
    } = buildTorchExplorer();
    scene.add(explorer);

    const emberCount = 46;
    const emberPositions = new Float32Array(emberCount * 3);
    const emberVelocities = Array.from({ length: emberCount }, () => ({
      vx: (Math.random() - 0.5) * 0.012,
      vy: 0.015 + Math.random() * 0.024,
      vz: (Math.random() - 0.5) * 0.012,
      life: Math.random(),
    }));
    const emberGeo = new THREE.BufferGeometry();
    emberGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(emberPositions, 3)
    );
    scene.add(
      new THREE.Points(
        emberGeo,
        new THREE.PointsMaterial({
          color: new THREE.Color(2.2, 1.15, 0.35),
          size: 0.075,
          transparent: true,
          opacity: 0.92,
        })
      )
    );

    const roughnessMap = createGroundRoughnessTexture();
    buildMistyForestAndPathway(scene, roughnessMap);
    buildCaveEnvironment(scene, roughnessMap);

    // Giant 3D "THANH" (left) and "VINH" (right) flanking the Cave Mouth!
    const thanhWord = buildGiantStoneWord("THANH");
    thanhWord.position.set(-9.4, 1.85, -13.5);
    thanhWord.rotation.y = 0.08;
    scene.add(thanhWord);

    const vinhWord = buildGiantStoneWord("VINH");
    vinhWord.position.set(9.4, 1.85, -13.5);
    vinhWord.rotation.y = -0.08;
    scene.add(vinhWord);

    // ZONE 2: ABOUT (044m) — Portrait Shrine inside outer cave
    const avatarGroup = new THREE.Group();
    avatarGroup.position.set(-2.3, 2.0, -45.5);
    const glassFrame = new THREE.Mesh(
      new THREE.PlaneGeometry(3.0, 3.8),
      new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        transparent: true,
        opacity: 0.55,
        roughness: 0.25,
      })
    );
    avatarGroup.add(glassFrame);
    const frameBorder = new THREE.Mesh(
      new THREE.BoxGeometry(3.1, 0.05, 0.06),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(1.8, 1.25, 0.75) })
    );
    frameBorder.position.y = -1.92;
    avatarGroup.add(frameBorder);

    new THREE.TextureLoader().load(
      "/Firefly_RemoveBackground.png",
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        const portrait = new THREE.Mesh(
          new THREE.PlaneGeometry(2.8, 3.6),
          new THREE.MeshBasicMaterial({
            map: tex,
            transparent: true,
            alphaTest: 0.05,
          })
        );
        portrait.position.z = 0.04;
        avatarGroup.add(portrait);
      },
      undefined,
      () => {}
    );
    scene.add(avatarGroup);

    // ZONE 3: EXPERTISE (067m) — Spirit Mascot & Skill Anchors
    const spiritMascot = buildForestSpiritMascot();
    spiritMascot.position.set(-2.1, 0.25, -69);
    scene.add(spiritMascot);

    const skillAnchors = SKILL_WALL_ITEMS.map((item) => {
      const vec = new THREE.Vector3(
        item.side === "left" ? -4.9 : 4.9,
        item.yOffset,
        -item.zMeter
      );
      const dot = new THREE.Mesh(
        new THREE.SphereGeometry(0.09, 12, 12),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(2.0, 1.35, 0.8) })
      );
      dot.position.copy(vec);
      scene.add(dot);
      return { item, vec };
    });

    // ZONE 4: EXPERIENCE (093m) — Ancient Monolith Slabs
    EXPERIENCE_DATA.forEach((exp, idx) => {
      const slabTex = createTextPlaneTexture(512, 768, (ctx, w, h) => {
        ctx.fillStyle = "#151922";
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "#e8b482";
        ctx.fillRect(36, 44, 80, 6);

        ctx.font = "500 24px monospace";
        ctx.fillStyle = "#e8b482";
        ctx.fillText(exp.period, 36, 98);

        ctx.font = "700 40px Sora, system-ui, sans-serif";
        ctx.fillStyle = "#ffffff";
        const words = exp.company.split(" ");
        let line = "";
        let y = 170;
        words.forEach((word) => {
          const test = line ? `${line} ${word}` : word;
          if (ctx.measureText(test).width > w - 72) {
            ctx.fillText(line, 36, y);
            line = word;
            y += 50;
          } else {
            line = test;
          }
        });
        if (line) ctx.fillText(line, 36, y);

        ctx.font = "400 26px Sora, system-ui, sans-serif";
        ctx.fillStyle = "#94a3b8";
        ctx.fillText(exp.role, 36, y + 60);
      });

      const slab = new THREE.Mesh(
        new THREE.BoxGeometry(2.3, 3.6, 0.32),
        new THREE.MeshStandardMaterial({ map: slabTex, roughness: 0.45 })
      );
      slab.position.set(3.4, 1.85, -90 - idx * 6.2);
      slab.rotation.y = -0.35;
      scene.add(slab);
    });

    // ZONE 5: CRYSTAL CAVERN (124m–176m) — Work Boards
    CASE_STUDIES.forEach((proj, idx) => {
      const boardTex = createTextPlaneTexture(768, 480, (ctx, w, h) => {
        ctx.fillStyle = "#0e121c";
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = "rgba(232, 180, 130, 0.55)";
        ctx.lineWidth = 4;
        ctx.strokeRect(10, 10, w - 20, h - 20);

        ctx.font = "500 22px monospace";
        ctx.fillStyle = "#e8b482";
        ctx.fillText(`0${proj.index} · ${proj.category.toUpperCase()}`, 42, 62);

        ctx.font = "700 40px Sora, system-ui, sans-serif";
        ctx.fillStyle = "#ffffff";
        ctx.fillText(proj.title, 42, 120);

        const nodeW = 148;
        const gap = 26;
        const startX = 42;
        proj.diagramNodes.forEach((node, nIdx) => {
          const nx = startX + nIdx * (nodeW + gap);
          const ny = 200;
          ctx.fillStyle = "#171d2e";
          ctx.fillRect(nx, ny, nodeW, 110);
          ctx.strokeStyle = "#e8b482";
          ctx.lineWidth = 2;
          ctx.strokeRect(nx, ny, nodeW, 110);

          ctx.font = "600 18px Sora, system-ui, sans-serif";
          ctx.fillStyle = "#ffffff";
          ctx.fillText(node.label, nx + 12, ny + 44);

          ctx.font = "400 14px monospace";
          ctx.fillStyle = "#94a3b8";
          ctx.fillText(node.sublabel, nx + 12, ny + 76);

          if (nIdx < proj.diagramNodes.length - 1) {
            ctx.strokeStyle = "#e8b482";
            ctx.beginPath();
            ctx.moveTo(nx + nodeW, ny + 55);
            ctx.lineTo(nx + nodeW + gap, ny + 55);
            ctx.stroke();
          }
        });

        ctx.font = "400 20px monospace";
        ctx.fillStyle = "#cbd5e1";
        ctx.fillText(proj.stack.join("  /  "), 42, 415);
      });

      const board = new THREE.Mesh(
        new THREE.BoxGeometry(4.5, 2.8, 0.2),
        new THREE.MeshStandardMaterial({ map: boardTex, roughness: 0.35 })
      );
      const isRight = idx % 2 === 0;
      const zPos = -128 - idx * 11;
      board.position.set(isRight ? 2.8 : -2.8, 2.2, zPos);
      board.rotation.y = isRight ? -0.32 : 0.32;
      scene.add(board);

      const baseGlow = new THREE.Mesh(
        new THREE.BoxGeometry(4.1, 0.06, 0.28),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 1.35, 0.78) })
      );
      baseGlow.position.set(isRight ? 2.8 : -2.8, 0.72, zPos);
      baseGlow.rotation.y = isRight ? -0.32 : 0.32;
      scene.add(baseGlow);
    });

    // ZONE 6: CAMPFIRE EXIT (203–208m)
    const exitFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(70, 42),
      new THREE.MeshStandardMaterial({
        color: 0x090d14,
        roughness: 0.75,
        roughnessMap,
      })
    );
    exitFloor.rotation.x = -Math.PI / 2;
    exitFloor.position.set(0, -0.04, -210);
    scene.add(exitFloor);

    const campfireGroup = new THREE.Group();
    campfireGroup.position.set(0, 0, -206);
    const logMat = new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.85 });
    for (let i = 0; i < 4; i++) {
      const log = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.13, 1.3, 12),
        logMat
      );
      log.position.y = 0.12;
      log.rotation.z = Math.PI / 2 - 0.18;
      log.rotation.y = (i * Math.PI) / 4;
      campfireGroup.add(log);
    }
    const campFlame = new THREE.Mesh(
      new THREE.ConeGeometry(0.36, 0.95, 16),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 1.1, 0.25) })
    );
    campFlame.position.y = 0.55;
    campfireGroup.add(campFlame);

    const campLight = new THREE.PointLight(0xff8c42, 22, 32);
    campLight.position.set(0, 1.2, 0);
    campfireGroup.add(campLight);
    scene.add(campfireGroup);

    const starCount = 600;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 95;
      starPos[i * 3 + 1] = 2.5 + Math.random() * 35;
      starPos[i * 3 + 2] = -188 - Math.random() * 65;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    scene.add(
      new THREE.Points(
        starGeo,
        new THREE.PointsMaterial({
          color: new THREE.Color(1.4, 1.5, 1.7),
          size: 0.14,
          transparent: true,
          opacity: 0.88,
        })
      )
    );

    // =====================================================
    // ANIMATION LOOP
    // =====================================================
    let currentMeter = 0;
    let pointerX = 0;
    let pointerY = 0;
    let frameId = 0;
    let lastReportedMeter = -1;
    let wasInSkillsZone = false;
    let lastSkillEmitTime = 0;
    let walkPhase = 0;
    const clock = new THREE.Clock();
    const tempVec = new THREE.Vector3();
    const tempFog = new THREE.Color();

    const handlePointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer.setSize(w, h);
      bloomPass.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, clock.getDelta());
      const elapsed = clock.elapsedTime;

      const meterDamp = 1 - Math.exp(-7.5 * dt);
      const camDamp = 1 - Math.exp(-6.5 * dt);

      const target = Math.max(0, Math.min(TOTAL_METERS, targetMeterRef.current));
      const meterDelta = target - currentMeter;
      currentMeter += meterDelta * meterDamp;

      const roundedMeter = Math.round(currentMeter);
      if (roundedMeter !== lastReportedMeter) {
        lastReportedMeter = roundedMeter;
        onMeterUpdateRef.current(roundedMeter);
      }

      const camZ = 14.0 - currentMeter * 1.02;
      const charZ = camZ - 6.5;
      const pathX = getPathX(charZ);

      explorer.position.set(pathX, 0, charZ);
      const nextPathX = getPathX(charZ - 1.0);
      explorer.rotation.y = Math.atan2(-(nextPathX - pathX), 1.0) * 0.4;

      const speed = Math.min(1.5, Math.abs(meterDelta) * 0.35);
      walkPhase += dt * (2.5 + speed * 8);
      const swing = Math.sin(walkPhase) * Math.min(0.65, speed * 0.65);
      leftLeg.rotation.x = swing;
      rightLeg.rotation.x = -swing;
      leftArm.rotation.x = -swing * 0.7;
      rightArmGroup.rotation.x = Math.sin(elapsed * 2.2) * 0.04;
      explorer.position.y =
        Math.abs(Math.sin(walkPhase)) * Math.min(0.075, speed * 0.075);

      const flicker =
        Math.sin(elapsed * 16) * 0.12 +
        Math.sin(elapsed * 27) * 0.08 +
        Math.cos(elapsed * 9) * 0.06;
      outerFlame.scale.set(
        1 + flicker * 0.4,
        1 + flicker * 0.7,
        1 + flicker * 0.4
      );
      innerFlame.scale.set(1 - flicker * 0.3, 1 + flicker * 0.5, 1);
      torchLight.intensity = 20 + flicker * 14;

      const torchTipWorld = new THREE.Vector3(0.02, 0.22, -0.74);
      rightArmGroup.localToWorld(torchTipWorld);
      const posAttr = emberGeo.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < emberCount; i++) {
        const v = emberVelocities[i];
        v.life += dt * 0.95;
        if (v.life >= 1) {
          v.life = 0;
          emberPositions[i * 3] =
            torchTipWorld.x + (Math.random() - 0.5) * 0.18;
          emberPositions[i * 3 + 1] = torchTipWorld.y;
          emberPositions[i * 3 + 2] =
            torchTipWorld.z + (Math.random() - 0.5) * 0.18;
        } else {
          emberPositions[i * 3] += v.vx;
          emberPositions[i * 3 + 1] += v.vy;
          emberPositions[i * 3 + 2] += v.vz;
        }
      }
      posAttr.needsUpdate = true;

      const targetCamX = pathX * 0.65 + pointerX * 0.55;
      const targetCamY = 2.35 - pointerY * 0.22;
      camera.position.x += (targetCamX - camera.position.x) * camDamp;
      camera.position.y += (targetCamY - camera.position.y) * camDamp;
      camera.position.z = camZ;
      camera.lookAt(
        pathX * 0.8 + pointerX * 0.22,
        1.85 - pointerY * 0.14,
        charZ - 8.5
      );

      skyDome.position.copy(camera.position);

      // Misty Overcast Forest (0..20m) -> Cave Entrance Darkening (20..42m) -> Deep Cave (42..188m) -> Night Exit
      if (currentMeter < 18) {
        tempFog.copy(mistyFogColor);
        skyUniforms.uCaveFactor.value = 0.0;
        skyUniforms.uExitFactor.value = 0.0;
        ambientLight.intensity = 0.95;
        overcastLight.intensity = 1.15;
      } else if (currentMeter < 42) {
        const t = (currentMeter - 18) / 24;
        tempFog.copy(mistyFogColor).lerp(caveFogColor, t);
        skyUniforms.uCaveFactor.value = t;
        skyUniforms.uExitFactor.value = 0.0;
        ambientLight.intensity = 0.95 - t * 0.7;
        overcastLight.intensity = 1.15 - t * 1.0;
      } else if (currentMeter < 188) {
        tempFog.copy(caveFogColor);
        skyUniforms.uCaveFactor.value = 1.0;
        skyUniforms.uExitFactor.value = 0.0;
        ambientLight.intensity = 0.25;
        overcastLight.intensity = 0.15;
      } else {
        const t = Math.min(1, (currentMeter - 188) / 14);
        tempFog.copy(caveFogColor).lerp(exitFogColor, t);
        skyUniforms.uCaveFactor.value = 1.0 - t;
        skyUniforms.uExitFactor.value = t;
        ambientLight.intensity = 0.25 + t * 0.2;
        overcastLight.intensity = 0.15 + t * 0.4;
      }

      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.copy(tempFog);
        scene.fog.density = currentMeter < 28 ? 0.017 : 0.022;
      }

      avatarGroup.position.y = 2.0 + Math.sin(elapsed * 1.4) * 0.06;
      spiritMascot.position.y = 0.45 + Math.sin(elapsed * 2.1) * 0.16;
      spiritMascot.rotation.y = elapsed * 0.7;
      campFlame.scale.set(
        1 + flicker * 0.3,
        1 + flicker * 0.6,
        1 + flicker * 0.3
      );
      campLight.intensity = 22 + flicker * 16;

      if (currentMeter >= 46 && currentMeter <= 86) {
        wasInSkillsZone = true;
        const now = performance.now();
        if (now - lastSkillEmitTime > 45) {
          lastSkillEmitTime = now;
          const w = container.clientWidth;
          const h = container.clientHeight;
          const projected: ProjectedSkill[] = skillAnchors.map(({ item, vec }) => {
            tempVec.copy(vec).project(camera);
            const inFront = tempVec.z < 1 && tempVec.z > -1;
            const dist = Math.abs(item.zMeter - currentMeter);
            const visible =
              inFront && dist < 18 && item.zMeter < currentMeter + 22;
            const x = (tempVec.x * 0.5 + 0.5) * w;
            const y = (-tempVec.y * 0.5 + 0.5) * h;
            const isActiveCluster =
              activeClusterRef.current === "all" ||
              item.clusterId === activeClusterRef.current;
            return {
              name: item.name,
              clusterId: item.clusterId,
              relatedSlugs: item.relatedSlugs,
              x,
              y,
              visible,
              opacity: visible ? (isActiveCluster ? 1 : 0.32) : 0,
            };
          });
          onProjectedSkillsRef.current(projected);
        }
      } else if (wasInSkillsZone) {
        wasInSkillsZone = false;
        onProjectedSkillsRef.current([]);
      }

      composer.render();
    };

    onReadyRef.current();
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("resize", handleResize);
      composer.dispose();
      envRT.dispose();
      pmremGenerator.dispose();
      roughnessMap.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [targetMeterRef]);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-0 h-full w-full overflow-hidden"
      aria-hidden="true"
    />
  );
}
