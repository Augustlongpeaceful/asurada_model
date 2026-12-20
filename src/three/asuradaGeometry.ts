import * as THREE from 'three';
import type { OpticMode, PartId, RenderFinish } from '../data/asuradaSpec';

export interface AsuradaModelRig {
  root: THREE.Group;
  headPivot: THREE.Group;
  parts: Record<PartId, THREE.Group>;
  restPositions: Record<PartId, THREE.Vector3>;
  explodeOffsets: Record<PartId, THREE.Vector3>;
  wingLeftFrame: THREE.Group;
  wingRightFrame: THREE.Group;
  rearWingRing: THREE.Group;
  wingLeftLens: THREE.Group;
  wingRightLens: THREE.Group;
  materials: {
    mainBodyGunmetal: THREE.MeshPhysicalMaterial;
    mainBodyNavy: THREE.MeshPhysicalMaterial;
    darkTrimGunmetal: THREE.MeshStandardMaterial;
    darkTrimNavy: THREE.MeshStandardMaterial;
    silverBezel: THREE.MeshPhysicalMaterial;
    pearlWhiteBezel: THREE.MeshPhysicalMaterial;
    matteBlack: THREE.MeshStandardMaterial;
    crownDomeMat: THREE.MeshPhysicalMaterial;
    glossyDarkLensMat: THREE.MeshPhysicalMaterial;
    amberRedLensMat: THREE.MeshPhysicalMaterial;
    deepRubyTipMat: THREE.MeshPhysicalMaterial;
    animeRedLensMat: THREE.MeshPhysicalMaterial;
    baseRubyInlayMat: THREE.MeshPhysicalMaterial;
    greenEyeMat: THREE.MeshPhysicalMaterial;
    greenEyeRingMat: THREE.MeshStandardMaterial;
    miniRedEyeMat: THREE.MeshPhysicalMaterial;
    rubberMatte: THREE.MeshStandardMaterial;
    satinBlackBase: THREE.MeshPhysicalMaterial;
    prototypeClay: THREE.MeshStandardMaterial;
    prototypeAccent: THREE.MeshStandardMaterial;
    xrayShell: THREE.MeshPhysicalMaterial;
    xrayAccent: THREE.MeshPhysicalMaterial;
  };
  originalMaterials: Map<THREE.Mesh, THREE.Material | THREE.Material[]>;
  bodyRoleMeshes: Set<THREE.Mesh>;
  trimRoleMeshes: Set<THREE.Mesh>;
  bezelRoleMeshes: Set<THREE.Mesh>;
  collarBaseRoleMeshes: Set<THREE.Mesh>;
  wingLensRoleMeshes: Set<THREE.Mesh>;
  dimensionGroup: THREE.Group;
  updateOpticLights: (timeSec: number, mode: OpticMode) => void;
  applyFinish: (finish: RenderFinish, highlightedPart: PartId | null) => void;
  applyProportions: (
    headScale: number,
    wingScale: number,
    wingLengthScale?: number,
    wingWidthScale?: number,
    wingHeightScale?: number,
  ) => void;
  updateDimensionOverlay: (
    scaleFactor: number,
    visible: boolean,
    headScale?: number,
    wingScale?: number,
    wingLengthScale?: number,
    wingWidthScale?: number,
    wingHeightScale?: number,
  ) => void;
  dispose: () => void;
}

function createMicroGrainBumpTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 123 + Math.floor(Math.random() * 12);
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

/**
 * Generates crisp horizontal fluted Fresnel lens texture for the inner & middle
 * glowing amber-red trapezoidal prism cells (matching the real MegaHouse 1/1 Super Asurada lens ridges).
 */
function createFlutedAmberRedTexture(): THREE.CanvasTexture {
  const w = 128;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Rich glowing amber-yellow core fading cleanly to crimson-red edges (exact match to photo!)
  const rad = ctx.createRadialGradient(w * 0.5, h * 0.5, 6, w * 0.5, h * 0.5, h * 0.56);
  rad.addColorStop(0, '#FFE066');
  rad.addColorStop(0.35, '#FF9900');
  rad.addColorStop(0.75, '#E11D24');
  rad.addColorStop(1, '#8F0E14');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, w, h);

  // Fine horizontal optical Fresnel prism flute lines
  for (let y = 0; y < h; y += 8) {
    ctx.fillStyle = 'rgba(255, 255, 220, 0.16)';
    ctx.fillRect(0, y, w, 2);
    ctx.fillStyle = 'rgba(120, 10, 10, 0.24)';
    ctx.fillRect(0, y + 4, w, 2);
  }

  // Subtle dark border seam
  ctx.strokeStyle = 'rgba(95, 10, 12, 0.8)';
  ctx.lineWidth = 6;
  ctx.strokeRect(2, 2, w - 4, h - 4);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates deep ruby-red translucent fluted texture for the sharp triangular outer wingtip cell.
 */
function createDeepRubyTipTexture(): THREE.CanvasTexture {
  const w = 128;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#C8141E');
  grad.addColorStop(0.55, '#8E0C15');
  grad.addColorStop(1, '#52060B');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  for (let y = 0; y < h; y += 7) {
    ctx.fillStyle = 'rgba(255, 120, 120, 0.12)';
    ctx.fillRect(0, y, w, 2);
    ctx.fillStyle = 'rgba(40, 0, 5, 0.28)';
    ctx.fillRect(0, y + 3, w, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Utility: Builds a SHARP, HARD-EDGED polygon THREE.Shape from explicit corner vertices
 * with tight mechanical corner fillets ONLY at each corner (straight lines between corners — zero blobby curves!).
 */
function createHardEdgedPolygonShape(
  pts: Array<[number, number]>,
  cornerRadii: number[],
): THREE.Shape {
  const shape = new THREE.Shape();
  const n = pts.length;

  for (let i = 0; i < n; i++) {
    const prev = pts[(i - 1 + n) % n];
    const curr = pts[i];
    const next = pts[(i + 1) % n];

    const v1x = prev[0] - curr[0];
    const v1y = prev[1] - curr[1];
    const len1 = Math.hypot(v1x, v1y);

    const v2x = next[0] - curr[0];
    const v2y = next[1] - curr[1];
    const len2 = Math.hypot(v2x, v2y);

    const r = Math.min(cornerRadii[i] ?? 2.0, len1 * 0.42, len2 * 0.42);

    const p1x = curr[0] + (v1x / len1) * r;
    const p1y = curr[1] + (v1y / len1) * r;
    const p2x = curr[0] + (v2x / len2) * r;
    const p2y = curr[1] + (v2y / len2) * r;

    if (i === 0) {
      shape.moveTo(p1x, p1y);
    } else {
      shape.lineTo(p1x, p1y);
    }
    shape.quadraticCurveTo(curr[0], curr[1], p2x, p2y);
  }
  shape.closePath();
  return shape;
}

/**
 * Builds a watertight, flared-upward saucer/brim rear annular halo collar matching
 * the exact anime rear reference (WechatIMG298_6fe33886.jpg):
 *  - Thick sloped outer skirt tapering inward at the bottom toward the lower rear cowl
 *  - Sharp flared-upward outer top rim creating a gently cupped upper saucer shelf
 *  - Merges smoothly forward into the left and right angular wing housings
 */
/**
 * Shared profile sampler ensuring the rear annular halo collar, outer rim seam,
 * and 4 top-shelf bolt dimples align identically with the twin wing cross-section:
 *  - Top outer rim rises flush to the twin wing top height (y ≈ 24.2 mm at sides)
 *  - Top shelf follows the same +9° upward rake matching the front twin wings
 *  - Outer vertical nose facet & steep tapered diagonal underside mirror the wing wedge
 */
function sampleRearHaloProfile(u: number): {
  rIn: number;
  rOutTop: number;
  rOutBot: number;
  yBot: number;
  yOutFacetBot: number;
  yTopIn: number;
  yTopOut: number;
  ch: number;
} {
  const backFactor = Math.sin(u * Math.PI);
  const smoothBack = Math.pow(backFactor, 0.9);
  return {
    rIn: 33.5, // Tucked solidly inside Ø84mm sphere (R=42) for watertight merge
    rOutTop: 64.5 - 1.5 * smoothBack, // Ø126mm outer wing-aligned rim
    rOutBot: 46.5 - 3.5 * smoothBack, // Steep tapered diagonal underside mirroring twin wings
    yBot: -11.5 - 1.5 * smoothBack, // Clears lower-rear circular eye cleanly below
    yOutFacetBot: 12.2 - 1.0 * smoothBack, // Matches wing outer nose lower corner (~11.5..12.5mm)
    yTopIn: 19.2 - 1.0 * smoothBack, // Matches wing inner-top seam (+8°/+9° upward rake)
    yTopOut: 24.2 - 1.0 * smoothBack, // Flush up to wing top height (24.2mm at r=64.5mm)
    ch: 1.6,
  };
}

function createRearAnnularHaloGeometry(): THREE.BufferGeometry {
  const SEGMENTS = 60;
  const thetaStart = -0.24; // Tucks solidly behind forward-wrapped right (+X) wing bezel
  const thetaEnd = Math.PI + 0.24; // Tucks solidly behind forward-wrapped left (-X) wing bezel

  // 6-point CCW cross-section in (r, y) space matching the twin wing angular wedge profile
  const sampleProfile = (u: number): Array<[number, number]> => {
    const { rIn, rOutTop, rOutBot, yBot, yOutFacetBot, yTopIn, yTopOut, ch } =
      sampleRearHaloProfile(u);

    return [
      [rIn, yBot + 4.5], // 0: inner bottom tucked into lower sphere cheek
      [rOutBot, yBot], // 1: lower diagonal corner (deep wing-matching wedge base)
      [rOutTop - ch * 0.35, yOutFacetBot], // 2: bottom edge of crisp outer wingtip nose facet
      [rOutTop, yTopOut - ch], // 3: top outer wingtip rim before bevel lip
      [rOutTop - ch, yTopOut], // 4: top outer lip edge flush with wing top
      [rIn, yTopIn], // 5: upward-raked upper shelf meeting sphere wall
    ];
  };

  const rings: Array<Array<THREE.Vector3>> = [];
  for (let i = 0; i <= SEGMENTS; i++) {
    const u = i / SEGMENTS;
    const theta = THREE.MathUtils.lerp(thetaStart, thetaEnd, u);
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);
    const prof = sampleProfile(u);
    rings.push(prof.map(([r, y]) => new THREE.Vector3(r * cosT, y, -r * sinT)));
  }

  const positions: number[] = [];
  const indices: number[] = [];
  const P = 6;

  for (let j = 0; j < P; j++) {
    const jNext = (j + 1) % P;
    const stripBase = positions.length / 3;
    for (let i = 0; i <= SEGMENTS; i++) {
      const p0 = rings[i][j];
      const p1 = rings[i][jNext];
      positions.push(p0.x, p0.y, p0.z, p1.x, p1.y, p1.z);
    }
    for (let i = 0; i < SEGMENTS; i++) {
      const a = stripBase + i * 2;
      const b = stripBase + i * 2 + 1;
      const c = stripBase + (i + 1) * 2;
      const d = stripBase + (i + 1) * 2 + 1;
      indices.push(a, c, d, a, d, b);
    }
  }

  const addEndCap = (ringPts: THREE.Vector3[], flipWinding: boolean) => {
    const base = positions.length / 3;
    const center = new THREE.Vector3();
    ringPts.forEach((p) => center.add(p));
    center.divideScalar(ringPts.length);
    positions.push(center.x, center.y, center.z);
    ringPts.forEach((p) => positions.push(p.x, p.y, p.z));
    for (let j = 0; j < P; j++) {
      const v1 = base + 1 + j;
      const v2 = base + 1 + ((j + 1) % P);
      if (flipWinding) {
        indices.push(base, v2, v1);
      } else {
        indices.push(base, v1, v2);
      }
    }
  };

  addEndCap(rings[0], false);
  addEndCap(rings[SEGMENTS], true);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a razor-thin dark outer perimeter lip seam hugging the top flared rim
 * of the rear saucer halo collar for crisp anime silhouette definition.
 */
function createRearHaloAccentCurve(): THREE.TubeGeometry {
  const pts: THREE.Vector3[] = [];
  const count = 40;
  const thetaStart = -0.14;
  const thetaEnd = Math.PI + 0.14;
  for (let i = 0; i <= count; i++) {
    const u = i / count;
    const theta = THREE.MathUtils.lerp(thetaStart, thetaEnd, u);
    const uMesh = THREE.MathUtils.clamp((theta + 0.24) / (Math.PI + 0.48), 0, 1);
    const { rOutTop, yTopOut } = sampleRearHaloProfile(uMesh);
    const r = rOutTop - 1.1;
    pts.push(new THREE.Vector3(r * Math.cos(theta), yTopOut + 0.12, -r * Math.sin(theta)));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  return new THREE.TubeGeometry(curve, 52, 0.52, 8, false);
}

function normalizeShapeUVs(geo: THREE.BufferGeometry): void {
  geo.computeBoundingBox();
  const bb = geo.boundingBox!;
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const spanX = Math.max(0.01, bb.max.x - bb.min.x);
  const spanY = Math.max(0.01, bb.max.y - bb.min.y);
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (pos.getX(i) - bb.min.x) / spanX, (pos.getY(i) - bb.min.y) / spanY);
  }
  uv.needsUpdate = true;
}

function createDimensionTextSprite(label: string, colorHex = '#38BDF8'): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = 'rgba(13, 17, 23, 0.9)';
  ctx.strokeStyle = colorHex;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(10, 10, 236, 44, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#F8FAFC';
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 128, 33);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(42, 10.5, 1);
  sprite.renderOrder = 20;
  return sprite;
}

function addDimensionLine(
  parent: THREE.Group,
  start: THREE.Vector3,
  end: THREE.Vector3,
  tickDir: THREE.Vector3,
  label: string,
  color = 0x38bdf8,
): void {
  const lineMat = new THREE.LineBasicMaterial({
    color,
    transparent: true,
    opacity: 0.85,
    depthTest: false,
  });
  const tickLen = 4;
  const points = [
    start,
    end,
    start.clone().addScaledVector(tickDir, -tickLen),
    start.clone().addScaledVector(tickDir, tickLen),
    end.clone().addScaledVector(tickDir, -tickLen),
    end.clone().addScaledVector(tickDir, tickLen),
  ];
  const geo = new THREE.BufferGeometry().setFromPoints(points);
  const segs = new THREE.LineSegments(geo, lineMat);
  segs.renderOrder = 19;
  parent.add(segs);

  const mid = start.clone().add(end).multiplyScalar(0.5);
  mid.addScaledVector(tickDir, 9);
  const sprite = createDimensionTextSprite(label, `#${color.toString(16).padStart(6, '0')}`);
  sprite.position.copy(mid);
  parent.add(sprite);
}

/**
 * Builds the 1:1 Official MegaHouse Super Asurada 01 Ver. Shell Model (150mm Width × 130mm Height).
 * Strictly honors the user's reference product photo & request:
 *  - SHARP, HARD-EDGED STRAIGHT-SIDED TRIANGULAR WINGS (11° upward straight top edge, 38° straight steep bottom edge, crisp faceted inner chevron!)
 *  - 3 DISTINCT PHYSICAL PRISM LENS CELLS per wing (inner & middle fluted amber-red trapezoids + sharp outer deep-ruby triangle!)
 *  - Ø84 mm SPHERICAL SHELL with concentric front panel groove + perimeter mechanical ticks + twin oval crown domes
 *  - FRONT Ø50/Ø42 mm STEPPED CIRCULAR EYE SOCKET with 4 bright emerald-green concentric orbs
 *  - LOWER-RIGHT ANGLED MINI-POD with glossy crimson jewel lens
 *  - WIDE Ø104 mm VENTED BELL-DOME PEDESTAL BASE with 36 perimeter louver slots, 4 dark-ruby indicator windows, and tapered neck collar!
 */
export function buildAsuradaModel(_isSoftwareGl: boolean, maxAnisotropy = 4): AsuradaModelRig {
  const root = new THREE.Group();
  root.name = 'SUPER_ASURADA_01_OFFICIAL_1_TO_1_SHELL';

  const grainBump = createMicroGrainBumpTexture();
  const amberRedTex = createFlutedAmberRedTexture();
  const deepRubyTex = createDeepRubyTipTexture();
  amberRedTex.anisotropy = maxAnisotropy;
  deepRubyTex.anisotropy = maxAnisotropy;

  // Calibrated PBR Material Library (supports both Official Metallic Gunmetal & Classic Anime Indigo-Navy!)
  const materials = {
    mainBodyGunmetal: new THREE.MeshPhysicalMaterial({
      color: 0x676f79,
      roughness: 0.3,
      metalness: 0.62,
      clearcoat: 0.55,
      clearcoatRoughness: 0.22,
      bumpMap: grainBump,
      bumpScale: 0.05,
    }),
    mainBodyNavy: new THREE.MeshPhysicalMaterial({
      color: 0x3b4675,
      roughness: 0.25,
      metalness: 0.32,
      clearcoat: 0.8,
      clearcoatRoughness: 0.16,
      bumpMap: grainBump,
      bumpScale: 0.05,
    }),
    darkTrimGunmetal: new THREE.MeshStandardMaterial({
      color: 0x363b42,
      roughness: 0.45,
      metalness: 0.55,
    }),
    darkTrimNavy: new THREE.MeshStandardMaterial({
      color: 0x242c4e,
      roughness: 0.38,
      metalness: 0.42,
    }),
    silverBezel: new THREE.MeshPhysicalMaterial({
      color: 0xd0d6de,
      roughness: 0.22,
      metalness: 0.78,
      clearcoat: 0.7,
      clearcoatRoughness: 0.14,
    }),
    pearlWhiteBezel: new THREE.MeshPhysicalMaterial({
      color: 0xf1f4f9,
      roughness: 0.2,
      metalness: 0.12,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12,
    }),
    matteBlack: new THREE.MeshStandardMaterial({
      color: 0x050608,
      roughness: 0.88,
      metalness: 0.04,
    }),
    crownDomeMat: new THREE.MeshPhysicalMaterial({
      color: 0x4b525c,
      roughness: 0.18,
      metalness: 0.68,
      clearcoat: 0.9,
    }),
    glossyDarkLensMat: new THREE.MeshPhysicalMaterial({
      color: 0x161b2f,
      roughness: 0.06,
      metalness: 0.25,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      reflectivity: 1.0,
    }),
    amberRedLensMat: new THREE.MeshPhysicalMaterial({
      color: 0xff8c1a,
      map: amberRedTex,
      emissive: 0xff5a0a,
      emissiveMap: amberRedTex,
      emissiveIntensity: 1.55,
      roughness: 0.12,
      metalness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
    }),
    deepRubyTipMat: new THREE.MeshPhysicalMaterial({
      color: 0xb9121b,
      map: deepRubyTex,
      emissive: 0x9e0c14,
      emissiveMap: deepRubyTex,
      emissiveIntensity: 0.85,
      roughness: 0.14,
      metalness: 0.06,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
    }),
    animeRedLensMat: new THREE.MeshPhysicalMaterial({
      color: 0xf42a22,
      emissive: 0xe61c18,
      emissiveIntensity: 1.45,
      roughness: 0.11,
      metalness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    }),
    baseRubyInlayMat: new THREE.MeshPhysicalMaterial({
      color: 0x6b1419,
      emissive: 0x4a080c,
      emissiveIntensity: 0.4,
      roughness: 0.16,
      metalness: 0.1,
      clearcoat: 1.0,
    }),
    greenEyeMat: new THREE.MeshPhysicalMaterial({
      color: 0x22e06b,
      emissive: 0x10b981,
      emissiveIntensity: 1.85,
      roughness: 0.07,
      metalness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
    }),
    greenEyeRingMat: new THREE.MeshStandardMaterial({
      color: 0x0f5c35,
      roughness: 0.35,
      metalness: 0.4,
    }),
    miniRedEyeMat: new THREE.MeshPhysicalMaterial({
      color: 0xe62429,
      emissive: 0xdc2626,
      emissiveIntensity: 1.3,
      roughness: 0.1,
      metalness: 0.08,
      clearcoat: 1.0,
    }),
    rubberMatte: new THREE.MeshStandardMaterial({
      color: 0x0a0c10,
      roughness: 0.94,
      metalness: 0.02,
    }),
    satinBlackBase: new THREE.MeshPhysicalMaterial({
      color: 0x16191f,
      roughness: 0.42,
      metalness: 0.28,
      clearcoat: 0.32,
      clearcoatRoughness: 0.28,
      bumpMap: grainBump,
      bumpScale: 0.05,
    }),
    prototypeClay: new THREE.MeshStandardMaterial({
      color: 0xd9dee5,
      roughness: 0.68,
      metalness: 0.02,
      bumpMap: grainBump,
      bumpScale: 0.2,
    }),
    prototypeAccent: new THREE.MeshStandardMaterial({
      color: 0x9aa6b5,
      roughness: 0.62,
      metalness: 0.05,
    }),
    xrayShell: new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      roughness: 0.22,
      metalness: 0.1,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    xrayAccent: new THREE.MeshPhysicalMaterial({
      color: 0xf97316,
      roughness: 0.2,
      metalness: 0.1,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
    }),
  };

  const originalMaterials = new Map<THREE.Mesh, THREE.Material | THREE.Material[]>();
  const bodyRoleMeshes = new Set<THREE.Mesh>();
  const trimRoleMeshes = new Set<THREE.Mesh>();
  const bezelRoleMeshes = new Set<THREE.Mesh>();
  const collarBaseRoleMeshes = new Set<THREE.Mesh>();
  const wingLensRoleMeshes = new Set<THREE.Mesh>();

  const registerMesh = (
    mesh: THREE.Mesh,
    partId: PartId,
    role: 'body' | 'trim' | 'bezel' | 'collarBase' | 'wingLens' | 'fixed' = 'fixed',
    cast = true,
    receive = true,
  ) => {
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    mesh.userData.partId = partId;
    originalMaterials.set(mesh, mesh.material);
    if (role === 'body') bodyRoleMeshes.add(mesh);
    if (role === 'trim') trimRoleMeshes.add(mesh);
    if (role === 'bezel') bezelRoleMeshes.add(mesh);
    if (role === 'collarBase') collarBaseRoleMeshes.add(mesh);
    if (role === 'wingLens') wingLensRoleMeshes.add(mesh);
    return mesh;
  };

  // Standardized Original Anime Vertical Stack (Total Height = 124.0 mm = 1.48D):
  // - Compact tapered collar pedestal: Y = 0 .. 26 mm (Ø92 mm -> Ø56 mm, 1.10D footprint)
  // - Sleek dark-slate cylindrical neck column: Y = 26 .. 43 mm (Ø46 mm = 0.55D)
  // - Main sphere (Ø84 mm = 1.00D, R = 42 mm): center at Y = 82.0 mm -> Top = 124.0 mm!
  const SPHERE_R = 42.0;
  const SPHERE_CENTER_Y = 82.0;

  // =========================================================================
  // SHL-06: Standardized Anime Neck Column (Ø46×15mm) & Tapered Collar Base (Ø92→Ø56×26mm)
  // Cleaner compact proportions faithful to WechatIMG299_05906718.jpg while wider than Ø84 sphere for car stability!
  // =========================================================================
  const partBaseNeck = new THREE.Group();
  partBaseNeck.name = 'SHL-06_Anime_Neck_And_Tapered_Collar_Base';

  // Bottom 2.5mm anti-slip silicone pad (Y: 0 .. 2.5)
  const padGeo = new THREE.CylinderGeometry(43.0, 44.0, 2.5, 56);
  const padMesh = registerMesh(new THREE.Mesh(padGeo, materials.rubberMatte), 'SHL-06', 'fixed');
  padMesh.position.y = 1.25;
  partBaseNeck.add(padMesh);

  // Compact Tapered Pedestal Collar (Ø92 mm bottom -> Ø56 mm top at Y=26 mm)
  const bellProfile = [
    new THREE.Vector2(18, 2.5),
    new THREE.Vector2(44.0, 2.5),
    new THREE.Vector2(46.0, 5.2),
    new THREE.Vector2(46.0, 10.5), // low crisp skirt ring
    new THREE.Vector2(43.5, 16.0),
    new THREE.Vector2(37.5, 22.0),
    new THREE.Vector2(28.5, 26.0),
    new THREE.Vector2(18.0, 26.0),
  ];
  const bellGeo = new THREE.LatheGeometry(bellProfile, 64);
  const bellMesh = registerMesh(new THREE.Mesh(bellGeo, materials.mainBodyGunmetal), 'SHL-06', 'collarBase');
  partBaseNeck.add(bellMesh);

  // Subtle Perimeter Vertical Louver Slots around lower skirt (Y: 4.5 .. 9.5 mm)
  const slotCount = 32;
  const slotGeo = new THREE.BoxGeometry(1.4, 4.8, 1.5);
  const slotInstanced = new THREE.InstancedMesh(slotGeo, materials.matteBlack, slotCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < slotCount; i++) {
    const angle = (i / slotCount) * Math.PI * 2;
    const r = 45.6;
    dummy.position.set(Math.sin(angle) * r, 7.2, Math.cos(angle) * r);
    dummy.rotation.set(0, angle, 0);
    dummy.updateMatrix();
    slotInstanced.setMatrixAt(i, dummy.matrix);
  }
  slotInstanced.instanceMatrix.needsUpdate = true;
  slotInstanced.computeBoundingSphere();
  slotInstanced.userData.partId = 'SHL-06';
  partBaseNeck.add(slotInstanced);

  // Front Center Small Hatch Recess at bottom edge of skirt
  const frontNotchGeo = new THREE.BoxGeometry(8.5, 4.2, 2.6);
  const frontNotch = registerMesh(new THREE.Mesh(frontNotchGeo, materials.matteBlack), 'SHL-06', 'fixed');
  frontNotch.position.set(0, 5.2, 45.2);
  partBaseNeck.add(frontNotch);

  // 4× Subtle Recessed Dark-Ruby Indicator Windows on front slope (cleanly scaled to Ø92 collar)
  const winCenterTopGeo = new THREE.BoxGeometry(6.2, 5.5, 1.8);
  const winCenterTop = registerMesh(new THREE.Mesh(winCenterTopGeo, materials.baseRubyInlayMat), 'SHL-06', 'fixed');
  winCenterTop.position.set(0, 21.0, 38.2);
  winCenterTop.rotation.x = -0.62;
  partBaseNeck.add(winCenterTop);

  const winCenterBotGeo = new THREE.BoxGeometry(7.0, 5.2, 1.8);
  const winCenterBot = registerMesh(new THREE.Mesh(winCenterBotGeo, materials.baseRubyInlayMat), 'SHL-06', 'fixed');
  winCenterBot.position.set(0, 14.0, 43.2);
  winCenterBot.rotation.x = -0.45;
  partBaseNeck.add(winCenterBot);

  for (const side of [-1, 1]) {
    const sideWinGeo = new THREE.BoxGeometry(5.8, 5.4, 1.8);
    const sideWin = registerMesh(new THREE.Mesh(sideWinGeo, materials.baseRubyInlayMat), 'SHL-06', 'fixed');
    const az = side * 0.56;
    const rad = 39.2;
    sideWin.position.set(Math.sin(az) * rad, 19.2, Math.cos(az) * rad);
    sideWin.rotation.set(-0.56, az, 0);
    partBaseNeck.add(sideWin);
  }

  // Two crisp vertical front seam lines flanking the center panel
  for (const side of [-1, 1]) {
    const ribPoints = [
      new THREE.Vector3(side * 9.5, 10.5, 45.2),
      new THREE.Vector3(side * 8.6, 18.0, 41.2),
      new THREE.Vector3(side * 7.2, 25.8, 28.0),
    ];
    const ribCurve = new THREE.CatmullRomCurve3(ribPoints);
    const ribGeo = new THREE.TubeGeometry(ribCurve, 12, 0.5, 6, false);
    const ribMesh = registerMesh(new THREE.Mesh(ribGeo, materials.darkTrimGunmetal), 'SHL-06', 'trim', false, false);
    partBaseNeck.add(ribMesh);
  }

  // Crisp Anime Cylindrical Upper Neck Column (Y: 26 .. 44 mm, Ø46 mm = 0.55D)
  const neckCollarProfile = [
    new THREE.Vector2(17, 26.0),
    new THREE.Vector2(28.0, 26.0),
    new THREE.Vector2(27.2, 28.2), // crisp lower flange lip
    new THREE.Vector2(23.5, 31.0),
    new THREE.Vector2(22.8, 41.5), // sleek cylindrical anime neck
    new THREE.Vector2(21.2, 44.5),
    new THREE.Vector2(17, 44.5),
  ];
  const neckCollarGeo = new THREE.LatheGeometry(neckCollarProfile, 48);
  const neckCollar = registerMesh(new THREE.Mesh(neckCollarGeo, materials.darkTrimGunmetal), 'SHL-06', 'trim');
  partBaseNeck.add(neckCollar);

  // Subtle side vertical neck ribs (matches anime dark mechanical neck panel lines)
  for (const side of [-1, 1]) {
    for (const angOff of [0.35, 0.72]) {
      const ang = side * angOff;
      const nRibGeo = new THREE.BoxGeometry(1.1, 10.5, 1.4);
      const nRib = registerMesh(new THREE.Mesh(nRibGeo, materials.matteBlack), 'SHL-06', 'fixed', false, false);
      nRib.position.set(Math.sin(ang) * 23.0, 36.2, Math.cos(ang) * 23.0);
      nRib.rotation.y = ang;
      partBaseNeck.add(nRib);
    }
  }

  // Dark waist groove ring between collar base and neck column
  const waistGrooveGeo = new THREE.TorusGeometry(27.2, 0.85, 10, 48);
  waistGrooveGeo.rotateX(Math.PI / 2);
  const waistGroove = registerMesh(new THREE.Mesh(waistGrooveGeo, materials.matteBlack), 'SHL-06', 'fixed');
  waistGroove.position.y = 26.2;
  partBaseNeck.add(waistGroove);

  // Small front center circular sensor/mic dot on neck column
  const neckDotGeo = new THREE.CylinderGeometry(2.8, 3.2, 2.0, 24);
  neckDotGeo.rotateX(Math.PI / 2);
  const neckDot = registerMesh(new THREE.Mesh(neckDotGeo, materials.matteBlack), 'SHL-06', 'fixed');
  neckDot.position.set(0, 36.0, 23.2);
  partBaseNeck.add(neckDot);

  root.add(partBaseNeck);

  // =========================================================================
  // HEAD PIVOT (centered at sphere center Y = 88.0 mm; top of sphere = 130.0 mm)
  // =========================================================================
  const headPivot = new THREE.Group();
  headPivot.name = 'Asurada_Head_Shell_Pivot';
  headPivot.position.set(0, SPHERE_CENTER_Y, 0);
  root.add(headPivot);

  // =========================================================================
  // SHL-01: Front Spherical Shell with Upper Brow Groove & Clean Flush Eye Dish (Ø42mm = 0.50D)
  // =========================================================================
  const partFrontShell = new THREE.Group();
  partFrontShell.name = 'SHL-01_Front_Sphere_Shell';

  // True carved front spherical shell (open Ø42.4mm circular eye cavity — ZERO blue bleed behind the 4 green eyes!)
  const frontArcPts: THREE.Vector2[] = [];
  const cavityRimR = 21.2;
  const alphaMax = Math.acos(cavityRimR / SPHERE_R); // angle from equator (0) to eye dish rim (~1.04 rad)
  const frontSegs = 28;
  for (let i = 0; i <= frontSegs; i++) {
    const a = (i / frontSegs) * alphaMax;
    frontArcPts.push(new THREE.Vector2(Math.cos(a) * SPHERE_R, Math.sin(a) * SPHERE_R));
  }
  const rimZ = Math.sin(alphaMax) * SPHERE_R; // ~36.25 mm
  // Crisp chamfer inward into the recessed eye cavity wall down to the matte-black optic backplate
  frontArcPts.push(new THREE.Vector2(cavityRimR - 0.6, rimZ + 0.5));
  frontArcPts.push(new THREE.Vector2(cavityRimR - 0.6, rimZ - 4.2));
  const frontHemiGeo = new THREE.LatheGeometry(frontArcPts, 56);
  frontHemiGeo.rotateX(Math.PI / 2); // +Y revolves to +Z (front facing camera)
  const frontHemi = registerMesh(new THREE.Mesh(frontHemiGeo, materials.mainBodyGunmetal), 'SHL-01', 'body');
  partFrontShell.add(frontHemi);

  // Upper Forehead Brow Arc Seam Groove & 9 Crisp Rectangular Ticks (below twin oval crown blisters!)
  const browGrooveGeo = new THREE.TorusGeometry(35.8, 0.65, 10, 64, Math.PI * 0.92);
  const browGroove = registerMesh(new THREE.Mesh(browGrooveGeo, materials.darkTrimGunmetal), 'SHL-01', 'trim', false, false);
  browGroove.position.set(0, 1.5, 22.8);
  browGroove.rotation.z = Math.PI * 0.04;
  partFrontShell.add(browGroove);

  // 9 Crisp Rectangular Rib Notches spaced evenly along the upper brow arc (matching WechatIMG299_05906718.jpg!)
  for (let i = -4; i <= 4; i++) {
    const theta = Math.PI / 2 + i * 0.21;
    const tickGeo = new THREE.BoxGeometry(2.6, 1.5, 1.6);
    const tick = registerMesh(new THREE.Mesh(tickGeo, materials.matteBlack), 'SHL-01', 'fixed', false, false);
    const tr = 35.8;
    tick.position.set(Math.cos(theta) * tr, 1.5 + Math.sin(theta) * tr, 22.8);
    tick.rotation.z = theta - Math.PI / 2;
    partFrontShell.add(tick);
  }

  // Two subtle lower-side diagonal cheek seam notches
  for (const side of [-1, 1]) {
    const notchGeo = new THREE.BoxGeometry(1.6, 4.6, 1.6);
    const notch = registerMesh(new THREE.Mesh(notchGeo, materials.darkTrimGunmetal), 'SHL-01', 'trim', false, false);
    notch.position.set(side * 28.0, -21.0, 23.0);
    notch.rotation.z = side * 0.62;
    partFrontShell.add(notch);
  }

  // Smoothly Recessed Circular Eye Bezel Rim hugging the carved Ø42mm cavity edge (concentric at y=0)
  const bezelProfile = [
    new THREE.Vector2(20.6, -4.5),
    new THREE.Vector2(20.6, 0.8),
    new THREE.Vector2(21.8, 1.7),
    new THREE.Vector2(23.6, 1.0),
    new THREE.Vector2(25.2, -1.5),
    new THREE.Vector2(24.0, -4.5),
  ];
  const faceBezelGeo = new THREE.LatheGeometry(bezelProfile, 56);
  faceBezelGeo.rotateX(Math.PI / 2);
  const faceBezel = registerMesh(new THREE.Mesh(faceBezelGeo, materials.mainBodyGunmetal), 'SHL-01', 'body');
  faceBezel.position.set(0, 0, rimZ - 0.6);
  partFrontShell.add(faceBezel);

  // Crisp inner matte-black bevel lip ring framing the pure black 4-eye cavity
  const innerLipGeo = new THREE.TorusGeometry(20.9, 0.95, 12, 56);
  const innerLip = registerMesh(new THREE.Mesh(innerLipGeo, materials.matteBlack), 'SHL-01', 'fixed');
  innerLip.position.set(0, 0, rimZ + 0.45);
  partFrontShell.add(innerLip);

  headPivot.add(partFrontShell);

  // =========================================================================
  // SHL-02: Rear Spherical Shell, Twin Crown Domes & Sharp Lower-Right Sensor Pod
  // =========================================================================
  const partRearShell = new THREE.Group();
  partRearShell.name = 'SHL-02_Rear_Sphere_Shell';

  const rearHemiGeo = new THREE.SphereGeometry(SPHERE_R, 56, 36, Math.PI, Math.PI, 0, Math.PI);
  rearHemiGeo.scale(1.0, 1.0, 1.02);
  const rearHemi = registerMesh(new THREE.Mesh(rearHemiGeo, materials.mainBodyGunmetal), 'SHL-02', 'body');
  partRearShell.add(rearHemi);

  const splitSeamGeo = new THREE.TorusGeometry(SPHERE_R - 0.1, 0.45, 8, 64);
  const splitSeam = registerMesh(new THREE.Mesh(splitSeamGeo, materials.darkTrimGunmetal), 'SHL-02', 'trim', false, false);
  partRearShell.add(splitSeam);

  // Twin Symmetrical Elongated Crown Sensor Blisters on upper dome
  for (const side of [-1, 1]) {
    const domeGroup = new THREE.Group();
    const elev = 1.08;
    const azim = side * 0.58;
    const r = SPHERE_R - 1.4;
    domeGroup.position.set(
      Math.sin(azim) * Math.cos(elev) * r,
      Math.sin(elev) * r,
      Math.cos(azim) * Math.cos(elev) * r,
    );
    domeGroup.lookAt(
      domeGroup.position.x * 2,
      domeGroup.position.y * 2,
      domeGroup.position.z * 2,
    );

    const capGeo = new THREE.SphereGeometry(7.6, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.45);
    capGeo.rotateX(Math.PI / 2);
    capGeo.scale(1.15, 0.85, 1.0);
    const cap = registerMesh(new THREE.Mesh(capGeo, materials.crownDomeMat), 'SHL-02', 'body');
    cap.position.z = -1.0;
    domeGroup.add(cap);

    partRearShell.add(domeGroup);
  }

  // 3× Rear Upper Glossy Dark Obsidian Sensor Domes matching WechatIMG298_6fe33886.jpg!
  // Center dome faces straight back/up; left & right domes flank symmetrically above the halo rim.
  const rearDomeSpecs = [
    { azim: Math.PI, elev: 0.84, radius: 7.2, ringR: 7.7 }, // Prominent center-rear dome lifted cleanly above wing-height halo rim
    { azim: Math.PI - 0.78, elev: 0.88, radius: 5.9, ringR: 6.3 }, // Rear-left upper dome
    { azim: Math.PI + 0.78, elev: 0.88, radius: 5.9, ringR: 6.3 }, // Rear-right upper dome
  ];
  rearDomeSpecs.forEach(({ azim, elev, radius, ringR }) => {
    const rGroup = new THREE.Group();
    const sr = SPHERE_R - 0.8;
    rGroup.position.set(
      Math.sin(azim) * Math.cos(elev) * sr,
      Math.sin(elev) * sr,
      Math.cos(azim) * Math.cos(elev) * sr,
    );
    rGroup.lookAt(rGroup.position.x * 2, rGroup.position.y * 2, rGroup.position.z * 2);

    const bezelRingGeo = new THREE.TorusGeometry(ringR, 0.95, 10, 32);
    const bezelRing = registerMesh(new THREE.Mesh(bezelRingGeo, materials.matteBlack), 'SHL-02', 'fixed');
    bezelRing.position.z = -0.3;
    rGroup.add(bezelRing);

    const lensGeo = new THREE.SphereGeometry(radius, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.52);
    lensGeo.rotateX(Math.PI / 2);
    const lensMesh = registerMesh(new THREE.Mesh(lensGeo, materials.glossyDarkLensMat), 'SHL-02', 'fixed', false, false);
    lensMesh.position.z = -1.8;
    rGroup.add(lensMesh);

    partRearShell.add(rGroup);
  });

  // Lower-Rear Recessed Mechanical Cowl & Large Glossy Sensor Eye (directly below the saucer halo skirt!)
  const rearLowerGroup = new THREE.Group();
  rearLowerGroup.position.set(0, -19.5, -31.5);
  rearLowerGroup.rotation.set(0.46, Math.PI, 0);

  const rearCowlOuterGeo = new THREE.TorusGeometry(10.8, 2.2, 12, 32);
  const rearCowlOuter = registerMesh(new THREE.Mesh(rearCowlOuterGeo, materials.darkTrimGunmetal), 'SHL-02', 'trim');
  rearLowerGroup.add(rearCowlOuter);

  const rearCowlInnerGeo = new THREE.CylinderGeometry(9.6, 9.6, 5.0, 28);
  rearCowlInnerGeo.rotateX(Math.PI / 2);
  const rearCowlInner = registerMesh(new THREE.Mesh(rearCowlInnerGeo, materials.matteBlack), 'SHL-02', 'fixed');
  rearCowlInner.position.z = -1.2;
  rearLowerGroup.add(rearCowlInner);

  const rearEyeRimGeo = new THREE.TorusGeometry(7.2, 0.85, 10, 28);
  const rearEyeRim = registerMesh(new THREE.Mesh(rearEyeRimGeo, materials.silverBezel), 'SHL-02', 'bezel');
  rearEyeRim.position.z = 1.6;
  rearLowerGroup.add(rearEyeRim);

  const rearLowerLensGeo = new THREE.SphereGeometry(7.0, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.56);
  rearLowerLensGeo.rotateX(Math.PI / 2);
  const rearLowerLens = registerMesh(new THREE.Mesh(rearLowerLensGeo, materials.glossyDarkLensMat), 'SHL-02', 'fixed', false, false);
  rearLowerLens.position.z = 0.0;
  rearLowerGroup.add(rearLowerLens);

  partRearShell.add(rearLowerGroup);

  // Two Symmetrical Lower-Side Angled Mechanical Bracket Tabs below the rear saucer skirt
  for (const side of [-1, 1]) {
    const tabGroup = new THREE.Group();
    tabGroup.position.set(side * 27.0, -24.5, -17.5);
    tabGroup.rotation.set(0.32, side * (Math.PI - 0.92), side * -0.18);
    const tabGeo = new THREE.BoxGeometry(5.2, 9.5, 6.2);
    const tabMesh = registerMesh(new THREE.Mesh(tabGeo, materials.darkTrimGunmetal), 'SHL-02', 'trim');
    tabGroup.add(tabMesh);
    const tabCapGeo = new THREE.BoxGeometry(5.8, 1.8, 6.6);
    const tabCap = registerMesh(new THREE.Mesh(tabCapGeo, materials.silverBezel), 'SHL-02', 'bezel', false, false);
    tabCap.position.y = -4.2;
    tabGroup.add(tabCap);
    partRearShell.add(tabGroup);
  }

  // Sharp Lower-Right Angled Auxiliary Sensor Housing Pod (4:30 o'clock position, exact match to photo!)
  const chinPodGroup = new THREE.Group();
  chinPodGroup.position.set(22.5, -34.5, 17.5);
  chinPodGroup.rotation.set(0.12, 0.28, -0.48);

  const podOutline = createHardEdgedPolygonShape(
    [
      [-6.5, 10.5],
      [6.5, 10.5],
      [8.0, -4.5],
      [0.0, -9.8],
      [-8.0, -4.5],
    ],
    [2.5, 2.5, 3.5, 5.5, 3.5],
  );
  const podBodyGeo = new THREE.ExtrudeGeometry(podOutline, {
    depth: 12.0,
    bevelEnabled: true,
    bevelThickness: 1.6,
    bevelSize: 1.4,
    bevelSegments: 3,
  });
  podBodyGeo.translate(0, 0, -6.0);
  const podBody = registerMesh(new THREE.Mesh(podBodyGeo, materials.mainBodyGunmetal), 'SHL-02', 'body');
  chinPodGroup.add(podBody);

  const podSocketGeo = new THREE.CylinderGeometry(5.2, 5.4, 3.0, 28);
  podSocketGeo.rotateX(Math.PI / 2);
  const podSocket = registerMesh(new THREE.Mesh(podSocketGeo, materials.darkTrimGunmetal), 'SHL-02', 'trim');
  podSocket.position.set(0, -1.8, 6.8);
  chinPodGroup.add(podSocket);

  partRearShell.add(chinPodGroup);
  headPivot.add(partRearShell);

  // =========================================================================
  // SHL-05: Front 4-Eye Emerald Optic Plate (Ø10.4mm = 0.25× dish, pitch 17.6mm) & Lower-Right Red Jewel
  // =========================================================================
  const partOptics = new THREE.Group();
  partOptics.name = 'SHL-05_Four_Green_Eyes_Plate';

  // Deep recessed circular pure matte-black optic dish (Ø42 mm = 0.50D, seated cleanly inside carved cavity!)
  const backplateGeo = new THREE.CylinderGeometry(20.9, 20.9, 4.5, 48);
  backplateGeo.rotateX(Math.PI / 2);
  const backplate = registerMesh(new THREE.Mesh(backplateGeo, materials.matteBlack), 'SHL-05', 'fixed');
  backplate.position.set(0, 0, rimZ - 3.0);
  partOptics.add(backplate);

  // Crisp inner matte-black dish face directly behind the 4 green lenses
  const faceDiscGeo = new THREE.CylinderGeometry(20.5, 20.5, 1.2, 48);
  faceDiscGeo.rotateX(Math.PI / 2);
  const faceDisc = registerMesh(new THREE.Mesh(faceDiscGeo, materials.matteBlack), 'SHL-05', 'fixed');
  faceDisc.position.set(0, 0, rimZ - 0.9);
  partOptics.add(faceDisc);

  // 4× Vivid Emerald-Green Spherical Optic Lenses (2×2 pitch 17.6 mm, Ø10.4 mm = 0.25× dish!)
  const halfPitch = 8.8;
  const eyeCoords: Array<[number, number]> = [
    [-halfPitch, halfPitch],
    [halfPitch, halfPitch],
    [-halfPitch, -halfPitch],
    [halfPitch, -halfPitch],
  ];

  for (const [ex, ey] of eyeCoords) {
    const outerSeatGeo = new THREE.TorusGeometry(5.5, 0.85, 12, 32);
    const outerSeat = registerMesh(new THREE.Mesh(outerSeatGeo, materials.matteBlack), 'SHL-05', 'fixed');
    outerSeat.position.set(ex, ey, rimZ - 0.1);
    partOptics.add(outerSeat);

    const greenCollarGeo = new THREE.TorusGeometry(4.75, 0.5, 10, 28);
    const greenCollar = registerMesh(new THREE.Mesh(greenCollarGeo, materials.greenEyeRingMat), 'SHL-05', 'fixed');
    greenCollar.position.set(ex, ey, rimZ + 0.3);
    partOptics.add(greenCollar);

    const eyeGeo = new THREE.SphereGeometry(5.2, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.58);
    eyeGeo.rotateX(Math.PI / 2);
    const eyeMesh = registerMesh(new THREE.Mesh(eyeGeo, materials.greenEyeMat), 'SHL-05', 'fixed', false, false);
    eyeMesh.position.set(ex, ey, rimZ - 0.7);
    partOptics.add(eyeMesh);
  }

  // Lower-right glossy crimson jewel lens (Ø9.0 mm)
  const miniPodHolder = new THREE.Group();
  miniPodHolder.position.set(22.5, -34.5, 17.5);
  miniPodHolder.rotation.set(0.12, 0.28, -0.48);

  const miniRedGeo = new THREE.SphereGeometry(4.5, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.62);
  miniRedGeo.rotateX(Math.PI / 2);
  const miniRed = registerMesh(new THREE.Mesh(miniRedGeo, materials.miniRedEyeMat), 'SHL-05', 'fixed', false, false);
  miniRed.position.set(0, -1.8, 7.6);
  miniPodHolder.add(miniRed);
  partOptics.add(miniPodHolder);

  headPivot.add(partOptics);

  // =========================================================================
  // SHL-03: STANDARDIZED ANIME PROPORTION WING FRAMES (W = 164mm = 1.95D, Root = 46mm = 0.55D)
  //         + BODY-COLORED REAR SWEPT ANNULAR HALO COLLAR (Ø126mm = 1.50D)
  // Matches WechatIMG299_05906718.jpg: gentle +8° upward top straight edge, 34° straight lower diagonal,
  // deep inner chevron hugging sphere lower cheek, bold chamfered pearl-white/silver rim!
  // =========================================================================
  const partWingFrames = new THREE.Group();
  partWingFrames.name = 'SHL-03_Anime_Ratio_Wings_And_Rear_Halo';

  const wingLeftFrame = new THREE.Group();
  const wingRightFrame = new THREE.Group();
  const rearWingRing = new THREE.Group();
  rearWingRing.name = 'SHL-03_Rear_Annular_Halo_Collar';

  // Helper: Samples a buttery-smooth concave quadratic curve along the inner wing edge
  // so outer white frame, black gasket pocket, and inner red prism cell run 100% parallel
  // hugging the circular Ø42mm eye cavity (exact match to image_e90d0787.png!)
  const sampleQuadArc = (
    p0: [number, number],
    ctrl: [number, number],
    p2: [number, number],
    steps = 10,
  ): Array<[number, number]> => {
    const out: Array<[number, number]> = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const omt = 1 - t;
      out.push([
        omt * omt * p0[0] + 2 * omt * t * ctrl[0] + t * t * p2[0],
        omt * omt * p0[1] + 2 * omt * t * ctrl[1] + t * t * p2[1],
      ]);
    }
    return out;
  };

  // Standardized right-wing (+X) outer bezel: crisp straight outer edges + sleek concave '(' inner curve!
  const bezelInnerArc = sampleQuadArc([1.8, -18.6], [9.6, -2.5], [-1.2, 11.2], 10);
  const outerBezelPts: Array<[number, number]> = [
    [5.2, 17.8], // Upper-inner angled shoulder facet corner
    [50.0, 24.5], // Outer-Top sharp wingtip corner (gentle +8° straight upward sweep)
    [54.0, 17.5], // Outer wingtip crisp nose facet
    [51.5, 9.5], // Outer-Lower wingtip corner
    [9.2, -24.5], // Deep Lower-Inner sharp corner (dead-straight ~34° anime diagonal)
    ...bezelInnerArc, // Smooth concave '(' arc curving cleanly from lower horn to upper horn
  ];
  const outerBezelRadii = [
    1.6,
    3.2,
    2.6,
    2.6,
    1.6,
    0.8,
    ...new Array(Math.max(0, bezelInnerArc.length - 2)).fill(0.15),
    0.8,
  ];

  // Recessed matte-black gasket pocket offset uniformly inside the outer frame for a sleek anime white rim
  const pocketInnerArc = sampleQuadArc([3.6, -15.8], [11.6, -2.5], [0.9, 9.8], 10);
  const innerRecessPts: Array<[number, number]> = [
    [6.4, 14.9],
    [46.2, 20.1],
    [48.0, 12.6],
    [10.2, -18.4],
    ...pocketInnerArc,
  ];
  const innerRecessRadii = [
    1.0,
    1.9,
    1.9,
    1.0,
    0.6,
    ...new Array(Math.max(0, pocketInnerArc.length - 2)).fill(0.15),
    0.6,
  ];

  const wingFrameHolders: Array<{ side: -1 | 1; group: THREE.Group }> = [];
  const wingLensHolders: Array<{ side: -1 | 1; group: THREE.Group }> = [];

  const buildAngularWingFrame = (side: -1 | 1, targetGroup: THREE.Group) => {
    const holder = new THREE.Group();
    // Extends forward onto the front sphere cheek so the full concave curved inner white rim sits proud of the sphere
    holder.position.set(side * 27.5, 2.0, 20.6);
    holder.rotation.set(0.0, side * 0.18, 0.0);
    wingFrameHolders.push({ side, group: holder });

    // 1. Sleek Chamfered Pearl-White / Silver Front Wing Bezel Housing
    const bezelShape = createHardEdgedPolygonShape(outerBezelPts, outerBezelRadii);
    const bezelGeo = new THREE.ExtrudeGeometry(bezelShape, {
      depth: 11.5,
      bevelEnabled: true,
      bevelThickness: 1.6,
      bevelSize: 1.1,
      bevelSegments: 2,
      curveSegments: 12,
    });
    bezelGeo.translate(0, 0, -4.0);
    if (side === -1) bezelGeo.scale(-1, 1, 1);
    const bezelMesh = registerMesh(new THREE.Mesh(bezelGeo, materials.silverBezel), 'SHL-03', 'bezel');
    holder.add(bezelMesh);

    // 2. Solid Rear Shoulder Transition bridging forward-wrapped wing bezel seamlessly into rear halo collar
    const shoulderPts: Array<[number, number]> = [
      [6.2, 16.2],
      [44.5, 22.0],
      [45.5, 10.5],
      [10.2, -21.0],
      [6.6, -16.0],
      [7.8, -2.5],
    ];
    const shoulderShape = createHardEdgedPolygonShape(shoulderPts, [1.6, 2.4, 2.4, 1.8, 1.6, 1.8]);
    const shoulderGeo = new THREE.ExtrudeGeometry(shoulderShape, {
      depth: 25.0,
      bevelEnabled: true,
      bevelThickness: 1.8,
      bevelSize: 1.4,
      bevelSegments: 2,
      curveSegments: 10,
    });
    const pos = shoulderGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const z = pos.getZ(i);
      const t = THREE.MathUtils.clamp((z + 2) / 29.0, 0, 1);
      const taperX = 0.78 + 0.22 * t;
      const taperY = 0.72 + 0.28 * t;
      pos.setX(i, pos.getX(i) * taperX);
      pos.setY(i, pos.getY(i) * taperY);
    }
    shoulderGeo.translate(0, 0, -26.0);
    shoulderGeo.computeVertexNormals();
    if (side === -1) shoulderGeo.scale(-1, 1, 1);
    const shoulderMesh = registerMesh(new THREE.Mesh(shoulderGeo, materials.mainBodyGunmetal), 'SHL-03', 'body');
    holder.add(shoulderMesh);

    // 3. Matte-black sharp recessed gasket pocket backing the 3 red lens cells
    const pocketShape = createHardEdgedPolygonShape(innerRecessPts, innerRecessRadii);
    const pocketGeo = new THREE.ExtrudeGeometry(pocketShape, {
      depth: 2.2,
      bevelEnabled: false,
      curveSegments: 10,
    });
    pocketGeo.translate(0, 0, 7.6);
    if (side === -1) pocketGeo.scale(-1, 1, 1);
    const pocketMesh = registerMesh(new THREE.Mesh(pocketGeo, materials.matteBlack), 'SHL-03', 'fixed');
    holder.add(pocketMesh);

    targetGroup.add(holder);
  };

  buildAngularWingFrame(-1, wingLeftFrame);
  buildAngularWingFrame(1, wingRightFrame);

  // 4. Body-Colored Continuous Semicircular Rear Annular Halo Collar (Ø126mm = 1.50D)
  // Using 'body' role so in anime-navy mode it matches the dark indigo-purple swept fin seen behind both white wings!
  const rearHaloGeo = createRearAnnularHaloGeometry();
  const rearHaloMesh = registerMesh(new THREE.Mesh(rearHaloGeo, materials.mainBodyGunmetal), 'SHL-03', 'body');
  rearWingRing.add(rearHaloMesh);

  const rearGrooveGeo = createRearHaloAccentCurve();
  const rearGrooveMesh = registerMesh(new THREE.Mesh(rearGrooveGeo, materials.darkTrimGunmetal), 'SHL-03', 'trim', false, false);
  rearWingRing.add(rearGrooveMesh);

  // 4× Crisp Recessed Oval Fastener/Bolt Dimples evenly spaced on the upper saucer halo shelf!
  // Matches WechatIMG298_6fe33886.jpg (left, rear-left, rear-right, right)
  const dimpleAngles = [0.56, 1.24, Math.PI - 1.24, Math.PI - 0.56];
  dimpleAngles.forEach((theta) => {
    const u = (theta + 0.24) / (Math.PI + 0.48);
    const { rIn, rOutTop, yTopIn, yTopOut } = sampleRearHaloProfile(u);
    const rDimple = (rIn + rOutTop) * 0.56;
    const tLerp = (rDimple - rIn) / (rOutTop - rIn);
    const yDimple = THREE.MathUtils.lerp(yTopIn, yTopOut, tLerp) + 0.12;
    const slopeAngle = Math.atan2(yTopOut - yTopIn, rOutTop - rIn);

    const dimpleRingGeo = new THREE.TorusGeometry(2.15, 0.42, 8, 20);
    dimpleRingGeo.rotateX(Math.PI / 2);
    const dimpleRing = registerMesh(new THREE.Mesh(dimpleRingGeo, materials.darkTrimGunmetal), 'SHL-03', 'trim', false, false);
    dimpleRing.position.set(rDimple * Math.cos(theta), yDimple, -rDimple * Math.sin(theta));
    dimpleRing.rotation.order = 'YXZ';
    dimpleRing.rotation.set(slopeAngle, Math.PI / 2 - theta, 0.0);
    rearWingRing.add(dimpleRing);

    const dimpleCoreGeo = new THREE.CylinderGeometry(1.7, 1.7, 0.5, 16);
    const dimpleCore = registerMesh(new THREE.Mesh(dimpleCoreGeo, materials.matteBlack), 'SHL-03', 'fixed', false, false);
    dimpleCore.position.set(rDimple * Math.cos(theta), yDimple - 0.08, -rDimple * Math.sin(theta));
    dimpleCore.rotation.order = 'YXZ';
    dimpleCore.rotation.set(slopeAngle, Math.PI / 2 - theta, 0.0);
    rearWingRing.add(dimpleCore);
  });

  partWingFrames.add(wingLeftFrame);
  partWingFrames.add(wingRightFrame);
  partWingFrames.add(rearWingRing);
  headPivot.add(partWingFrames);

  // =========================================================================
  // SHL-04: 3 DISTINCT RED PRISM LENS CELLS (Exact Anime Area Ratio: 44% / 34% / 22%)
  // =========================================================================
  const partWingLenses = new THREE.Group();
  partWingLenses.name = 'SHL-04_Three_Cell_Prism_Wing_Lenses';

  const wingLeftLens = new THREE.Group();
  const wingRightLens = new THREE.Group();

  // Cell 1 (Innermost ~44% area: tall curved anime panel with smooth parallel concave inner arc!)
  const cell1InnerArc = sampleQuadArc([5.0, -14.7], [12.8, -2.5], [2.4, 9.2], 10);
  const cell1Pts: Array<[number, number]> = [
    [7.0, 13.6], // Angled upper-inner shoulder facet parallel to bezel
    [19.2, 15.3],
    [22.4, -7.2],
    [10.8, -16.8],
    ...cell1InnerArc,
  ];
  // Cell 2 (Middle ~34% area: bold tall slanted trapezoid)
  const cell2Pts: Array<[number, number]> = [
    [21.4, 15.6],
    [34.0, 17.4],
    [36.0, 3.2],
    [24.4, -5.8],
  ];
  // Cell 3 (Outer wingtip ~22% area: sturdy balanced rounded-trapezoid tip)
  const cell3Pts: Array<[number, number]> = [
    [36.0, 17.7],
    [46.0, 19.0],
    [46.6, 12.1],
    [38.0, 4.9],
  ];

  const buildThreeCellWingLenses = (side: -1 | 1, targetGroup: THREE.Group) => {
    const holder = new THREE.Group();
    holder.position.set(side * 27.5, 2.0, 20.6);
    holder.rotation.set(0.0, side * 0.18, 0.0);
    wingLensHolders.push({ side, group: holder });

    const cellDefs: Array<{ pts: Array<[number, number]>; mat: THREE.Material }> = [
      { pts: cell1Pts, mat: materials.amberRedLensMat },
      { pts: cell2Pts, mat: materials.amberRedLensMat },
      { pts: cell3Pts, mat: materials.deepRubyTipMat },
    ];

    cellDefs.forEach(({ pts, mat }, idx) => {
      const radii =
        idx === 0
          ? [0.9, 1.0, 1.0, 0.9, 0.5, ...new Array(Math.max(0, cell1InnerArc.length - 2)).fill(0.12), 0.5]
          : pts.map(() => 1.0);
      const shape = createHardEdgedPolygonShape(pts, radii);
      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: 2.6,
        bevelEnabled: true,
        bevelThickness: 0.8,
        bevelSize: 0.6,
        bevelSegments: 2,
        curveSegments: 8,
      });
      normalizeShapeUVs(geo);
      geo.translate(0, 0, 8.2);
      if (side === -1) geo.scale(-1, 1, 1);
      const mesh = registerMesh(new THREE.Mesh(geo, mat), 'SHL-04', 'wingLens', false, false);
      holder.add(mesh);
    });

    targetGroup.add(holder);
  };

  buildThreeCellWingLenses(-1, wingLeftLens);
  buildThreeCellWingLenses(1, wingRightLens);
  partWingLenses.add(wingLeftLens);
  partWingLenses.add(wingRightLens);
  headPivot.add(partWingLenses);

  // =========================================================================
  // Part Registry & Smooth Exploded View Offsets
  // =========================================================================
  const parts: Record<PartId, THREE.Group> = {
    'SHL-01': partFrontShell,
    'SHL-02': partRearShell,
    'SHL-03': partWingFrames,
    'SHL-04': partWingLenses,
    'SHL-05': partOptics,
    'SHL-06': partBaseNeck,
  };

  const restPositions: Record<PartId, THREE.Vector3> = {
    'SHL-01': partFrontShell.position.clone(),
    'SHL-02': partRearShell.position.clone(),
    'SHL-03': partWingFrames.position.clone(),
    'SHL-04': partWingLenses.position.clone(),
    'SHL-05': partOptics.position.clone(),
    'SHL-06': partBaseNeck.position.clone(),
  };

  const explodeOffsets: Record<PartId, THREE.Vector3> = {
    'SHL-01': new THREE.Vector3(0, 0, 24),
    'SHL-02': new THREE.Vector3(0, 0, -28),
    'SHL-03': new THREE.Vector3(0, 4, 0),
    'SHL-04': new THREE.Vector3(0, 4, 24),
    'SHL-05': new THREE.Vector3(0, 0, 54),
    'SHL-06': new THREE.Vector3(0, -34, 0),
  };

  // =========================================================================
  // 3D Spatial Dimension Overlay (Official 150 × 130 mm)
  // =========================================================================
  const dimensionGroup = new THREE.Group();
  dimensionGroup.name = 'CAD_Shell_Dimension_Overlay';
  root.add(dimensionGroup);

  const clearGroup = (grp: THREE.Group) => {
    while (grp.children.length > 0) {
      const child = grp.children[0];
      grp.remove(child);
      if ((child as THREE.LineSegments).geometry) {
        (child as THREE.LineSegments).geometry.dispose();
      }
      if ((child as THREE.Sprite).material) {
        const mat = (child as THREE.Sprite).material as THREE.SpriteMaterial;
        mat.map?.dispose();
        mat.dispose();
      }
    }
  };

  const applyProportions = (
    headScale: number,
    wingScale: number,
    wingLengthScale = 1.0,
    wingWidthScale = 1.0,
    wingHeightScale = 1.0,
  ) => {
    const hs = Math.min(1.3, Math.max(0.85, headScale));
    const ws = Math.min(1.15, Math.max(0.65, wingScale));
    const wl = Math.min(1.4, Math.max(0.65, wingLengthScale));
    const ww = Math.min(1.4, Math.max(0.65, wingWidthScale));
    const wh = Math.min(1.4, Math.max(0.65, wingHeightScale));
    const effLen = ws * wl;
    const effWid = ws * ww;
    const effHei = ws * wh;
    const haloXZ = 0.65 * hs + 0.35 * ws;
    const haloY = 0.5 * hs + 0.5 * effHei;
    const haloZ = haloXZ * (0.85 + 0.15 * ww);

    // Keep sphere seated firmly into the top of the cylindrical neck column (Y=40mm)
    headPivot.position.y = 40.0 + SPHERE_R * hs;

    partFrontShell.scale.setScalar(hs);
    partRearShell.scale.setScalar(hs);
    partOptics.scale.setScalar(hs);

    // Anchor wing inner roots onto the forward sphere cheek (X=length, Y=height, Z=width)
    wingFrameHolders.forEach(({ side, group }) => {
      group.position.set(side * 27.5 * hs, 2.0 * hs, 20.6 * hs);
      group.scale.set(effLen, effHei, effWid);
    });
    wingLensHolders.forEach(({ side, group }) => {
      group.position.set(side * 27.5 * hs, 2.0 * hs, 20.6 * hs);
      group.scale.set(effLen, effHei, effWid);
    });

    rearWingRing.scale.set(haloXZ, haloY, haloZ);
  };

  const updateDimensionOverlay = (
    scaleFactor: number,
    visible: boolean,
    headScale = 1.0,
    wingScale = 1.0,
    wingLengthScale = 1.0,
    wingWidthScale = 1.0,
    wingHeightScale = 1.0,
  ) => {
    dimensionGroup.visible = visible;
    if (!visible) return;
    clearGroup(dimensionGroup);

    const hs = Math.min(1.3, Math.max(0.85, headScale));
    const ws = Math.min(1.15, Math.max(0.65, wingScale));
    const wl = Math.min(1.4, Math.max(0.65, wingLengthScale));
    const ww = Math.min(1.4, Math.max(0.65, wingWidthScale));
    const wh = Math.min(1.4, Math.max(0.65, wingHeightScale));
    const effLen = ws * wl;
    const effHei = ws * wh;
    const haloXZ = 0.65 * hs + 0.35 * ws;
    const haloZ = haloXZ * (0.85 + 0.15 * ww);
    const wingHalf = 29.0 * hs + 53.1 * effLen;
    const topY = 40.0 + 84.0 * hs;
    const centerY = 40.0 + 42.0 * hs;
    const frontZ = 42.0 * hs;
    const rearZ = -63.0 * haloZ;
    const wingRootH = Math.round(46.0 * effHei * scaleFactor * 10) / 10;

    const w = Math.round(wingHalf * 2 * scaleFactor * 10) / 10;
    const h = Math.round(topY * scaleFactor * 10) / 10;
    const sphereD = Math.round(84 * hs * scaleFactor * 10) / 10;
    const baseD = Math.round(92 * scaleFactor * 10) / 10;
    const ratio = (w / Math.max(1, sphereD)).toFixed(2);

    // Dynamic Wingspan Width
    addDimensionLine(
      dimensionGroup,
      new THREE.Vector3(-wingHalf, topY + 14, 0),
      new THREE.Vector3(wingHalf, topY + 14, 0),
      new THREE.Vector3(0, 1, 0),
      `翼展 ${w} / 根高 ${wingRootH}`,
      0x38bdf8,
    );

    // Dynamic Total Height
    const hLineX = Math.max(wingHalf, 54) + 16;
    addDimensionLine(
      dimensionGroup,
      new THREE.Vector3(hLineX, 0, 0),
      new THREE.Vector3(hLineX, topY, 0),
      new THREE.Vector3(1, 0, 0),
      `总高 H ${h} mm`,
      0x38bdf8,
    );

    // Dynamic Sphere Diameter + Rear Halo Ring Depth
    const dLineX = -(Math.max(wingHalf, 54) + 14);
    addDimensionLine(
      dimensionGroup,
      new THREE.Vector3(dLineX, centerY, rearZ),
      new THREE.Vector3(dLineX, centerY, frontZ),
      new THREE.Vector3(-1, 0, 0),
      `球径 Ø${sphereD} / 后环`,
      0x94a3b8,
    );

    // Compact Tapered Pedestal Base Diameter (fixed to car dashboard footprint)
    addDimensionLine(
      dimensionGroup,
      new THREE.Vector3(-46, 2, 62),
      new THREE.Vector3(46, 2, 62),
      new THREE.Vector3(0, 0, 1),
      `底座 Ø${baseD} mm`,
      0xf59e0b,
    );
  };

  // =========================================================================
  // Optic Light Preview Animation
  // =========================================================================
  const updateOpticLights = (timeSec: number, mode: OpticMode) => {
    if (mode === 'off') {
      materials.amberRedLensMat.emissiveIntensity = 0.08;
      materials.deepRubyTipMat.emissiveIntensity = 0.05;
      materials.animeRedLensMat.emissiveIntensity = 0.08;
      materials.greenEyeMat.emissiveIntensity = 0.08;
      materials.miniRedEyeMat.emissiveIntensity = 0.06;
      materials.baseRubyInlayMat.emissiveIntensity = 0.04;
      return;
    }

    const pulse = 0.5 + 0.5 * Math.sin(timeSec * (mode === 'boost' ? 6.0 : 2.2));
    if (mode === 'boost') {
      materials.amberRedLensMat.emissiveIntensity = 1.9 + pulse * 0.7;
      materials.deepRubyTipMat.emissiveIntensity = 1.1 + pulse * 0.45;
      materials.animeRedLensMat.emissiveIntensity = 1.85 + pulse * 0.6;
      materials.greenEyeMat.emissiveIntensity = 2.0 + pulse * 0.6;
      materials.miniRedEyeMat.emissiveIntensity = 1.8 + pulse * 0.5;
      materials.baseRubyInlayMat.emissiveIntensity = 0.65 + pulse * 0.25;
    } else {
      materials.amberRedLensMat.emissiveIntensity = 1.4 + pulse * 0.22;
      materials.deepRubyTipMat.emissiveIntensity = 0.75 + pulse * 0.15;
      materials.animeRedLensMat.emissiveIntensity = 1.35 + pulse * 0.2;
      materials.greenEyeMat.emissiveIntensity = 1.65 + pulse * 0.25;
      materials.miniRedEyeMat.emissiveIntensity = 1.2 + pulse * 0.2;
      materials.baseRubyInlayMat.emissiveIntensity = 0.35 + pulse * 0.1;
    }
  };

  // =========================================================================
  // Finish Switcher: Official Gunmetal / Anime Indigo-Navy / Clay Prototype / X-Ray
  // =========================================================================
  const tempHighlightMaterials: THREE.Material[] = [];

  const clearTempHighlightMaterials = () => {
    while (tempHighlightMaterials.length > 0) {
      tempHighlightMaterials.pop()?.dispose();
    }
  };

  const applyFinish = (finish: RenderFinish, highlightedPart: PartId | null) => {
    clearTempHighlightMaterials();
    originalMaterials.forEach((origMat, mesh) => {
      const partId = mesh.userData.partId as PartId | undefined;
      const isHighlighted = highlightedPart !== null && partId === highlightedPart;

      if (finish === 'prototype') {
        const isAccent = partId === 'SHL-04' || partId === 'SHL-05' || partId === 'SHL-06';
        mesh.material = isAccent ? materials.prototypeAccent : materials.prototypeClay;
      } else if (finish === 'xray') {
        const isLens = partId === 'SHL-04' || partId === 'SHL-05';
        mesh.material = isLens ? materials.xrayAccent : materials.xrayShell;
      } else if (finish === 'anime-navy') {
        if (bodyRoleMeshes.has(mesh)) {
          mesh.material = materials.mainBodyNavy;
        } else if (trimRoleMeshes.has(mesh)) {
          mesh.material = materials.darkTrimNavy;
        } else if (bezelRoleMeshes.has(mesh)) {
          mesh.material = materials.pearlWhiteBezel;
        } else if (collarBaseRoleMeshes.has(mesh)) {
          mesh.material = materials.satinBlackBase;
        } else if (wingLensRoleMeshes.has(mesh)) {
          mesh.material = materials.animeRedLensMat;
        } else {
          mesh.material = origMat;
        }
      } else {
        // Default: Official Metallic Gunmetal
        mesh.material = origMat;
      }

      if (isHighlighted && mesh.material instanceof THREE.MeshStandardMaterial) {
        const cloned = mesh.material.clone();
        cloned.emissive = new THREE.Color(0x0ea5e9);
        cloned.emissiveIntensity = 0.34;
        tempHighlightMaterials.push(cloned);
        mesh.material = cloned;
      }
    });
  };

  const dispose = () => {
    clearTempHighlightMaterials();
    root.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.InstancedMesh) {
        obj.geometry.dispose();
      }
    });
    clearGroup(dimensionGroup);
    Object.values(materials).forEach((m) => m.dispose());
    grainBump.dispose();
    amberRedTex.dispose();
    deepRubyTex.dispose();
  };

  return {
    root,
    headPivot,
    parts,
    restPositions,
    explodeOffsets,
    wingLeftFrame,
    wingRightFrame,
    rearWingRing,
    wingLeftLens,
    wingRightLens,
    materials,
    originalMaterials,
    bodyRoleMeshes,
    trimRoleMeshes,
    bezelRoleMeshes,
    collarBaseRoleMeshes,
    wingLensRoleMeshes,
    dimensionGroup,
    updateOpticLights,
    applyFinish,
    applyProportions,
    updateDimensionOverlay,
    dispose,
  };
}
