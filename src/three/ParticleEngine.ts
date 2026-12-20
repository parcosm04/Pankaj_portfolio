import * as THREE from 'three';
import type { FormationId } from '../data/portfolio';
import { generateFormation, type FormationData } from './formations';
import { createRng } from './seededRandom';
import {
  PARTICLE_FRAGMENT_SHADER,
  PARTICLE_VERTEX_SHADER,
  STAR_FRAGMENT_SHADER,
  STAR_VERTEX_SHADER,
  STRUCT_LINE_FRAGMENT_SHADER,
  STRUCT_LINE_VERTEX_SHADER,
} from './shaders';

interface StageTransform {
  x: number;
  y: number;
  z: number;
  scale: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  signal: number;
}

const SECTION_ORDER: FormationId[] = [
  'processor',
  'neural',
  'riscv',
  'skills',
  'experience',
  'monogram',
];

function computeStageTransform(stageIdx: number, isMobile: boolean, aspect = 1.6): StageTransform {
  // Automatically keep formations cleanly inside narrow/square laptop viewports
  const fit = Math.min(1.0, Math.max(0.68, aspect / 1.55));

  if (isMobile) {
    switch (stageIdx) {
      case 0: return { x: 0, y: 0.95, z: -0.9, scale: 0.68, rotX: 0.08, rotY: 0, rotZ: 0, signal: 0.55 };
      case 1: return { x: 0, y: 0.85, z: -1.4, scale: 0.66, rotX: 0, rotY: 0.25, rotZ: 0, signal: 0.35 };
      case 2: return { x: 0, y: 0.78, z: -1.2, scale: 0.68, rotX: 0.05, rotY: -0.1, rotZ: 0, signal: 0.45 };
      case 3: return { x: 0, y: 0.65, z: -1.5, scale: 0.68, rotX: 0, rotY: 0, rotZ: 0, signal: 0.95 };
      case 4: return { x: 0, y: 0, z: -2.2, scale: 0.68, rotX: 0.05, rotY: 0, rotZ: 0, signal: 0.25 };
      default: return { x: 0, y: 0.45, z: -0.8, scale: 0.72, rotX: 0, rotY: 0, rotZ: 0, signal: 0.35 };
    }
  }

  switch (stageIdx) {
    case 0: return { x: 1.32 * fit, y: 0.02, z: -0.55, scale: 0.88 * fit + 0.1, rotX: 0.05, rotY: 0, rotZ: 0, signal: 0.58 };
    case 1: return { x: -1.52 * fit, y: 0.02, z: -0.45, scale: 0.88 * fit + 0.06, rotX: 0, rotY: 0.14, rotZ: 0, signal: 0.38 };
    case 2: return { x: 1.48 * fit, y: 0.28, z: -0.45, scale: 0.86 * fit + 0.06, rotX: 0.08, rotY: -0.05, rotZ: 0, signal: 0.48 };
    case 3: return { x: 1.52 * fit, y: 0.02, z: -0.45, scale: 0.88 * fit + 0.06, rotX: 0, rotY: 0, rotZ: 0, signal: 1.0 };
    case 4: return { x: 1.68 * fit, y: 0, z: -1.85, scale: 0.86, rotX: 0, rotY: 0, rotZ: 0, signal: 0.32 };
    default: return { x: 0, y: 0.18, z: -0.35, scale: 1.06 * fit + 0.04, rotX: 0, rotY: 0, rotZ: 0, signal: 0.38 };
  }
}

function detectParticleBudget(reducedMotion: boolean): { count: number; pixelRatio: number } {
  const isMobile = window.innerWidth <= 768 || window.matchMedia('(pointer: coarse)').matches;
  const cores = navigator.hardwareConcurrency || 4;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;

  if (reducedMotion) {
    return { count: isMobile ? 3000 : 6000, pixelRatio: Math.min(window.devicePixelRatio || 1, 1.25) };
  }
  if (isMobile) {
    return { count: cores >= 6 && mem >= 4 ? 8500 : 5200, pixelRatio: Math.min(window.devicePixelRatio || 1, 1.5) };
  }
  if (cores <= 4 || mem <= 4) {
    return { count: 14000, pixelRatio: Math.min(window.devicePixelRatio || 1, 1.5) };
  }
  if (cores >= 8 && mem >= 8) {
    return { count: 40000, pixelRatio: Math.min(window.devicePixelRatio || 1, 1.8) };
  }
  return { count: 26000, pixelRatio: Math.min(window.devicePixelRatio || 1, 1.65) };
}

export class ParticleEngine {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private group: THREE.Group;
  private points: THREE.Points;
  private geometry: THREE.BufferGeometry;
  private material: THREE.ShaderMaterial;
  private lineMesh: THREE.LineSegments;
  private lineMaterial: THREE.ShaderMaterial;
  private reticleGroup: THREE.Group;
  private stars: THREE.Points;
  private starMaterial: THREE.ShaderMaterial;

  private maxCount: number;
  private activeCount: number;
  private isMobile: boolean;
  private reducedMotion: boolean;

  private cache = new Map<FormationId, FormationData>();
  private posAttrs = new Map<FormationId, THREE.BufferAttribute>();
  private colAttrs = new Map<FormationId, THREE.BufferAttribute>();
  private clusterAttrs = new Map<FormationId, THREE.BufferAttribute>();
  private lineGeos = new Map<FormationId, THREE.BufferGeometry>();

  private currentA: FormationId = 'processor';
  private currentB: FormationId = 'neural';
  private currentLineId: FormationId = 'processor';
  private projectFormation: FormationId = 'riscv';

  private subMorphActive = false;
  private subMorphProgress = 1;
  private subMorphFrom: FormationId = 'riscv';
  private subMorphTo: FormationId = 'riscv';

  private targetScrollStage = 0;
  private smoothScrollStage = 0;
  private scrollNormalized = 0;
  private pointerX = 0;
  private pointerY = 0;
  private smoothPointerX = 0;
  private smoothPointerY = 0;
  private targetHighlightCluster = -1;

  private converge = 0;
  private rafId = 0;
  private lastTime = 0;
  private elapsed = 0;
  private disposed = false;
  private paused = false;

  private fpsSamples = 0;
  private fpsAccum = 0;
  private slowWindows = 0;
  private downshifts = 0;
  private prewarmTimer = 0;

  private onResizeBound: () => void;
  private onPointerMoveBound: (e: PointerEvent) => void;
  private onVisibilityBound: () => void;

  constructor(container: HTMLElement) {
    this.container = container;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.isMobile = window.innerWidth <= 768;

    const budget = detectParticleBudget(this.reducedMotion);
    this.maxCount = budget.count;
    this.activeCount = budget.count;

    this.renderer = new THREE.WebGLRenderer({
      antialias: false,
      alpha: true,
      powerPreference: 'high-performance',
      depth: false,
      stencil: false,
    });
    this.renderer.setPixelRatio(budget.pixelRatio);
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setClearColor(0x000000, 0);
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 50);
    this.camera.position.set(0, 0, this.isMobile ? 7.6 : 6.4);

    // Master transform group so particles + structural wireframes move in 100% lockstep
    this.group = new THREE.Group();
    this.scene.add(this.group);

    for (const id of SECTION_ORDER) {
      this.ensureFormation(id);
    }

    // 1) Main GPU morph particle cloud
    this.geometry = new THREE.BufferGeometry();
    const rng = createRng(4242);
    const seeds = new Float32Array(this.maxCount * 3);
    for (let i = 0; i < this.maxCount; i++) {
      seeds[i * 3] = rng();
      seeds[i * 3 + 1] = rng();
      seeds[i * 3 + 2] = 0.58 + rng() * 0.96;
    }

    this.geometry.setAttribute('position', this.posAttrs.get('processor')!);
    this.geometry.setAttribute('aPosA', this.posAttrs.get('processor')!);
    this.geometry.setAttribute('aPosB', this.posAttrs.get('neural')!);
    this.geometry.setAttribute('aColA', this.colAttrs.get('processor')!);
    this.geometry.setAttribute('aColB', this.colAttrs.get('neural')!);
    this.geometry.setAttribute('aCluster', this.clusterAttrs.get('processor')!);
    this.geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 3));
    this.geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 10);

    this.material = new THREE.ShaderMaterial({
      vertexShader: PARTICLE_VERTEX_SHADER,
      fragmentShader: PARTICLE_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uMorph: { value: 0 },
        uTime: { value: 0 },
        uPixelRatio: { value: budget.pixelRatio },
        uSizeBase: { value: this.isMobile ? 0.052 : 0.046 },
        uConverge: { value: this.reducedMotion ? 1.0 : 0.0 },
        uDisperse: { value: 0 },
        uReducedMotion: { value: this.reducedMotion ? 1.0 : 0.0 },
        uHighlightCluster: { value: -1.0 },
        uSignalActive: { value: 0.42 },
        uPointer: { value: new THREE.Vector2(0, 0) },
      },
    });

    this.points = new THREE.Points(this.geometry, this.material);
    this.points.frustumCulled = false;
    this.group.add(this.points);

    // 2) Synchronized crisp structural wireframe / trace line overlay (1 draw call!)
    this.lineMaterial = new THREE.ShaderMaterial({
      vertexShader: STRUCT_LINE_VERTEX_SHADER,
      fragmentShader: STRUCT_LINE_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uOpacity: { value: 0 },
        uTime: { value: 0 },
      },
    });
    this.lineMesh = new THREE.LineSegments(this.lineGeos.get('processor')!, this.lineMaterial);
    this.lineMesh.frustumCulled = false;
    this.group.add(this.lineMesh);

    // 3) Subtle outer floating precision reticle rings framing the active formation
    this.reticleGroup = new THREE.Group();
    const ringGeoA = new THREE.RingGeometry(2.38, 2.392, 96);
    const ringMatA = new THREE.MeshBasicMaterial({
      color: 0x408cff,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const ringA = new THREE.Mesh(ringGeoA, ringMatA);
    ringA.rotation.x = Math.PI * 0.42;
    this.reticleGroup.add(ringA);

    const tickPts: number[] = [];
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      const r0 = i % 3 === 0 ? 2.48 : 2.52;
      const r1 = 2.6;
      tickPts.push(Math.cos(a) * r0, Math.sin(a) * r0, 0, Math.cos(a) * r1, Math.sin(a) * r1, 0);
    }
    const tickGeo = new THREE.BufferGeometry();
    tickGeo.setAttribute('position', new THREE.Float32BufferAttribute(tickPts, 3));
    const tickMat = new THREE.LineBasicMaterial({
      color: 0xffb43b,
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const ticks = new THREE.LineSegments(tickGeo, tickMat);
    ticks.rotation.x = Math.PI * 0.42;
    this.reticleGroup.add(ticks);
    this.group.add(this.reticleGroup);

    // 4) Sparse ambient background starfield for deep parallax
    const starCount = this.isMobile ? 280 : 760;
    const starGeo = new THREE.BufferGeometry();
    const starPos = new Float32Array(starCount * 3);
    const starCol = new Float32Array(starCount * 3);
    const starSize = new Float32Array(starCount);
    const starTwinkle = new Float32Array(starCount);
    const sRng = createRng(777);
    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (sRng() * 2 - 1) * 15;
      starPos[i * 3 + 1] = (sRng() * 2 - 1) * 8.5;
      starPos[i * 3 + 2] = -3.2 - sRng() * 14;
      const pick = sRng();
      if (pick > 0.8) {
        starCol[i * 3] = 1.0; starCol[i * 3 + 1] = 0.72; starCol[i * 3 + 2] = 0.34;
      } else if (pick > 0.35) {
        starCol[i * 3] = 0.38; starCol[i * 3 + 1] = 0.62; starCol[i * 3 + 2] = 1.0;
      } else {
        starCol[i * 3] = 0.88; starCol[i * 3 + 1] = 0.92; starCol[i * 3 + 2] = 1.0;
      }
      starSize[i] = 0.032 + sRng() * 0.068;
      starTwinkle[i] = sRng();
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute('aColor', new THREE.BufferAttribute(starCol, 3));
    starGeo.setAttribute('aSize', new THREE.BufferAttribute(starSize, 1));
    starGeo.setAttribute('aTwinkle', new THREE.BufferAttribute(starTwinkle, 1));

    this.starMaterial = new THREE.ShaderMaterial({
      vertexShader: STAR_VERTEX_SHADER,
      fragmentShader: STAR_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: budget.pixelRatio },
        uScroll: { value: 0 },
        uReducedMotion: { value: this.reducedMotion ? 1.0 : 0.0 },
      },
    });
    this.stars = new THREE.Points(starGeo, this.starMaterial);
    this.stars.frustumCulled = false;
    this.scene.add(this.stars);

    this.onResizeBound = () => this.handleResize();
    this.onPointerMoveBound = (e: PointerEvent) => this.handlePointerMove(e);
    this.onVisibilityBound = () => this.handleVisibility();

    window.addEventListener('resize', this.onResizeBound, { passive: true });
    window.addEventListener('pointermove', this.onPointerMoveBound, { passive: true });
    document.addEventListener('visibilitychange', this.onVisibilityBound);

    this.lastTime = performance.now();
    this.loop(this.lastTime);

    // Pre-warm project sub-formations gently after first paint so switching is hitch-free
    this.prewarmTimer = window.setTimeout(() => {
      if (this.disposed) return;
      for (const id of ['pwm-asic', 'cpu-4bit', 'airvana', 'mosfet'] as FormationId[]) {
        if (this.disposed) return;
        this.ensureFormation(id);
      }
    }, 1200);
  }

  private ensureFormation(id: FormationId): FormationData {
    let data = this.cache.get(id);
    if (!data) {
      data = generateFormation(id, this.maxCount);
      this.cache.set(id, data);
      this.posAttrs.set(id, new THREE.BufferAttribute(data.positions, 3));
      this.colAttrs.set(id, new THREE.BufferAttribute(data.colors, 3));
      this.clusterAttrs.set(id, new THREE.BufferAttribute(data.clusters, 1));

      const lineGeo = new THREE.BufferGeometry();
      lineGeo.setAttribute('position', new THREE.BufferAttribute(data.linePositions, 3));
      lineGeo.setAttribute('aColor', new THREE.BufferAttribute(data.lineColors, 3));
      this.lineGeos.set(id, lineGeo);
    }
    return data;
  }

  private bindPair(idA: FormationId, idB: FormationId) {
    if (this.currentA === idA && this.currentB === idB) return;
    this.ensureFormation(idA);
    this.ensureFormation(idB);
    this.geometry.setAttribute('aPosA', this.posAttrs.get(idA)!);
    this.geometry.setAttribute('aPosB', this.posAttrs.get(idB)!);
    this.geometry.setAttribute('aColA', this.colAttrs.get(idA)!);
    this.geometry.setAttribute('aColB', this.colAttrs.get(idB)!);
    this.geometry.setAttribute('aCluster', this.clusterAttrs.get(idB === 'skills' ? 'skills' : idA)!);
    this.currentA = idA;
    this.currentB = idB;
  }

  private setLineFormation(id: FormationId) {
    if (this.currentLineId === id) return;
    this.ensureFormation(id);
    this.lineMesh.geometry = this.lineGeos.get(id)!;
    this.currentLineId = id;
  }

  setScrollStage(stage: number, normalized = 0) {
    this.targetScrollStage = Math.max(0, Math.min(5, stage));
    this.scrollNormalized = normalized;
  }

  setProjectFormation(id: FormationId) {
    if (id === this.projectFormation) return;
    this.ensureFormation(id);
    this.subMorphFrom = this.projectFormation;
    this.subMorphTo = id;
    this.projectFormation = id;
    this.subMorphProgress = 0;
    this.subMorphActive = true;
  }

  setSkillHighlight(cluster: number) {
    this.targetHighlightCluster = cluster;
  }

  snapToFormation(id: FormationId, stage = 2) {
    this.ensureFormation(id);
    this.projectFormation = id;
    this.subMorphActive = false;
    this.targetScrollStage = stage;
    this.smoothScrollStage = stage;
    this.bindPair(id, id);
    this.setLineFormation(id);
  }

  private handleResize() {
    if (this.disposed) return;
    this.isMobile = window.innerWidth <= 768;
    const pr = Math.min(window.devicePixelRatio || 1, this.isMobile ? 1.5 : 1.8);
    this.renderer.setPixelRatio(pr);
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.position.z = this.isMobile ? 7.6 : 6.4;
    this.camera.updateProjectionMatrix();
    this.material.uniforms.uPixelRatio.value = pr;
    this.material.uniforms.uSizeBase.value = this.isMobile ? 0.052 : 0.046;
    this.starMaterial.uniforms.uPixelRatio.value = pr;
  }

  private handlePointerMove(e: PointerEvent) {
    if (this.isMobile || this.reducedMotion) return;
    this.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
    this.pointerY = -(e.clientY / window.innerHeight) * 2 + 1;
  }

  private handleVisibility() {
    this.paused = document.hidden;
    if (!this.paused) this.lastTime = performance.now();
  }

  private loop = (now: number) => {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this.loop);
    if (this.paused) return;

    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;
    this.elapsed += dt;

    if (dt > 0 && dt < 0.049 && this.downshifts < 2 && this.elapsed > 3.2) {
      this.fpsAccum += 1 / dt;
      this.fpsSamples++;
      if (this.fpsSamples >= 120) {
        const avgFps = this.fpsAccum / this.fpsSamples;
        this.fpsAccum = 0;
        this.fpsSamples = 0;
        if (avgFps < 26) {
          this.slowWindows++;
          if (this.slowWindows >= 2) {
            this.slowWindows = 0;
            this.downshifts++;
            // Because formations are Fisher-Yates shuffled, downshifting keeps 100% of every silhouette intact!
            this.activeCount = Math.max(4800, Math.floor(this.activeCount * 0.72));
            this.geometry.setDrawRange(0, this.activeCount);
          }
        } else {
          this.slowWindows = 0;
        }
      }
    }

    if (this.converge < 1) {
      this.converge = Math.min(1, this.converge + dt * 0.85);
      this.material.uniforms.uConverge.value = 1 - Math.pow(1 - this.converge, 3);
    }

    const lerpFactor = 1 - Math.exp(-dt * (this.reducedMotion ? 10 : 6.4));
    this.smoothScrollStage += (this.targetScrollStage - this.smoothScrollStage) * lerpFactor;
    if (Math.abs(this.targetScrollStage - this.smoothScrollStage) < 0.008) {
      this.smoothScrollStage = this.targetScrollStage;
    }
    this.smoothPointerX += (this.pointerX - this.smoothPointerX) * (1 - Math.exp(-dt * 4.2));
    this.smoothPointerY += (this.pointerY - this.smoothPointerY) * (1 - Math.exp(-dt * 4.2));

    this.material.uniforms.uPointer.value.set(this.smoothPointerX, this.smoothPointerY);
    this.material.uniforms.uTime.value = this.elapsed;
    this.lineMaterial.uniforms.uTime.value = this.elapsed;
    this.starMaterial.uniforms.uTime.value = this.elapsed;
    this.starMaterial.uniforms.uScroll.value = this.scrollNormalized;

    const clamped = Math.max(0, Math.min(5, this.smoothScrollStage));
    const idxA = Math.min(4, Math.floor(clamped));
    const idxB = idxA + 1;
    const frac = clamped - idxA;

    const idA = idxA === 2 ? this.projectFormation : SECTION_ORDER[idxA];
    const idB = idxB === 2 ? this.projectFormation : SECTION_ORDER[idxB];

    // Update structural wireframe visibility (razor sharp at endpoints, softly fades out mid-morph)
    let activeMorph = frac;
    const nearProjects = Math.abs(clamped - 2) < 0.25;
    if (nearProjects && this.subMorphActive) {
      this.subMorphProgress = Math.min(1, this.subMorphProgress + dt * 1.45);
      this.bindPair(this.subMorphFrom, this.subMorphTo);
      const sm = this.subMorphProgress * this.subMorphProgress * (3 - 2 * this.subMorphProgress);
      this.material.uniforms.uMorph.value = sm;
      this.material.uniforms.uDisperse.value = Math.sin(sm * Math.PI) * 0.6;
      activeMorph = sm;
      this.setLineFormation(sm < 0.5 ? this.subMorphFrom : this.subMorphTo);
      if (this.subMorphProgress >= 1) this.subMorphActive = false;
    } else if (nearProjects && Math.abs(clamped - 2) < 0.04) {
      this.bindPair(this.projectFormation, this.projectFormation);
      this.material.uniforms.uMorph.value = 0;
      this.material.uniforms.uDisperse.value = 0;
      this.setLineFormation(this.projectFormation);
      activeMorph = 0;
    } else {
      this.bindPair(idA, idB);
      this.material.uniforms.uMorph.value = frac;
      this.material.uniforms.uDisperse.value = 0;
      this.setLineFormation(frac < 0.5 ? idA : idB);
    }

    const endpointClarity = Math.pow(Math.abs(activeMorph - 0.5) * 2.0, 2.0);
    const skillFade = this.targetHighlightCluster >= 0 && Math.abs(clamped - 3) < 0.5 ? 0.35 : 1.0;
    this.lineMaterial.uniforms.uOpacity.value =
      0.32 * endpointClarity * this.material.uniforms.uConverge.value * skillFade;

    const aspect = this.camera.aspect || 1.6;
    const tA = computeStageTransform(idxA, this.isMobile, aspect);
    const tB = computeStageTransform(idxB, this.isMobile, aspect);
    const sEase = frac * frac * (3 - 2 * frac);

    const tx = tA.x + (tB.x - tA.x) * sEase;
    const ty = tA.y + (tB.y - tA.y) * sEase;
    const tz = tA.z + (tB.z - tA.z) * sEase;
    const ts = tA.scale + (tB.scale - tA.scale) * sEase;
    const trx = tA.rotX + (tB.rotX - tA.rotX) * sEase;
    const tryBase = tA.rotY + (tB.rotY - tA.rotY) * sEase;
    const trz = tA.rotZ + (tB.rotZ - tA.rotZ) * sEase;
    const signal = tA.signal + (tB.signal - tA.signal) * sEase;

    const motionScale = this.reducedMotion ? 0.12 : 1.0;
    const autoYaw =
      clamped < 0.8
        ? Math.sin(this.elapsed * 0.34) * 0.2
        : clamped < 1.8
          ? Math.sin(this.elapsed * 0.28) * 0.14
          : clamped > 3.6 && clamped < 4.55
            ? this.elapsed * 0.14
            : clamped >= 4.75
              ? Math.sin(this.elapsed * 0.35) * 0.08
              : Math.sin(this.elapsed * 0.26) * 0.14;

    const pointerScale = clamped >= 4.75 ? 0.55 : 1.0;
    this.group.position.set(tx, ty + Math.sin(this.elapsed * 0.58) * 0.036 * motionScale, tz);
    this.group.scale.setScalar(ts);
    this.group.rotation.set(
      trx - this.smoothPointerY * 0.12 * motionScale * pointerScale,
      tryBase + (autoYaw + this.smoothPointerX * 0.22 * pointerScale) * motionScale,
      trz
    );

    // Subtle counter-rotating precision reticle ring
    this.reticleGroup.rotation.z = -this.elapsed * 0.09 * motionScale;
    this.reticleGroup.rotation.y = this.elapsed * 0.05 * motionScale;

    this.material.uniforms.uSignalActive.value = signal;

    const skillsProximity = Math.max(0, 1 - Math.abs(clamped - 3) * 1.8);
    this.material.uniforms.uHighlightCluster.value =
      skillsProximity > 0.25 && this.targetHighlightCluster >= 0 ? this.targetHighlightCluster : -1.0;

    // Subtle cinematic FOV breathing at mid-morph transitions
    const midMorph = Math.sin(frac * Math.PI);
    const targetFov = 42 + midMorph * 2.4 * motionScale;
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov = targetFov;
      this.camera.updateProjectionMatrix();
    }

    this.camera.position.x = this.smoothPointerX * 0.2 * motionScale;
    this.camera.position.y = this.smoothPointerY * 0.14 * motionScale;
    this.camera.lookAt(0, 0, 0);

    this.renderer.render(this.scene, this.camera);
  };

  dispose() {
    this.disposed = true;
    window.clearTimeout(this.prewarmTimer);
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.onResizeBound);
    window.removeEventListener('pointermove', this.onPointerMoveBound);
    document.removeEventListener('visibilitychange', this.onVisibilityBound);
    this.geometry.dispose();
    this.material.dispose();
    this.lineMaterial.dispose();
    this.lineGeos.forEach((g) => g.dispose());
    this.reticleGroup.traverse((child) => {
      if (child instanceof THREE.Mesh || child instanceof THREE.LineSegments) {
        child.geometry.dispose();
        if (child.material instanceof THREE.Material) child.material.dispose();
      }
    });
    this.stars.geometry.dispose();
    this.starMaterial.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
