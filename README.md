# Pankaj Pandit — Portfolio (v2.0)

Interactive **3D Particle Morphing Portfolio** focused on Digital Design, VLSI, Computer Architecture, and Embedded Systems.

## Highlights

- **Single persistent WebGL canvas** powered by Three.js + custom GLSL vertex/fragment shaders.
- **Deterministic, scroll-reversible 3D morphing** across 6 signature formations:
  1. Semiconductor QFN/BGA Processor (Home)
  2. Neural Profile Constellation (About)
  3. Interactive Project Hardware Models — RISC-V 5-Stage Pipeline, PWM ASIC Die, 4-Bit CPU, AIRVANA, Digital MOSFET Tester (Projects)
  4. Interconnected 4-Cluster Network with hover illumination & traveling signals (Skills)
  5. Ascending Double-Helix Architecture (Experience)
  6. Extruded 3D `PP` Monogram (Connect)
- **Synchronized wireframe/trace overlays** (`THREE.LineSegments`) + subtle outer precision reticle ring.
- **Adaptive performance budgets** (auto-detected per device + Fisher–Yates shuffled particles so any downshift keeps 100% of every silhouette intact, paused on hidden tab, WebGL fallback, reduced-motion support).
- **Project Archive & Detail Routes** (`/projects` and `/project/:slug`).

## Tech Stack

- React 18 · TypeScript · Vite
- Three.js · Custom GLSL Shaders
- GSAP + ScrollTrigger · Lenis
- React Router · Lucide React

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Preserved Previous Version (v1.0)

The previous 3D PCB portfolio version is preserved intact on:

- Branch: [`v1-legacy`](https://github.com/parcosm04/Pankaj_portfolio/tree/v1-legacy)
- Tag: [`v1.0-legacy`](https://github.com/parcosm04/Pankaj_portfolio/tree/v1.0-legacy)

Vercel deploys automatically from `main`, keeping the same production URL.
