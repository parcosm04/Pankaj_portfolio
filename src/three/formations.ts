import type { FormationId } from '../data/portfolio';
import { createRng } from './seededRandom';

export interface FormationData {
  positions: Float32Array;
  colors: Float32Array;
  clusters: Float32Array;
  linePositions: Float32Array;
  lineColors: Float32Array;
}

const BLUE: [number, number, number] = [0.251, 0.549, 1.0];       // #408CFF
const ICE: [number, number, number] = [0.46, 0.76, 1.0];         // Crisp cyan-blue accent
const GOLD: [number, number, number] = [1.0, 0.706, 0.231];       // #FFB43B
const WHITE: [number, number, number] = [0.94, 0.96, 1.0];        // Crisp luminous white
const HIGHLIGHT: [number, number, number] = [1.0, 0.87, 0.58];    // #FFDE94
const DEEP_BLUE: [number, number, number] = [0.12, 0.3, 0.72];

function mixColor(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): [number, number, number] {
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
}

class FormationWriter {
  positions: Float32Array;
  colors: Float32Array;
  clusters: Float32Array;
  lineVerts: number[] = [];
  lineCols: number[] = [];
  index = 0;
  count: number;

  constructor(count: number) {
    this.count = count;
    this.positions = new Float32Array(count * 3);
    this.colors = new Float32Array(count * 3);
    this.clusters = new Float32Array(count);
    this.clusters.fill(-1);
  }

  push(x: number, y: number, z: number, c: [number, number, number], cluster = -1) {
    if (this.index >= this.count) return;
    const i3 = this.index * 3;
    this.positions[i3] = x;
    this.positions[i3 + 1] = y;
    this.positions[i3 + 2] = z;
    this.colors[i3] = c[0];
    this.colors[i3 + 1] = c[1];
    this.colors[i3 + 2] = c[2];
    this.clusters[this.index] = cluster;
    this.index++;
  }

  seg(
    x0: number, y0: number, z0: number,
    x1: number, y1: number, z1: number,
    c: [number, number, number],
    c2?: [number, number, number]
  ) {
    const endC = c2 ?? c;
    this.lineVerts.push(x0, y0, z0, x1, y1, z1);
    this.lineCols.push(c[0], c[1], c[2], endC[0], endC[1], endC[2]);
  }

  line(
    x0: number, y0: number, z0: number,
    x1: number, y1: number, z1: number,
    n: number,
    c: [number, number, number],
    rng: () => number,
    jitter = 0.006,
    cluster = -1,
    addWire = false
  ) {
    if (addWire) this.seg(x0, y0, z0, x1, y1, z1, c);
    for (let i = 0; i < n && this.index < this.count; i++) {
      const t = i / Math.max(1, n - 1);
      this.push(
        x0 + (x1 - x0) * t + (rng() - 0.5) * jitter,
        y0 + (y1 - y0) * t + (rng() - 0.5) * jitter,
        z0 + (z1 - z0) * t + (rng() - 0.5) * jitter,
        c,
        cluster
      );
    }
  }

  boxWire(
    cx: number, cy: number, cz: number,
    hx: number, hy: number, hz: number,
    c: [number, number, number]
  ) {
    const x0 = cx - hx, x1 = cx + hx;
    const y0 = cy - hy, y1 = cy + hy;
    const z0 = cz - hz, z1 = cz + hz;
    // Bottom & top loops
    this.seg(x0, y0, z0, x1, y0, z0, c);
    this.seg(x1, y0, z0, x1, y0, z1, c);
    this.seg(x1, y0, z1, x0, y0, z1, c);
    this.seg(x0, y0, z1, x0, y0, z0, c);
    this.seg(x0, y1, z0, x1, y1, z0, c);
    this.seg(x1, y1, z0, x1, y1, z1, c);
    this.seg(x1, y1, z1, x0, y1, z1, c);
    this.seg(x0, y1, z1, x0, y1, z0, c);
    // Vertical corners
    this.seg(x0, y0, z0, x0, y1, z0, c);
    this.seg(x1, y0, z0, x1, y1, z0, c);
    this.seg(x1, y0, z1, x1, y1, z1, c);
    this.seg(x0, y0, z1, x0, y1, z1, c);
  }

  fillRemaining(rng: () => number, radius = 2.05) {
    while (this.index < this.count) {
      const theta = rng() * Math.PI * 2;
      const phi = Math.acos(2 * rng() - 1);
      const r = radius * (0.48 + rng() * 0.56);
      const c = rng() > 0.72 ? GOLD : rng() > 0.35 ? BLUE : ICE;
      this.push(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.sin(phi) * Math.sin(theta),
        r * Math.cos(phi),
        mixColor(c, DEEP_BLUE, 0.5)
      );
    }
  }

  rotateAll(rx: number, ry: number, rz = 0) {
    const cX = Math.cos(rx), sX = Math.sin(rx);
    const cY = Math.cos(ry), sY = Math.sin(ry);
    const cZ = Math.cos(rz), sZ = Math.sin(rz);

    const rotArr = (arr: Float32Array | number[]) => {
      for (let i = 0; i < arr.length; i += 3) {
        let x = arr[i], y = arr[i + 1], z = arr[i + 2];
        // Y
        const x1 = x * cY + z * sY;
        const z1 = -x * sY + z * cY;
        // X
        const y2 = y * cX - z1 * sX;
        const z2 = y * sX + z1 * cX;
        // Z
        arr[i] = x1 * cZ - y2 * sZ;
        arr[i + 1] = x1 * sZ + y2 * cZ;
        arr[i + 2] = z2;
      }
    };

    rotArr(this.positions);
    rotArr(this.lineVerts);
  }

  done(shuffleSeed = 7919): FormationData {
    // Deterministic Fisher-Yates shuffle so:
    // 1) Any adaptive drawRange downshift preserves 100% of every silhouette proportionally
    //    (prevents chopping off PP bowls, processor pins, or later skill clusters!)
    // 2) Morph transitions scatter organically across the whole 3D volume instead of sliding in blocks.
    const sRng = createRng(shuffleSeed);
    const n = this.count;
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(sRng() * (i + 1));
      if (i === j) continue;
      const i3 = i * 3;
      const j3 = j * 3;

      let tmp = this.positions[i3]; this.positions[i3] = this.positions[j3]; this.positions[j3] = tmp;
      tmp = this.positions[i3 + 1]; this.positions[i3 + 1] = this.positions[j3 + 1]; this.positions[j3 + 1] = tmp;
      tmp = this.positions[i3 + 2]; this.positions[i3 + 2] = this.positions[j3 + 2]; this.positions[j3 + 2] = tmp;

      tmp = this.colors[i3]; this.colors[i3] = this.colors[j3]; this.colors[j3] = tmp;
      tmp = this.colors[i3 + 1]; this.colors[i3 + 1] = this.colors[j3 + 1]; this.colors[j3 + 1] = tmp;
      tmp = this.colors[i3 + 2]; this.colors[i3 + 2] = this.colors[j3 + 2]; this.colors[j3 + 2] = tmp;

      tmp = this.clusters[i]; this.clusters[i] = this.clusters[j]; this.clusters[j] = tmp;
    }

    return {
      positions: this.positions,
      colors: this.colors,
      clusters: this.clusters,
      linePositions: new Float32Array(this.lineVerts),
      lineColors: new Float32Array(this.lineCols),
    };
  }
}

/* -------------------------------------------------------------------------- */
/*  0. Hero — Precision Semiconductor QFN/BGA Processor + Fan-Out PCB Traces  */
/* -------------------------------------------------------------------------- */
function buildProcessor(count: number): FormationData {
  const w = new FormationWriter(count);
  const rng = createRng(101);

  const outerHalf = 1.56;
  const dieHalf = 0.8;
  const pkgHeight = 0.24;
  const dieY = pkgHeight * 0.5 + 0.14;

  // Precision structural wireframe bounding package + raised die
  w.boxWire(0, 0, 0, outerHalf, pkgHeight * 0.5, outerHalf, mixColor(BLUE, WHITE, 0.22));
  w.boxWire(0, dieY - 0.05, 0, dieHalf, 0.06, dieHalf, mixColor(GOLD, HIGHLIGHT, 0.35));

  // 1) Outer substrate layers + subtle precision crosshatch (24%)
  const subN = Math.floor(count * 0.24);
  for (let i = 0; i < subN; i++) {
    const x = (rng() * 2 - 1) * outerHalf;
    const z = (rng() * 2 - 1) * outerHalf;
    const onRim = Math.abs(x) > outerHalf - 0.1 || Math.abs(z) > outerHalf - 0.1;
    const onChamfer = Math.abs(x) + Math.abs(z) > outerHalf * 1.88;
    const y = (rng() > 0.5 ? 1 : -1) * (pkgHeight * 0.5);
    const col = onChamfer
      ? HIGHLIGHT
      : onRim
        ? mixColor(WHITE, ICE, 0.35)
        : mixColor(DEEP_BLUE, BLUE, 0.45 + rng() * 0.38);
    w.push(x, y + (rng() - 0.5) * 0.015, z, col);
  }

  // 2) Vertical package walls (7%)
  const wallN = Math.floor(count * 0.07);
  for (let i = 0; i < wallN; i++) {
    const side = Math.floor(rng() * 4);
    const u = (rng() * 2 - 1) * outerHalf;
    const y = (rng() - 0.5) * pkgHeight;
    let x = 0, z = 0;
    if (side === 0) { x = u; z = outerHalf; }
    else if (side === 1) { x = u; z = -outerHalf; }
    else if (side === 2) { x = outerHalf; z = u; }
    else { x = -outerHalf; z = u; }
    w.push(x, y, z, mixColor(BLUE, ICE, rng() * 0.4));
  }

  // 3) Multi-block raised silicon die: dual-core ALU + L1 cache + I/O pads (26%)
  const dieN = Math.floor(count * 0.26);
  for (let i = 0; i < dieN; i++) {
    const gx = rng() * 2 - 1;
    const gz = rng() * 2 - 1;
    const x = gx * dieHalf;
    const z = gz * dieHalf;
    const isBorder = Math.abs(gx) > 0.9 || Math.abs(gz) > 0.9;
    const isCoreDivider = Math.abs(gx) < 0.07 || Math.abs(gz) < 0.07;
    const isSubGrid =
      Math.abs((gx * 5) % 1) < 0.085 || Math.abs((gz * 5) % 1) < 0.085;
    let col = mixColor(BLUE, ICE, 0.35 + rng() * 0.35);
    let y = dieY + (rng() - 0.5) * 0.014;
    if (isBorder) {
      col = HIGHLIGHT;
      y += 0.022;
    } else if (isCoreDivider) {
      col = mixColor(GOLD, HIGHLIGHT, 0.55);
      y += 0.016;
    } else if (isSubGrid) {
      col = mixColor(WHITE, ICE, 0.3);
      y += 0.008;
    }
    w.push(x, y, z, col);
  }

  // Internal crisp die quadrant wire lines
  w.seg(-dieHalf, dieY + 0.02, 0, dieHalf, dieY + 0.02, 0, HIGHLIGHT);
  w.seg(0, dieY + 0.02, -dieHalf, 0, dieY + 0.02, dieHalf, HIGHLIGHT);

  // 4) Metallic gull-wing pins + crisp fan-out PCB traces extending outward (19%)
  const pinsPerSide = 14;
  const ptsPerPin = Math.max(6, Math.floor((count * 0.19) / (pinsPerSide * 4)));
  for (let side = 0; side < 4; side++) {
    for (let p = 0; p < pinsPerSide; p++) {
      const along = -1.26 + (p / (pinsPerSide - 1)) * 2.52;
      const isGold = p % 3 === 0;
      const pinCol = isGold ? GOLD : mixColor(WHITE, ICE, 0.45);
      const fanOut = isGold ? 0.72 : 0.48;

      // Crisp metallic pin + PCB fanout trace wire
      if (side === 0) {
        w.seg(along, -0.02, outerHalf, along, -0.02, outerHalf + fanOut, pinCol, mixColor(pinCol, DEEP_BLUE, 0.65));
      } else if (side === 1) {
        w.seg(along, -0.02, -outerHalf, along, -0.02, -(outerHalf + fanOut), pinCol, mixColor(pinCol, DEEP_BLUE, 0.65));
      } else if (side === 2) {
        w.seg(outerHalf, -0.02, along, outerHalf + fanOut, -0.02, along, pinCol, mixColor(pinCol, DEEP_BLUE, 0.65));
      } else {
        w.seg(-outerHalf, -0.02, along, -(outerHalf + fanOut), -0.02, along, pinCol, mixColor(pinCol, DEEP_BLUE, 0.65));
      }

      for (let k = 0; k < ptsPerPin; k++) {
        const t = k / Math.max(1, ptsPerPin - 1);
        const ext = outerHalf + t * fanOut;
        const y = t < 0.35 ? -0.02 : -0.02 - Math.min(0.18, (t - 0.35) * 0.25);
        let x = 0, z = 0;
        if (side === 0) { x = along; z = ext; }
        else if (side === 1) { x = along; z = -ext; }
        else if (side === 2) { x = ext; z = along; }
        else { x = -ext; z = along; }
        w.push(x + (rng() - 0.5) * 0.016, y, z + (rng() - 0.5) * 0.016, pinCol);
      }
    }
  }

  // 5) Curved golden bond wires fanning from die pads to substrate ring (16%)
  const wiresPerSide = 11;
  const ptsPerWire = Math.max(8, Math.floor((count * 0.16) / (wiresPerSide * 4)));
  for (let side = 0; side < 4; side++) {
    for (let j = 0; j < wiresPerSide; j++) {
      const u = -0.7 + (j / (wiresPerSide - 1)) * 1.4;
      const uOut = u * 1.62;
      let px = 0, py = 0, pz = 0;
      for (let k = 0; k < ptsPerWire; k++) {
        const t = k / Math.max(1, ptsPerWire - 1);
        const r = dieHalf + (outerHalf - 0.11 - dieHalf) * t;
        const v = u + (uOut - u) * t;
        const arch = Math.sin(t * Math.PI) * 0.22;
        const y = dieY + (pkgHeight * 0.5 - dieY) * t + arch;
        let x = 0, z = 0;
        if (side === 0) { x = v; z = r; }
        else if (side === 1) { x = v; z = -r; }
        else if (side === 2) { x = r; z = v; }
        else { x = -r; z = v; }
        if (k > 0) w.seg(px, py, pz, x, y, z, mixColor(GOLD, HIGHLIGHT, 0.5));
        px = x; py = y; pz = z;
        w.push(x + (rng() - 0.5) * 0.006, y, z + (rng() - 0.5) * 0.006, mixColor(GOLD, HIGHLIGHT, Math.sin(t * Math.PI) * 0.65));
      }
    }
  }

  // 6) Pin-1 golden corner orientation ring (3%)
  const markerN = Math.floor(count * 0.03);
  for (let i = 0; i < markerN; i++) {
    const a = rng() * Math.PI * 2;
    const r = Math.sqrt(rng()) * 0.15;
    w.push(-outerHalf + 0.28 + Math.cos(a) * r, pkgHeight * 0.5 + 0.05, -outerHalf + 0.28 + Math.sin(a) * r, HIGHLIGHT);
  }

  // 7) Subtle surrounding floating die reticle corners
  const rr = 2.18;
  for (let i = 0; i < 4; i++) {
    const sx = i === 0 || i === 3 ? 1 : -1;
    const sz = i < 2 ? 1 : -1;
    w.seg(sx * rr, 0, sz * (rr - 0.35), sx * rr, 0, sz * rr, ICE);
    w.seg(sx * (rr - 0.35), 0, sz * rr, sx * rr, 0, sz * rr, ICE);
  }

  w.fillRemaining(rng, 2.45);
  w.rotateAll(0.6, -0.52);
  return w.done();
}

/* -------------------------------------------------------------------------- */
/*  1. About — Sculpted 3D Profile Head + Synaptic Neural Wireframe           */
/* -------------------------------------------------------------------------- */
function buildNeuralHead(count: number): FormationData {
  const w = new FormationWriter(count);
  const rng = createRng(202);

  const profileRadius = (y: number) => {
    if (y > 0.45) {
      const t = (y - 0.45) / 1.02;
      const r = Math.sqrt(Math.max(0.02, 1.0 - t * t));
      return { front: 0.94 * r, back: -1.14 * r, width: 0.9 * r };
    }
    if (y > -0.15) {
      const noseBump = Math.exp(-Math.pow((y - 0.04) / 0.16, 2)) * 0.34;
      const t = (y + 0.15) / 0.6;
      return { front: 0.88 + noseBump, back: -1.14 + (1 - t) * 0.26, width: 0.82 - (1 - t) * 0.1 };
    }
    if (y > -0.78) {
      const t = (y + 0.78) / 0.63;
      const lip = Math.exp(-Math.pow((y + 0.34) / 0.09, 2)) * 0.13;
      const chin = Math.exp(-Math.pow((y + 0.65) / 0.14, 2)) * 0.15;
      return { front: 0.52 + t * 0.36 + lip + chin, back: -0.68 - t * 0.2, width: 0.52 + t * 0.2 };
    }
    const t = Math.max(0, (y + 1.5) / 0.72);
    return { front: 0.32 + (1 - t) * 0.08, back: -0.58 - (1 - t) * 0.16, width: 0.46 + (1 - t) * 0.06 };
  };

  // Sculpted outer meridian rings for crisp anatomical wireframe contour
  const ringHeights = [-1.1, -0.55, -0.05, 0.42, 0.88, 1.24];
  for (const ry of ringHeights) {
    const p = profileRadius(ry);
    const cx = (p.front + p.back) * 0.5;
    const rx = (p.front - p.back) * 0.5;
    const rz = p.width;
    const segs = 28;
    for (let s = 0; s < segs; s++) {
      const a0 = (s / segs) * Math.PI * 2;
      const a1 = ((s + 1) / segs) * Math.PI * 2;
      w.seg(
        cx + Math.cos(a0) * rx, ry, Math.sin(a0) * rz,
        cx + Math.cos(a1) * rx, ry, Math.sin(a1) * rz,
        ry > 0.2 ? mixColor(BLUE, ICE, 0.4) : DEEP_BLUE
      );
    }
  }

  // 1) Outer shell particles (52%)
  const shellN = Math.floor(count * 0.52);
  for (let i = 0; i < shellN; i++) {
    const y = -1.48 + rng() * 2.94;
    const p = profileRadius(y);
    const theta = rng() * Math.PI * 2;
    const cx = (p.front + p.back) * 0.5;
    const rx = (p.front - p.back) * 0.5;
    const x = cx + Math.cos(theta) * rx;
    const z = Math.sin(theta) * p.width;
    const faceBright = Math.max(0, Math.cos(theta));
    const brainZone = y > 0.08 ? 1 : 0;
    const col =
      brainZone && rng() > 0.72
        ? mixColor(GOLD, HIGHLIGHT, rng() * 0.55)
        : mixColor(DEEP_BLUE, WHITE, faceBright * 0.65 + rng() * 0.18);
    w.push(x + (rng() - 0.5) * 0.022, y, z + (rng() - 0.5) * 0.022, col);
  }

  // 2) Internal glowing neural nodes (17%)
  const nodeCount = 40;
  const nodes: [number, number, number][] = [];
  for (let i = 0; i < nodeCount; i++) {
    const y = -0.05 + rng() * 1.24;
    const p = profileRadius(y);
    nodes.push([
      (p.front + p.back) * 0.5 + (rng() - 0.5) * (p.front - p.back) * 0.68,
      y,
      (rng() - 0.5) * p.width * 1.22,
    ]);
  }
  const perNode = Math.max(4, Math.floor((count * 0.17) / nodeCount));
  for (const [nx, ny, nz] of nodes) {
    const col = rng() > 0.38 ? HIGHLIGHT : ICE;
    for (let k = 0; k < perNode; k++) {
      const r = Math.pow(rng(), 1.8) * 0.1;
      const a = rng() * Math.PI * 2;
      const phi = Math.acos(2 * rng() - 1);
      w.push(nx + r * Math.sin(phi) * Math.cos(a), ny + r * Math.sin(phi) * Math.sin(a), nz + r * Math.cos(phi), col);
    }
  }

  // 3) Synaptic axon connections (both particles AND crisp LineSegments!) (25%)
  const edges: [number, number][] = [];
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const d = Math.hypot(
        nodes[i][0] - nodes[j][0],
        nodes[i][1] - nodes[j][1],
        nodes[i][2] - nodes[j][2]
      );
      if (d < 0.72) edges.push([i, j]);
    }
  }
  const ptsPerEdge = Math.max(4, Math.floor((count * 0.25) / Math.max(1, edges.length)));
  for (const [a, b] of edges) {
    const col = rng() > 0.4 ? GOLD : mixColor(ICE, WHITE, 0.35);
    w.line(nodes[a][0], nodes[a][1], nodes[a][2], nodes[b][0], nodes[b][1], nodes[b][2], ptsPerEdge, col, rng, 0.012, -1, true);
  }

  w.fillRemaining(rng, 2.05);
  return w.done();
}

/* -------------------------------------------------------------------------- */
/*  2A. Project — Five-Stage RISC-V Processor (Exploded 5-Plane Pipeline)     */
/* -------------------------------------------------------------------------- */
function buildRiscV(count: number): FormationData {
  const w = new FormationWriter(count);
  const rng = createRng(303);

  const stages = 5;
  const stageColors: [number, number, number][] = [
    mixColor(BLUE, ICE, 0.45),
    BLUE,
    GOLD,
    mixColor(ICE, GOLD, 0.42),
    HIGHLIGHT,
  ];
  const planeN = Math.floor((count * 0.74) / stages);
  const xSpan = 0.76;
  const ySpan = 1.12;

  for (let s = 0; s < stages; s++) {
    const z = (s - 2) * 0.72;
    const yOff = (s - 2) * 0.14;
    const cMain = stageColors[s];

    // Crisp wafer frame around each stage
    w.boxWire(0, yOff, z, xSpan, ySpan, 0.02, s === 2 ? HIGHLIGHT : cMain);

    for (let i = 0; i < planeN; i++) {
      const u = (rng() * 2 - 1) * xSpan;
      const v = (rng() * 2 - 1) * ySpan;
      const isEdge = Math.abs(u) > xSpan - 0.055 || Math.abs(v) > ySpan - 0.055;
      const isBlock =
        Math.abs(u) < 0.48 && Math.abs(v) < 0.76 &&
        (Math.abs((v * 3.5) % 1) < 0.11 || Math.abs((u * 3) % 1) < 0.11);
      w.push(u, v + yOff, z + (rng() - 0.5) * 0.022, isEdge ? WHITE : isBlock ? GOLD : cMain);
    }
  }

  // Pipeline bus traces + forwarding bypass wires connecting stages (20%)
  const busLines = 16;
  const ptsPerBus = Math.max(8, Math.floor((count * 0.2) / busLines));
  for (let b = 0; b < busLines; b++) {
    const bx = (rng() * 2 - 1) * (xSpan * 0.85);
    const by = (rng() * 2 - 1) * (ySpan * 0.85);
    const col = b % 3 === 0 ? HIGHLIGHT : mixColor(ICE, WHITE, 0.35);
    w.line(bx, by - 0.28, -1.44, bx, by + 0.28, 1.44, ptsPerBus, col, rng, 0.008, -1, true);
  }

  w.fillRemaining(rng, 2.25);
  w.rotateAll(0.28, -0.62);
  return w.done();
}

/* -------------------------------------------------------------------------- */
/*  2B. Project — Multichannel PWM ASIC (Semiconductor Die Floorplan)         */
/* -------------------------------------------------------------------------- */
function buildPwmAsic(count: number): FormationData {
  const w = new FormationWriter(count);
  const rng = createRng(404);

  const half = 1.56;
  w.boxWire(0, 0.08, 0, half, 0.12, half, ICE);

  // I/O Pad ring (24%)
  const pads = 48;
  const padPts = Math.max(6, Math.floor((count * 0.24) / pads));
  for (let side = 0; side < 4; side++) {
    for (let p = 0; p < pads / 4; p++) {
      const along = -1.35 + (p / (pads / 4 - 1)) * 2.7;
      for (let k = 0; k < padPts; k++) {
        const jx = (rng() - 0.5) * 0.08;
        const jz = (rng() - 0.5) * 0.08;
        let x = 0, z = 0;
        if (side === 0) { x = along + jx; z = half + jz; }
        else if (side === 1) { x = along + jx; z = -half + jz; }
        else if (side === 2) { x = half + jx; z = along + jz; }
        else { x = -half + jx; z = along + jz; }
        w.push(x, (rng() - 0.5) * 0.04, z, p % 3 === 0 ? GOLD : WHITE);
      }
    }
  }

  // 8 multichannel PWM macro blocks with wireframe outlines (44%)
  const macroPts = Math.floor((count * 0.44) / 8);
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 4; col++) {
      const cx = -0.92 + col * 0.61;
      const cz = -0.52 + row * 1.04;
      const cBase = (row + col) % 2 === 0 ? BLUE : mixColor(ICE, GOLD, 0.4);
      w.boxWire(cx, 0.08, cz, 0.24, 0.07, 0.41, HIGHLIGHT);
      for (let i = 0; i < macroPts; i++) {
        const u = (rng() - 0.5) * 0.48;
        const v = (rng() - 0.5) * 0.82;
        const border = Math.abs(u) > 0.21 || Math.abs(v) > 0.38;
        w.push(cx + u, border ? 0.15 : 0.06 + rng() * 0.08, cz + v, border ? HIGHLIGHT : cBase);
      }
    }
  }

  // Elevated metal power grid & clock spine (22%)
  const railCount = 12;
  const ptsPerRail = Math.max(8, Math.floor((count * 0.22) / railCount));
  for (let r = 0; r < railCount; r++) {
    const pos = -1.25 + (r / (railCount - 1)) * 2.5;
    if (r % 2 === 0) {
      w.line(pos, 0.24, -1.35, pos, 0.24, 1.35, ptsPerRail, mixColor(GOLD, WHITE, 0.25), rng, 0.008, -1, true);
    } else {
      w.line(-1.35, 0.28, pos, 1.35, 0.28, pos, ptsPerRail, mixColor(ICE, WHITE, 0.35), rng, 0.008, -1, true);
    }
  }

  w.fillRemaining(rng, 2.05);
  w.rotateAll(0.84, 0.42);
  return w.done();
}

/* -------------------------------------------------------------------------- */
/*  2C. Project — 4-Bit Hardwired CPU (Modular Logic Board & Shared Bus)      */
/* -------------------------------------------------------------------------- */
function buildCpu4Bit(count: number): FormationData {
  const w = new FormationWriter(count);
  const rng = createRng(505);

  const blocks = [
    { x: -1.05, y: 0.6, bw: 0.62, bh: 0.46, col: ICE },
    { x: 0.0, y: 0.6, bw: 0.62, bh: 0.46, col: WHITE },
    { x: 1.05, y: 0.6, bw: 0.62, bh: 0.46, col: GOLD },
    { x: -1.05, y: -0.6, bw: 0.62, bh: 0.46, col: GOLD },
    { x: 0.0, y: -0.6, bw: 0.62, bh: 0.46, col: BLUE },
    { x: 1.05, y: -0.6, bw: 0.62, bh: 0.46, col: HIGHLIGHT },
  ];

  // Central 4-bit horizontal data bus (20%)
  for (let lane = 0; lane < 4; lane++) {
    const by = (lane - 1.5) * 0.075;
    w.line(-1.58, by, 0.06, 1.58, by, 0.06, Math.floor((count * 0.2) / 4), lane % 2 === 0 ? HIGHLIGHT : WHITE, rng, 0.008, -1, true);
  }

  const perBlock = Math.floor((count * 0.58) / blocks.length);
  for (const b of blocks) {
    w.boxWire(b.x, b.y, 0.02, b.bw * 0.5, b.bh * 0.5, 0.1, b.col);
    for (let i = 0; i < perBlock; i++) {
      const lx = (rng() * 2 - 1) * b.bw * 0.5;
      const ly = (rng() * 2 - 1) * b.bh * 0.5;
      const onFrame = Math.abs(lx) > b.bw * 0.42 || Math.abs(ly) > b.bh * 0.4;
      w.push(b.x + lx, b.y + ly, onFrame ? 0.14 : (rng() - 0.5) * 0.12, onFrame ? WHITE : b.col);
    }
    const dir = b.y > 0 ? -1 : 1;
    for (let lane = 0; lane < 4; lane++) {
      const tx = b.x + (lane - 1.5) * 0.08;
      w.line(tx, b.y + dir * (b.bh * 0.5), 0.06, tx, 0, 0.06, Math.max(5, Math.floor((count * 0.1) / (blocks.length * 4))), mixColor(b.col, WHITE, 0.35), rng, 0.006, -1, true);
    }
  }

  w.boxWire(0, 0, -0.06, 1.68, 1.04, 0.02, DEEP_BLUE);
  w.fillRemaining(rng, 2.05);
  return w.done();
}

/* -------------------------------------------------------------------------- */
/*  2D. Project — AIRVANA (Sensor Node + Rising Atmospheric Heatmap Waves)    */
/* -------------------------------------------------------------------------- */
function buildAirvana(count: number): FormationData {
  const w = new FormationWriter(count);
  const rng = createRng(606);

  // Lower sensor ring (34%)
  const ringN = Math.floor(count * 0.34);
  for (let i = 0; i < ringN; i++) {
    const a = rng() * Math.PI * 2;
    const oct = 1.0 / Math.cos(((a % (Math.PI / 4)) - Math.PI / 8) * 0.88);
    const r = (0.78 + rng() * 0.24) * oct;
    const y = -0.95 + (rng() - 0.5) * 0.36;
    w.push(Math.cos(a) * r, y, Math.sin(a) * r, y > -0.82 ? WHITE : BLUE);
  }

  // Concentric radar / telemetry rings hovering vertically
  [0.95, 1.25, 1.52].forEach((rad, li) => {
    const ry = -0.1 + li * 0.5;
    const segs = 32;
    for (let s = 0; s < segs; s++) {
      const a0 = (s / segs) * Math.PI * 2;
      const a1 = ((s + 1) / segs) * Math.PI * 2;
      w.seg(Math.cos(a0) * rad, ry, Math.sin(a0) * rad, Math.cos(a1) * rad, ry, Math.sin(a1) * rad, li === 0 ? GOLD : ICE);
    }
  });

  // ESP32 core module (14%)
  const coreN = Math.floor(count * 0.14);
  w.boxWire(0, -0.92, 0, 0.38, 0.06, 0.52, HIGHLIGHT);
  for (let i = 0; i < coreN; i++) {
    w.push((rng() * 2 - 1) * 0.38, -0.92 + (rng() - 0.5) * 0.06, (rng() * 2 - 1) * 0.52, rng() > 0.45 ? GOLD : WHITE);
  }

  // Rising spatial air-quality waves (46%)
  const waveN = Math.floor(count * 0.46);
  for (let i = 0; i < waveN; i++) {
    const r = Math.sqrt(rng()) * 1.5;
    const a = rng() * Math.PI * 2;
    const layer = Math.floor(rng() * 3);
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    const ripple = Math.sin(r * 4.2 - layer * 1.4) * 0.18 + Math.cos(x * 2.1 + z * 1.8) * 0.12;
    const heat = Math.max(0, 1 - r / 1.5);
    w.push(x, -0.1 + layer * 0.52 + ripple, z, mixColor(BLUE, GOLD, heat * 0.94));
  }

  w.fillRemaining(rng, 2.1);
  return w.done();
}

/* -------------------------------------------------------------------------- */
/*  2E. Project — Digital MOSFET Tester (TO-220 Package + Switching Arc)      */
/* -------------------------------------------------------------------------- */
function buildMosfet(count: number): FormationData {
  const w = new FormationWriter(count);
  const rng = createRng(707);

  w.boxWire(0, 0.24, 0, 0.66, 0.49, 0.22, GOLD);

  // Metal mounting tab with circular hole (20%)
  const tabN = Math.floor(count * 0.2);
  let placed = 0;
  while (placed < tabN) {
    const x = (rng() * 2 - 1) * 0.62;
    const y = 0.72 + rng() * 0.68;
    const holeDist = Math.hypot(x, y - 1.08);
    if (holeDist < 0.2) continue;
    w.push(x, y, (rng() - 0.5) * 0.08, holeDist < 0.28 ? HIGHLIGHT : mixColor(WHITE, ICE, 0.35));
    placed++;
  }

  // Molded epoxy body (32%)
  const bodyN = Math.floor(count * 0.32);
  for (let i = 0; i < bodyN; i++) {
    const x = (rng() * 2 - 1) * 0.66;
    const y = -0.25 + rng() * 0.98;
    const z = (rng() * 2 - 1) * 0.22;
    const edge = Math.abs(x) > 0.58 || y < -0.18 || y > 0.66;
    w.push(x, y, z, edge ? GOLD : mixColor(DEEP_BLUE, BLUE, 0.68));
  }

  // 3 G-D-S leads extending down (24%)
  const leadX = [-0.36, 0.0, 0.36];
  const ptsPerLead = Math.floor((count * 0.24) / 3);
  for (let l = 0; l < 3; l++) {
    const lx = leadX[l];
    const col = l === 1 ? HIGHLIGHT : WHITE;
    w.seg(lx, -0.25, 0, lx, -1.42, 0, col);
    for (let i = 0; i < ptsPerLead; i++) {
      w.push(lx + (rng() - 0.5) * 0.08, -0.25 - rng() * 1.15, (rng() - 0.5) * 0.045, col);
    }
  }

  // Crisp flanking switching square-wave lines + particles (18%)
  const waveN = Math.floor(count * 0.18);
  for (const side of [-1, 1]) {
    let px = 0, py = 0;
    const segs = 36;
    for (let s = 0; s <= segs; s++) {
      const t = s / segs;
      const x = side * (0.95 + t * 0.88);
      const y = (side === 1 ? 0.16 : -0.16) + Math.tanh(Math.sin(t * Math.PI * 4) * 5) * 0.34;
      if (s > 0) w.seg(px, py, 0, x, y, 0, side === 1 ? GOLD : ICE);
      px = x; py = y;
    }
  }
  for (let i = 0; i < waveN; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const t = rng();
    const x = side * (0.95 + t * 0.88);
    const y = (side === 1 ? 0.16 : -0.16) + Math.tanh(Math.sin(t * Math.PI * 4) * 5) * 0.34;
    w.push(x, y + (rng() - 0.5) * 0.02, (rng() - 0.5) * 0.08, side === 1 ? GOLD : ICE);
  }

  w.fillRemaining(rng, 2.05);
  return w.done();
}

/* -------------------------------------------------------------------------- */
/*  3. Skills — 4 Interconnected Geodesic Clusters + Bus Wires                */
/* -------------------------------------------------------------------------- */
function buildSkillsNetwork(count: number): FormationData {
  const w = new FormationWriter(count);
  const rng = createRng(808);

  const centers: { pos: [number, number, number]; col: [number, number, number]; cluster: number }[] = [
    { pos: [-1.06, 0.9, 0.18], col: GOLD, cluster: 0 },
    { pos: [1.06, 0.66, -0.22], col: BLUE, cluster: 1 },
    { pos: [-0.96, -0.84, -0.18], col: WHITE, cluster: 2 },
    { pos: [1.04, -0.8, 0.22], col: ICE, cluster: 3 },
  ];

  const perCluster = Math.floor((count * 0.72) / 4);
  for (const c of centers) {
    const [cx, cy, cz] = c.pos;
    // Crisp orbital wire ring around each cluster
    const segs = 28;
    const tilt = c.cluster * 0.8 + 0.35;
    for (let s = 0; s < segs; s++) {
      const a0 = (s / segs) * Math.PI * 2;
      const a1 = ((s + 1) / segs) * Math.PI * 2;
      const r = 0.54;
      w.seg(
        cx + Math.cos(a0) * r, cy + Math.sin(a0) * r * Math.cos(tilt), cz + Math.sin(a0) * r * Math.sin(tilt),
        cx + Math.cos(a1) * r, cy + Math.sin(a1) * r * Math.cos(tilt), cz + Math.sin(a1) * r * Math.sin(tilt),
        mixColor(c.col, WHITE, 0.22)
      );
    }

    for (let i = 0; i < perCluster; i++) {
      const mode = rng();
      if (mode < 0.42) {
        const a = rng() * Math.PI * 2;
        const r = 0.54 + (rng() - 0.5) * 0.035;
        w.push(cx + Math.cos(a) * r, cy + Math.sin(a) * r * Math.cos(tilt), cz + Math.sin(a) * r * Math.sin(tilt), mixColor(c.col, WHITE, 0.25), c.cluster);
      } else if (mode < 0.76) {
        const theta = rng() * Math.PI * 2;
        const phi = Math.acos(2 * rng() - 1);
        const r = 0.26 * (0.68 + rng() * 0.34);
        w.push(cx + r * Math.sin(phi) * Math.cos(theta), cy + r * Math.sin(phi) * Math.sin(theta), cz + r * Math.cos(phi), c.col, c.cluster);
      } else {
        const a = rng() * Math.PI * 2;
        const r = 0.39;
        w.push(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.44, cz + Math.sin(a) * r * 0.88, mixColor(c.col, HIGHLIGHT, 0.35), c.cluster);
      }
    }
  }

  // Arched bus traces connecting all pairs (both particles and crisp LineSegments!)
  const pairs: [number, number][] = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
  const ptsPerArc = Math.floor((count * 0.24) / pairs.length);
  for (const [ai, bi] of pairs) {
    const a = centers[ai].pos;
    const b = centers[bi].pos;
    const mx = (a[0] + b[0]) * 0.5;
    const my = (a[1] + b[1]) * 0.5;
    const mz = (a[2] + b[2]) * 0.5 + (ai % 2 === 0 ? 0.38 : -0.38);
    let px = a[0], py = a[1], pz = a[2];
    const segs = 14;
    for (let s = 1; s <= segs; s++) {
      const t = s / segs, inv = 1 - t;
      const x = inv * inv * a[0] + 2 * inv * t * mx + t * t * b[0];
      const y = inv * inv * a[1] + 2 * inv * t * my + t * t * b[1];
      const z = inv * inv * a[2] + 2 * inv * t * mz + t * t * b[2];
      w.seg(px, py, pz, x, y, z, mixColor(centers[ai].col, centers[bi].col, t));
      px = x; py = y; pz = z;
    }
    for (let i = 0; i < ptsPerArc; i++) {
      const t = i / Math.max(1, ptsPerArc - 1), inv = 1 - t;
      const x = inv * inv * a[0] + 2 * inv * t * mx + t * t * b[0];
      const y = inv * inv * a[1] + 2 * inv * t * my + t * t * b[1];
      const z = inv * inv * a[2] + 2 * inv * t * mz + t * t * b[2];
      w.push(x + (rng() - 0.5) * 0.015, y + (rng() - 0.5) * 0.015, z + (rng() - 0.5) * 0.015, mixColor(centers[ai].col, centers[bi].col, t), t < 0.5 ? ai : bi);
    }
  }

  w.fillRemaining(rng, 2.35);
  return w.done();
}

/* -------------------------------------------------------------------------- */
/*  4. Experience — Ascending Double Helix + Stepped Rings                    */
/* -------------------------------------------------------------------------- */
function buildAscending(count: number): FormationData {
  const w = new FormationWriter(count);
  const rng = createRng(909);

  // Double-helix base-pair structural rungs
  for (let i = 0; i < 20; i++) {
    const t = i / 19;
    const y = -1.7 + t * 3.4;
    const a = t * Math.PI * 3.6;
    const r = 0.55 + (1 - t) * 0.72;
    w.seg(Math.cos(a) * r, y, Math.sin(a) * r, Math.cos(a + Math.PI) * r, y, Math.sin(a + Math.PI) * r, mixColor(BLUE, GOLD, t));
  }

  const ribbonN = Math.floor(count * 0.56);
  for (let i = 0; i < ribbonN; i++) {
    const strand = i % 2;
    const t = rng();
    const y = -1.75 + t * 3.5;
    const angle = t * Math.PI * 3.6 + strand * Math.PI;
    const radius = 0.55 + (1 - t) * 0.72 + (rng() - 0.5) * 0.14;
    w.push(Math.cos(angle) * radius, y, Math.sin(angle) * radius, strand === 0 ? mixColor(ICE, WHITE, t * 0.6) : mixColor(DEEP_BLUE, GOLD, t));
  }

  const rings = 5;
  const ptsPerRing = Math.floor((count * 0.34) / rings);
  for (let r = 0; r < rings; r++) {
    const t = r / (rings - 1);
    const y = -1.35 + t * 2.7;
    const rad = 1.25 - t * 0.58;
    const col = r === rings - 1 ? HIGHLIGHT : mixColor(ICE, GOLD, t);
    const segs = 30;
    for (let s = 0; s < segs; s++) {
      const a0 = (s / segs) * Math.PI * 2;
      const a1 = ((s + 1) / segs) * Math.PI * 2;
      w.seg(Math.cos(a0) * rad, y, Math.sin(a0) * rad, Math.cos(a1) * rad, y, Math.sin(a1) * rad, col);
    }
    for (let i = 0; i < ptsPerRing; i++) {
      const a = rng() * Math.PI * 2;
      w.push(Math.cos(a) * rad, y + (rng() - 0.5) * 0.022, Math.sin(a) * rad, col);
    }
  }

  w.fillRemaining(rng, 2.25);
  return w.done();
}

/* -------------------------------------------------------------------------- */
/*  5. Connect — Area-Uniform Extruded 3D "PP" Monogram (Symmetric & Crisp)   */
/* -------------------------------------------------------------------------- */
function isInsideP(x: number, y: number, ox: number): boolean {
  // Local P coordinates in [-0.54, +0.54] x [-0.94, +0.94]
  const lx = x - ox;
  // Vertical stem
  if (lx >= -0.54 && lx <= -0.24 && y >= -0.94 && y <= 0.94) return true;
  // Top horizontal bar connecting into bowl
  if (lx >= -0.54 && lx <= 0.04 && y >= 0.64 && y <= 0.94) return true;
  // Middle horizontal bar connecting into bowl
  if (lx >= -0.54 && lx <= 0.04 && y >= -0.02 && y <= 0.28) return true;
  // Right curved bowl (smooth semicircular ring)
  if (lx >= 0.04) {
    const dy = y - 0.46;
    const dx = lx - 0.04;
    const r = Math.hypot(dx, dy);
    if (r >= 0.18 && r <= 0.48) return true;
  }
  return false;
}

function buildMonogram(count: number): FormationData {
  const w = new FormationWriter(count);
  const rng = createRng(1010);

  // Two perfectly symmetric, cleanly separated "P" glyphs centered at x = 0
  const leftOx = -0.76;   // spans [-1.30, -0.24]
  const rightOx = 0.76;   // spans [+0.22, +1.28] -> crisp 0.46 gap between P & P!
  const depth = 0.22;

  // Clean outer silhouette wireframes (NO cluttered interior overlapping box seams)
  const addPOutline = (ox: number, col: [number, number, number]) => {
    for (const z of [-depth * 0.5, depth * 0.5]) {
      // Outer boundary contour
      w.seg(ox - 0.54, -0.94, z, ox - 0.24, -0.94, z, col);
      w.seg(ox - 0.54, -0.94, z, ox - 0.54, 0.94, z, col);
      w.seg(ox - 0.54, 0.94, z, ox + 0.04, 0.94, z, col);
      w.seg(ox - 0.24, -0.94, z, ox - 0.24, -0.02, z, col);
      w.seg(ox - 0.24, -0.02, z, ox + 0.04, -0.02, z, col);
      // Inner counter window
      w.seg(ox - 0.24, 0.28, z, ox - 0.24, 0.64, z, col);
      w.seg(ox - 0.24, 0.64, z, ox + 0.04, 0.64, z, col);
      w.seg(ox - 0.24, 0.28, z, ox + 0.04, 0.28, z, col);
      // Outer & inner bowl arcs
      const arcSegs = 22;
      for (let s = 0; s < arcSegs; s++) {
        const a0 = -Math.PI * 0.5 + (s / arcSegs) * Math.PI;
        const a1 = -Math.PI * 0.5 + ((s + 1) / arcSegs) * Math.PI;
        w.seg(
          ox + 0.04 + Math.cos(a0) * 0.48, 0.46 + Math.sin(a0) * 0.48, z,
          ox + 0.04 + Math.cos(a1) * 0.48, 0.46 + Math.sin(a1) * 0.48, z,
          col
        );
        w.seg(
          ox + 0.04 + Math.cos(a0) * 0.18, 0.46 + Math.sin(a0) * 0.18, z,
          ox + 0.04 + Math.cos(a1) * 0.18, 0.46 + Math.sin(a1) * 0.18, z,
          col
        );
      }
    }
  };

  addPOutline(leftOx, mixColor(WHITE, ICE, 0.35));
  addPOutline(rightOx, HIGHLIGHT);

  // Uniform rejection sampling inside each P glyph -> ZERO corner hotspots or uneven bars!
  const targetPerP = Math.floor(count * 0.44);
  const sampleP = (ox: number, cFront: [number, number, number], cBack: [number, number, number]) => {
    let placed = 0;
    let guard = 0;
    while (placed < targetPerP && guard < targetPerP * 14) {
      guard++;
      const x = ox - 0.54 + rng() * 1.08;
      const y = -0.94 + rng() * 1.88;
      if (!isInsideP(x, y, ox)) continue;
      const onEdge =
        !isInsideP(x + 0.032, y, ox) ||
        !isInsideP(x - 0.032, y, ox) ||
        !isInsideP(x, y + 0.032, ox) ||
        !isInsideP(x, y - 0.032, ox);
      const sideWall = onEdge && rng() < 0.65;
      const z = sideWall ? (rng() - 0.5) * depth : (rng() > 0.5 ? 1 : -1) * depth * 0.5;
      const col = z >= 0 ? (onEdge ? HIGHLIGHT : cFront) : cBack;
      w.push(x, y, z, col);
      placed++;
    }
  };

  sampleP(leftOx, WHITE, mixColor(BLUE, ICE, 0.45));
  sampleP(rightOx, GOLD, mixColor(GOLD, HIGHLIGHT, 0.3));

  // Crisp precision orbital halo framing both letters cleanly
  const segs = 56;
  for (let s = 0; s < segs; s++) {
    const a0 = (s / segs) * Math.PI * 2;
    const a1 = ((s + 1) / segs) * Math.PI * 2;
    w.seg(
      Math.cos(a0) * 1.92, Math.sin(a0) * 1.52, -0.06,
      Math.cos(a1) * 1.92, Math.sin(a1) * 1.52, -0.06,
      s % 4 === 0 ? GOLD : BLUE
    );
  }
  const haloN = Math.floor(count * 0.08);
  for (let i = 0; i < haloN; i++) {
    const a = rng() * Math.PI * 2;
    w.push(Math.cos(a) * 1.92, Math.sin(a) * 1.52, -0.06 + (rng() - 0.5) * 0.08, i % 5 === 0 ? HIGHLIGHT : ICE);
  }

  // Fill any tiny remaining budget cleanly onto the orbital halo ring (no fuzzy fog hiding PP!)
  while (w.index < w.count) {
    const a = rng() * Math.PI * 2;
    const rShift = (rng() - 0.5) * 0.12;
    w.push(
      Math.cos(a) * (1.92 + rShift),
      Math.sin(a) * (1.52 + rShift),
      -0.06 + (rng() - 0.5) * 0.08,
      rng() > 0.7 ? GOLD : BLUE
    );
  }

  w.rotateAll(0.05, -0.1);
  return w.done(1010);
}

export function generateFormation(id: FormationId, count: number): FormationData {
  switch (id) {
    case 'processor': return buildProcessor(count);
    case 'neural': return buildNeuralHead(count);
    case 'riscv': return buildRiscV(count);
    case 'pwm-asic': return buildPwmAsic(count);
    case 'cpu-4bit': return buildCpu4Bit(count);
    case 'airvana': return buildAirvana(count);
    case 'mosfet': return buildMosfet(count);
    case 'skills': return buildSkillsNetwork(count);
    case 'experience': return buildAscending(count);
    case 'monogram': return buildMonogram(count);
  }
}
