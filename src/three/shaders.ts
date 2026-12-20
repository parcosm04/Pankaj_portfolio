export const PARTICLE_VERTEX_SHADER = /* glsl */ `
  attribute vec3 aPosA;
  attribute vec3 aPosB;
  attribute vec3 aColA;
  attribute vec3 aColB;
  attribute vec3 aSeed;     // x: stagger phase [0,1], y: arc angle/spread, z: size scale [0.55,1.6]
  attribute float aCluster; // cluster index 0..3 for Skills highlight (else -1)

  uniform float uMorph;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uSizeBase;
  uniform float uConverge;        // opening convergence 0 -> 1
  uniform float uDisperse;        // extra swirl when switching project formations
  uniform float uReducedMotion;   // 0.0 normal, 1.0 reduced
  uniform float uHighlightCluster;// -1 none, 0..3 active skill group
  uniform float uSignalActive;    // 0..1 traveling pulse intensity
  uniform vec2 uPointer;          // normalized -1..1 subtle cursor depth

  varying vec3 vColor;
  varying float vAlpha;
  varying float vSpark;

  mat2 rot2(float a) {
    float c = cos(a);
    float s = sin(a);
    return mat2(c, -s, s, c);
  }

  void main() {
    float motion = 1.0 - uReducedMotion * 0.82;

    // Staggered per-particle morph timing for organic liquid dissolve & lock
    float delay = aSeed.x * 0.24;
    float localT = clamp((uMorph - delay) / (1.0 - 0.24), 0.0, 1.0);
    float easeT = localT * localT * localT * (localT * (localT * 6.0 - 15.0) + 10.0);

    vec3 pos = mix(aPosA, aPosB, easeT);

    // Helical curved dispersion peaking cleanly at mid-morph (bell = 0 at exact endpoints)
    float bell = sin(localT * 3.14159265);
    float swirl = (bell * 1.28 + uDisperse * 0.55) * motion;

    float angle = aSeed.y * 6.2831853 + bell * (1.5 + aSeed.x * 1.85);
    float radius = (0.28 + aSeed.x * 1.48) * swirl;
    pos.xz = rot2(bell * (aSeed.y - 0.5) * 1.65 * motion) * pos.xz;
    pos += vec3(
      cos(angle) * radius,
      sin(angle * 0.72 + aSeed.x * 6.283) * radius * 0.62,
      sin(angle) * radius
    );

    // Dramatic opening cloud convergence (fast, non-blocking)
    float invConv = (1.0 - uConverge);
    if (invConv > 0.001) {
      float spread = invConv * invConv * 3.8 * motion;
      float ca = aSeed.y * 6.2831853 + invConv * 2.2;
      pos += vec3(
        cos(ca) * (0.55 + aSeed.x * 2.0) * spread,
        sin(aSeed.x * 12.566) * (0.45 + aSeed.y) * spread * 0.85,
        sin(ca) * (0.55 + aSeed.z * 1.3) * spread
      );
    }

    // Precision micro-breathing so geometry feels alive yet razor sharp
    float driftAmp = (0.012 + 0.014 * bell) * motion;
    pos.x += sin(uTime * 0.85 + aSeed.y * 12.0 + pos.y * 0.9) * driftAmp;
    pos.y += cos(uTime * 0.7 + aSeed.x * 11.0 + pos.x * 0.8) * driftAmp;
    pos.z += sin(uTime * 0.62 + aSeed.z * 9.0) * driftAmp * 0.85;

    // Subtle pointer parallax layered by depth
    pos.xy += uPointer * (0.025 + 0.055 * clamp(pos.z * 0.35 + 0.5, 0.0, 1.0)) * motion;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    vec3 col = mix(aColA, aColB, easeT);

    // Subtle shimmer spark on ~8% of particles for jewel-like micro-detail
    float sparkWave = sin(uTime * 2.4 + aSeed.y * 37.0 + aSeed.x * 21.0);
    float spark = smoothstep(0.92, 1.0, sparkWave) * step(0.86, aSeed.x) * motion;
    vSpark = spark;

    // Highlight active skill cluster on hover/focus (dims non-matching + halo cleanly)
    float clusterBoost = 1.0;
    if (uHighlightCluster >= -0.2) {
      if (aCluster >= -0.2) {
        float match = 1.0 - step(0.35, abs(aCluster - uHighlightCluster));
        col = mix(col * 0.34, mix(col, vec3(1.0, 0.84, 0.52), 0.42), match);
        clusterBoost = mix(0.76, 1.48, match);
      } else {
        col *= 0.35;
        clusterBoost = 0.7;
      }
    }

    // Animated traveling electrical signals sweeping across traces/processor/skills
    if (uSignalActive > 0.01) {
      float waveA = sin(length(pos.xz) * 4.6 - uTime * 2.8 + aSeed.y * 1.4);
      float waveB = sin(pos.x * 3.8 + pos.y * 2.6 - uTime * 3.1);
      float pulse = (smoothstep(0.9, 1.0, waveA) * 0.55 + smoothstep(0.91, 1.0, waveB) * 0.6) * uSignalActive;
      col = mix(col, vec3(1.0, 0.89, 0.62), clamp(pulse, 0.0, 1.0) * 0.82);
      clusterBoost += pulse * 0.38;
    }

    // Crisp luminous tint during mid-morph swirl
    col = mix(col, vec3(0.86, 0.93, 1.0), bell * 0.18 + spark * 0.32);

    float dist = max(-mvPosition.z, 0.8);
    float size = uSizeBase * aSeed.z * clusterBoost * (1.0 + bell * 0.25 + spark * 0.35);
    gl_PointSize = clamp((size * uPixelRatio * 348.0) / dist, 1.1, 16.5);

    float depthFade = smoothstep(14.5, 2.8, dist);
    float convFade = mix(0.28, 1.0, uConverge);
    vAlpha = clamp((0.56 + 0.42 * aSeed.z * 0.68) * depthFade * convFade, 0.08, 0.98);
    if (uHighlightCluster >= -0.2) {
      if (aCluster >= -0.2) {
        float match = 1.0 - step(0.35, abs(aCluster - uHighlightCluster));
        vAlpha *= mix(0.24, 1.0, match);
      } else {
        vAlpha *= 0.22;
      }
    }
    vColor = col;
  }
`;

export const PARTICLE_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  varying float vSpark;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    // Sharper precision pinpoint core + delicate optical halo
    float core = smoothstep(0.5, 0.02, d);
    float glow = pow(core, 1.9);
    float hotCenter = smoothstep(0.18, 0.0, d);
    vec3 finalCol = vColor * (0.9 + 0.65 * hotCenter + vSpark * 0.45);

    gl_FragColor = vec4(finalCol, glow * vAlpha);
  }
`;

export const STRUCT_LINE_VERTEX_SHADER = /* glsl */ `
  attribute vec3 aColor;
  varying vec3 vColor;
  varying float vPosLen;

  void main() {
    vColor = aColor;
    vPosLen = length(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const STRUCT_LINE_FRAGMENT_SHADER = /* glsl */ `
  uniform float uOpacity;
  uniform float uTime;
  varying vec3 vColor;
  varying float vPosLen;

  void main() {
    // Subtle travelling energy sheen along crisp structural wireframe/bus traces
    float sheen = 0.78 + 0.22 * sin(vPosLen * 3.8 - uTime * 2.2);
    gl_FragColor = vec4(vColor * sheen, uOpacity);
  }
`;

export const STAR_VERTEX_SHADER = /* glsl */ `
  attribute float aSize;
  attribute vec3 aColor;
  attribute float aTwinkle;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uScroll;
  uniform float uReducedMotion;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec3 pos = position;
    float motion = 1.0 - uReducedMotion * 0.85;
    pos.y += mod(uScroll * 2.1 * motion, 14.0) - 7.0;
    pos.y = mod(pos.y + 7.0, 14.0) - 7.0;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    float dist = max(-mvPosition.z, 1.0);
    gl_PointSize = clamp((aSize * uPixelRatio * 205.0) / dist, 0.9, 5.4);

    float twinkle = 0.65 + 0.35 * sin(uTime * 0.95 + aTwinkle * 6.2831);
    vAlpha = twinkle * smoothstep(24.0, 4.5, dist) * 0.5;
    vColor = aColor;
  }
`;

export const STAR_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;
    float alpha = pow(smoothstep(0.5, 0.0, d), 2.0) * vAlpha;
    gl_FragColor = vec4(vColor, alpha);
  }
`;
