export type ScalePresetId = 'compact-85' | 'standard-100' | 'suv-115';
export type OpticMode = 'normal' | 'boost' | 'off';
export type RenderFinish = 'gunmetal' | 'anime-navy' | 'prototype' | 'xray';

export interface ParametricConfig {
  scalePreset: ScalePresetId;
  scaleFactor: number;
  headScale: number; // 0.85 - 1.30 (manual spherical head multiplier)
  wingScale: number; // 0.65 - 1.15 (manual uniform twin wing multiplier)
  wingLengthScale: number; // 0.65 - 1.40 (manual wing X-axis span/length multiplier)
  wingWidthScale: number; // 0.65 - 1.40 (manual wing Z-axis depth/width multiplier)
  wingHeightScale: number; // 0.65 - 1.40 (manual wing Y-axis height multiplier)
  wallThicknessMm: number; // 2.0 - 3.5 mm
  clearanceMm: number; // 0.15 - 0.35 mm
  opticMode: OpticMode;
  finish: RenderFinish;
}

export interface ScalePresetInfo {
  id: ScalePresetId;
  label: string;
  shortLabel: string;
  factor: number;
  carType: string;
  note: string;
}

export const SCALE_PRESETS: ScalePresetInfo[] = [
  {
    id: 'compact-85',
    label: '紧凑轿车适配（85% 比例）',
    shortLabel: '85% 紧凑车',
    factor: 0.85,
    carType: '思域 / 高尔夫 / Model 3 等低仪表台车型',
    note: '全宽 139.4 mm × 全高 105.4 mm，球径 Ø71.4 mm，适合前挡倾角较大的运动轿车。',
  },
  {
    id: 'standard-100',
    label: '原著动画规范 1:1 比例（164×124mm）',
    shortLabel: '100% 动画标准',
    factor: 1.0,
    carType: '主流三厢轿车 / 跨界车 / 家用 SUV',
    note: '严格按原著动画正视图比例规范：球径 Ø84 mm (1.00D) · 双翼展 164 mm (1.95D) · 四眼黑底 Ø42 mm (0.50D) · 紧凑锥台底座 Ø92 mm (1.10D)。',
  },
  {
    id: 'suv-115',
    label: '宽体 SUV 展示版（115% 比例）',
    shortLabel: '115% 宽体 SUV',
    factor: 1.15,
    carType: '中大型 SUV / MPV / 宽深中控台',
    note: '全宽 188.6 mm × 全高 142.6 mm，球径 Ø96.6 mm，宽大中控台更具气场。',
  },
];

export type PartId =
  | 'SHL-01'
  | 'SHL-02'
  | 'SHL-03'
  | 'SHL-04'
  | 'SHL-05'
  | 'SHL-06';

export interface PrintablePartSpec {
  id: PartId;
  name: string;
  enName: string;
  category: '主球外壳' | '双翼外壳' | '透明灯罩' | '底座外壳';
  quantity: number;
  /** Base 1:1 bounding dimensions in millimeters (Standardized Original Anime Proportions) */
  baseDimsMm: { w: number; d: number; h: number };
  baseWeightGrams: number;
  basePrintMinutes: number;
  recommendedMaterial: string;
  colorHint: string;
  layerHeightMm: string;
  infillPct: string;
  supportRequired: string;
  printOrientation: string;
  assemblyMethod: string;
  notes: string;
}

/**
 * Standardized 1:1 Baseline Dimensions (mm) measured directly from the original Future GPX Cyber Formula
 * anime reference frame (WechatIMG299_05906718.jpg), anchored to Sphere Diameter D = 84.0 mm (1.00D):
 *  - Wingspan W: 164.0 mm (1.95D) — gentle +8° top rake, crisp 34° bottom diagonal, deep 46mm root hugging sphere
 *  - Rear Swept Collar Ring: Ø126.0 mm (1.50D) — body-colored halo rising cleanly behind wing shoulders
 *  - Front Eye Dish: Ø42.0 mm (0.50D), 4× emerald eyes Ø10.4 mm (0.25× dish), 2×2 pitch 17.6 mm
 *  - Lower-Right Mini Sensor Pod: 15×17 mm housing, Ø9.0 mm crimson jewel lens at 4:30
 *  - Neck Column: Ø46 mm × H15 mm | Tapered Pedestal Base: Ø56→Ø92 mm (1.10D) × H26 mm
 *  - Total Height H: 124.0 mm (1.48D) — low center of gravity ideal for daily car dashboards
 */
export const BASE_DIMENSIONS_MM = {
  // Standardized Original Anime 1:1 Envelope
  totalWingspan: 164.0, // 1.95D (Ø84 sphere + 40mm each side)
  sphereDiameter: 84.0, // 1.00D anchor reference diameter
  totalDepth: 108.0, // Head front bezel to rear swept annular halo ring outer rim
  totalHeight: 124.0, // 1.48D compact balanced anime height (Y: 0..124)

  // Front Circular Recessed Face & 4 Emerald-Green Eyes
  faceBezelOuterDia: 48.0, // Clean chamfered spherical rim (0.57D)
  faceRecessInnerDia: 42.0, // Exact 0.50D matte-black dish
  faceRecessDepth: 9.0,
  greenEyeDia: 10.4, // Exact 0.25× inner dish diameter
  greenEyePitch: 17.6, // Balanced 2×2 square pitch (~0.42× dish)

  // Upper Crown Twin Oval Sensor Blisters
  crownDomeDia: 16.5,

  // Standardized Heroic Angular Side Wings + Rear Swept Collar Ring (SHL-03 & SHL-04)
  wingProtrusionEach: 40.0, // 84 + 40*2 = 164 mm total wingspan
  wingRootHeight: 46.0, // 0.55D deep anime wing root hugging sphere lower cheek
  wingTopAngleDeg: 8.0, // Gentle straight upward sweep angle
  wingBottomAngleDeg: 34.0, // Crisp straight diagonal underside bevel
  wingDepth: 60.0, // Front wing bezel sweeping continuously into rear annular collar
  rearRingOuterDia: 126.0, // 1.50D swept body-colored collar behind wings
  rearRingThickness: 17.0, // Sturdy beveled halo collar height
  wingLensWidth: 38.5,
  wingLensHeight: 36.0,

  // Lower-Right Asymmetrical Red Jewel Sensor Pod
  chinPodWidth: 15.0,
  chinPodHeight: 17.0,
  chinPodLensDia: 9.0,

  // Anime Cylindrical Neck & Compact Tapered Pedestal Base (SHL-06)
  neckOuterDia: 46.0, // 0.55D sleek dark-trimmed mechanical neck
  neckVisibleHeight: 15.0, // Clean visible neck column below sphere
  baseBottomDia: 92.0, // 1.10D stable tapered collar pedestal (anime silhouette + car stability)
  baseTopDia: 56.0,
  baseRingHeight: 26.0,
  basePadRecessDepth: 2.5,

  // Hollow Shell Interior
  hollowSphereInnerDia: 79.0, // at default 2.5mm wall thickness
};

export const PRINTABLE_PARTS: PrintablePartSpec[] = [
  {
    id: 'SHL-01',
    name: '主球体前壳（含眉线刻度槽与黑底眼框）',
    enName: 'Front Spherical Shell & Brow Rib Groove',
    category: '主球外壳',
    quantity: 1,
    baseDimsMm: { w: 84, d: 45, h: 84 },
    baseWeightGrams: 44,
    basePrintMinutes: 84,
    recommendedMaterial: '蓝紫/枪灰 ASA 或 耐温 PETG',
    colorHint: '动漫靛蓝紫（#3E4670）/ 金属枪灰',
    layerHeightMm: '0.12 mm（曲面精细）',
    infillPct: '20% 陀螺仪（纯壳体壁厚）',
    supportRequired: '内部及正面眼口需树状支撑',
    printOrientation: '中分拼接面朝下平放热床',
    assemblyMethod: '子母止口对位 + 内部隐藏 4× M3 螺丝',
    notes: '按原著规范正面比例：圆润大球面直接内凹 Ø42mm (0.50D) 黑色眼腔，上方设 9 道弧形眉线刻度凹槽，球壳内部完全中空。',
  },
  {
    id: 'SHL-02',
    name: '主球体后壳（含双顶盖与右下小红眼舱）',
    enName: 'Rear Spherical Shell & Lower-Right Pod',
    category: '主球外壳',
    quantity: 1,
    baseDimsMm: { w: 84, d: 45, h: 86 },
    baseWeightGrams: 43,
    basePrintMinutes: 82,
    recommendedMaterial: '蓝紫/枪灰 ASA 或 耐温 PETG',
    colorHint: '动漫靛蓝紫（#3E4670）/ 金属枪灰',
    layerHeightMm: '0.12 mm（曲面精细）',
    infillPct: '20% 陀螺仪',
    supportRequired: '内部少量树状支撑',
    printOrientation: '中分拼接面朝下平放热床',
    assemblyMethod: '与 SHL-01 对半扣合，后半周留环状后翼卡槽',
    notes: '顶部左右对称嵌入双椭圆形传感盖（Ø16.5mm），右下角 4:30 方向整合圆润硬朗五边形小红眼舱壳体。',
  },
  {
    id: 'SHL-03',
    name: '原著比例加厚双翼框与背面环状后翼环',
    enName: 'Anime-Ratio Wing Bezels & Rear Halo Collar',
    category: '双翼外壳',
    quantity: 3,
    baseDimsMm: { w: 164, d: 72, h: 52 },
    baseWeightGrams: 50,
    basePrintMinutes: 90,
    recommendedMaterial: '珍珠白/亮银 ASA 或 耐温 PETG',
    colorHint: '厚实珍珠白前翼框 + 与主体同色背面环状后翼',
    layerHeightMm: '0.12 mm',
    infillPct: '25%',
    supportRequired: '后环平放打印几乎免支撑，前框仅内侧少量支撑',
    printOrientation: '背面环状后翼平放底面朝下；左右翼框平直面朝下',
    assemblyMethod: '左右加厚白框与背面 Ø126mm 环状后翼对接锁紧',
    notes: '按动画规范翼展 1.95D（164 mm）、翼根深 46 mm、上缘微仰 8°、下缘干脆 34° 斜切，背面为与主球同色的 Ø126 mm 连续半圆环状翼领。',
  },
  {
    id: 'SHL-04',
    name: '三段式红棱镜灯罩（44% / 34% / 22% 比例）',
    enName: '3-Cell Anime Proportion Red Wing Lenses',
    category: '透明灯罩',
    quantity: 2,
    baseDimsMm: { w: 39, d: 10, h: 36 },
    baseWeightGrams: 14,
    basePrintMinutes: 30,
    recommendedMaterial: '透明红光敏树脂 或 透明红 PETG',
    colorHint: '原著正红透亮（官方模式可切换红橙竖纹）',
    layerHeightMm: '0.05 mm（光固化强烈推荐）',
    infillPct: '100% 实心',
    supportRequired: '背面边缘细支撑',
    printOrientation: '棱镜正面朝上 45° 倾斜打印',
    assemblyMethod: '正面精准嵌入 SHL-03 厚实翼框卡槽内',
    notes: '按原著重划三格面积比例：内格宽大包覆球面（44%）、中格笔直梯形（34%）、外尖饱满收口（22%），两道直隔筋清晰锐利。',
  },
  {
    id: 'SHL-05',
    name: '正面四眼翠绿镜片与右下小红珠组',
    enName: '4-Eye Emerald Lens Plate & Chin Jewel',
    category: '透明灯罩',
    quantity: 1,
    baseDimsMm: { w: 42, d: 11, h: 42 },
    baseWeightGrams: 10,
    basePrintMinutes: 24,
    recommendedMaterial: '哑光黑底板 + 翠绿/深红透明树脂（或成品半圆珠）',
    colorHint: '哑光黑圆底 + 4×翠绿眼 + 1×小红珠',
    layerHeightMm: '0.05 mm（镜片）/ 0.16 mm（底板）',
    infillPct: '100%',
    supportRequired: '无需支撑',
    printOrientation: '底板平放；绿眼与红珠可用 Ø10.5/9mm 亚克力半圆珠替代',
    assemblyMethod: '从 SHL-01 内侧卡入定位槽，正面齐平无胶痕',
    notes: '严格规范 4 眼尺寸与留白：黑底 Ø42mm 内配 4 颗 Ø10.4mm（0.25× 内径）翠绿球镜，2×2 中心距 17.6mm，右下红珠 Ø9.0mm。',
  },
  {
    id: 'SHL-06',
    name: '机械颈柱与紧凑锥台底座',
    enName: 'Anime Neck Column & Tapered Collar Base',
    category: '底座外壳',
    quantity: 1,
    baseDimsMm: { w: 92, d: 92, h: 41 },
    baseWeightGrams: 48,
    basePrintMinutes: 78,
    recommendedMaterial: '珍珠白/枪灰 ASA + 深灰颈柱',
    colorHint: '动画版白锥台+深灰颈 / 官方版全枪灰底座',
    layerHeightMm: '0.16 mm',
    infillPct: '30%（低重心稳固不晃）',
    supportRequired: '底部垂直细节免支撑（直出）',
    printOrientation: 'Ø92mm 底面朝下直接平放热床',
    assemblyMethod: '顶部球窝阻尼结构承托主球，可手动微调朝向角度',
    notes: '按原著规范颈柱与底台比例（颈 Ø46×H15mm、锥台 Ø56→Ø92×H26mm），视觉更精干协调，同时宽于球体保证日常车内急刹稳固。',
  },
];

export interface BomItem {
  code: string;
  name: string;
  spec: string;
  qty: string;
  stage: '打印耗材' | '外壳组装与涂装' | '装车固定';
  purpose: string;
  estPriceCny: string;
}

export const SHELL_BOM: BomItem[] = [
  {
    code: 'MAT-01',
    name: '耐高温外壳打印耗材（枪灰 / 亮银）',
    spec: 'ASA 或 耐温 PETG（1.75mm）',
    qty: '总计约 240g（含支撑）',
    stage: '打印耗材',
    purpose: '车内夏季中控台可达 75–85°C，外壳务必使用 ASA/PETG，严禁普通 PLA',
    estPriceCny: '¥38',
  },
  {
    code: 'MAT-02',
    name: '双翼透明红橙灯罩 & 四绿眼光学件',
    spec: '透明红光敏树脂（双翼）+ Ø10.4mm 绿半圆珠×4 + Ø9mm 红珠×1',
    qty: '1 套',
    stage: '打印耗材',
    purpose: '光固化红罩透光度与横向棱镜纹最锐利；四绿眼与右下红眼用成品亚克力半圆珠质感极佳',
    estPriceCny: '¥24',
  },
  {
    code: 'FIN-01',
    name: '隐藏式壳体连接紧固件',
    spec: 'M3×6 热熔螺母 ×6 + M3×8 内六角螺丝 ×6',
    qty: '1 套',
    stage: '外壳组装与涂装',
    purpose: '前后球壳内部紧固与底座锁紧，随时可无损拆开进行二期扩展',
    estPriceCny: '¥8',
  },
  {
    code: 'FIN-02',
    name: '水砂打磨与车规金属漆套装',
    spec: '240/400/800 目水砂 + 枪灰金属漆 + 亮银漆 + 半光清漆',
    qty: '1 套',
    stage: '外壳组装与涂装',
    purpose: '还原官方 1/1 Super Asurada 细颗粒枪灰金属质感与亮银锐利翼框',
    estPriceCny: '¥42',
  },
  {
    code: 'FIN-03',
    name: '灯罩背衬高亮反光贴膜（纯外壳提亮）',
    spec: '银色/金色电镀反光贴纸（贴于双翼红罩与四绿眼背面）',
    qty: '1 张',
    stage: '外壳组装与涂装',
    purpose: '纯外壳不通电时，让红橙翼罩内两格呈现金色暖亮、外格深红的自然反光层次',
    estPriceCny: '¥6',
  },
  {
    code: 'CAR-01',
    name: '中控台耐高温无损固定垫',
    spec: '3M VHB 5952F（耐温 120°C）或 Ø86×2.5mm 汽车 PU 防滑垫',
    qty: '1 套',
    stage: '装车固定',
    purpose: '嵌入 SHL-06 Ø92mm 紧凑锥台底座底槽，稳固抗急刹且拆下零残胶',
    estPriceCny: '¥15',
  },
];

export interface ComputedSpec {
  config: ParametricConfig;
  dims: {
    totalWingspan: number;
    sphereDiameter: number;
    totalDepth: number;
    totalHeight: number;
    faceBezelOuterDia: number;
    faceRecessInnerDia: number;
    greenEyeDia: number;
    greenEyePitch: number;
    crownDomeDia: number;
    wingProtrusionEach: number;
    wingRootHeight: number;
    wingDepth: number;
    rearRingOuterDia: number;
    rearRingThickness: number;
    wingLensWidth: number;
    wingLensHeight: number;
    chinPodLensDia: number;
    neckOuterDia: number;
    neckVisibleHeight: number;
    baseBottomDia: number;
    baseTopDia: number;
    baseRingHeight: number;
    hollowSphereInnerDia: number;
    wingToHeadRatio: number;
  };
  parts: Array<
    PrintablePartSpec & {
      dimsMm: { w: number; d: number; h: number };
      weightGrams: number;
      printMinutes: number;
      fitClearanceNote: string;
    }
  >;
  totals: {
    partCount: number;
    totalWeightGrams: number;
    totalPrintHours: number;
    minPrinterBedMm: number;
  };
}

function round1(val: number): number {
  return Math.round(val * 10) / 10;
}

export function computeAsuradaSpec(config: ParametricConfig): ComputedSpec {
  const s = config.scaleFactor;
  const hs = Math.min(1.3, Math.max(0.85, config.headScale ?? 1.0));
  const ws = Math.min(1.15, Math.max(0.65, config.wingScale ?? 1.0));
  const wl = Math.min(1.4, Math.max(0.65, config.wingLengthScale ?? 1.0));
  const ww = Math.min(1.4, Math.max(0.65, config.wingWidthScale ?? 1.0));
  const wh = Math.min(1.4, Math.max(0.65, config.wingHeightScale ?? 1.0));
  const effWingLen = ws * wl;
  const effWingWid = ws * ww;
  const effWingHei = ws * wh;
  const haloXZ = 0.65 * hs + 0.35 * ws;
  const haloY = 0.5 * hs + 0.5 * effWingHei;
  const haloZ = haloXZ * (0.85 + 0.15 * ww);
  const wallRatio = config.wallThicknessMm / 2.5;

  const sphereDiameter = round1(BASE_DIMENSIONS_MM.sphereDiameter * s * hs);
  const wingTipHalfMm = (29.0 * hs + 53.1 * effWingLen) * s;
  const totalWingspan = round1(wingTipHalfMm * 2);
  const wingProtrusionEach = round1(Math.max(0, (totalWingspan - sphereDiameter) * 0.5));
  const baseTopY = BASE_DIMENSIONS_MM.baseRingHeight + BASE_DIMENSIONS_MM.neckVisibleHeight - 1.0; // ~40mm neck seat
  const totalHeight = round1((baseTopY + BASE_DIMENSIONS_MM.sphereDiameter * hs) * s);
  const rearRingOuterDia = round1(BASE_DIMENSIONS_MM.rearRingOuterDia * s * haloXZ);
  const rearRingThickness = round1(BASE_DIMENSIONS_MM.rearRingThickness * s * haloY);

  const dims = {
    totalWingspan,
    sphereDiameter,
    totalDepth: round1((BASE_DIMENSIONS_MM.sphereDiameter * 0.5 * hs + BASE_DIMENSIONS_MM.rearRingOuterDia * 0.5 * haloZ) * s),
    totalHeight,
    faceBezelOuterDia: round1(BASE_DIMENSIONS_MM.faceBezelOuterDia * s * hs),
    faceRecessInnerDia: round1(BASE_DIMENSIONS_MM.faceRecessInnerDia * s * hs),
    greenEyeDia: round1(BASE_DIMENSIONS_MM.greenEyeDia * s * hs),
    greenEyePitch: round1(BASE_DIMENSIONS_MM.greenEyePitch * s * hs),
    crownDomeDia: round1(BASE_DIMENSIONS_MM.crownDomeDia * s * hs),
    wingProtrusionEach,
    wingRootHeight: round1(BASE_DIMENSIONS_MM.wingRootHeight * s * effWingHei),
    wingDepth: round1(BASE_DIMENSIONS_MM.wingDepth * s * effWingWid),
    rearRingOuterDia,
    rearRingThickness,
    wingLensWidth: round1(BASE_DIMENSIONS_MM.wingLensWidth * s * effWingLen),
    wingLensHeight: round1(BASE_DIMENSIONS_MM.wingLensHeight * s * effWingHei),
    chinPodLensDia: round1(BASE_DIMENSIONS_MM.chinPodLensDia * s * hs),
    neckOuterDia: round1(BASE_DIMENSIONS_MM.neckOuterDia * s),
    neckVisibleHeight: round1(BASE_DIMENSIONS_MM.neckVisibleHeight * s),
    baseBottomDia: round1(BASE_DIMENSIONS_MM.baseBottomDia * s),
    baseTopDia: round1(BASE_DIMENSIONS_MM.baseTopDia * s),
    baseRingHeight: round1(BASE_DIMENSIONS_MM.baseRingHeight * s),
    hollowSphereInnerDia: round1(Math.max(40, sphereDiameter - config.wallThicknessMm * 2)),
    wingToHeadRatio: Math.round((totalWingspan / Math.max(1, sphereDiameter)) * 100) / 100,
  };

  const parts = PRINTABLE_PARTS.map((p) => {
    if (p.id === 'SHL-03') {
      const w = totalWingspan;
      const d = round1(p.baseDimsMm.d * s * Math.max(haloZ, effWingWid));
      const h = round1(p.baseDimsMm.h * s * effWingHei);
      const areaRatio = Math.pow(effWingLen * effWingHei * Math.pow(effWingWid, 0.5), 2 / 2.5) * s * s;
      return {
        ...p,
        dimsMm: { w, d, h },
        weightGrams: Math.round(p.baseWeightGrams * areaRatio * wallRatio),
        printMinutes: Math.round(p.basePrintMinutes * Math.pow(s * Math.cbrt(effWingLen * effWingWid * effWingHei), 1.75)),
        fitClearanceNote: `卡扣公差 ±${config.clearanceMm.toFixed(2)} mm`,
      };
    }
    if (p.id === 'SHL-04') {
      const w = round1(p.baseDimsMm.w * s * effWingLen);
      const d = round1(p.baseDimsMm.d * s * effWingWid);
      const h = round1(p.baseDimsMm.h * s * effWingHei);
      const volScale = s * Math.cbrt(effWingLen * effWingWid * effWingHei);
      return {
        ...p,
        dimsMm: { w, d, h },
        weightGrams: Math.round(p.baseWeightGrams * Math.pow(volScale, 2) * wallRatio),
        printMinutes: Math.round(p.basePrintMinutes * Math.pow(volScale, 1.75)),
        fitClearanceNote: `卡扣公差 ±${config.clearanceMm.toFixed(2)} mm`,
      };
    }
    const partScale =
      p.id === 'SHL-01' || p.id === 'SHL-02' || p.id === 'SHL-05' ? hs : 1.0;
    const effScale = s * partScale;
    const w = round1(p.baseDimsMm.w * effScale);
    const d = round1(p.baseDimsMm.d * effScale);
    const h = round1(p.baseDimsMm.h * effScale);
    const weightGrams = Math.round(p.baseWeightGrams * Math.pow(effScale, 2) * wallRatio);
    const printMinutes = Math.round(p.basePrintMinutes * Math.pow(effScale, 1.75));
    return {
      ...p,
      dimsMm: { w, d, h },
      weightGrams,
      printMinutes,
      fitClearanceNote: `卡扣公差 ±${config.clearanceMm.toFixed(2)} mm`,
    };
  });

  const totalWeightGrams = parts.reduce((acc, p) => acc + p.weightGrams, 0);
  const totalMinutes = parts.reduce((acc, p) => acc + p.printMinutes, 0);
  const maxPartDim = Math.max(dims.sphereDiameter, dims.baseBottomDia, dims.wingDepth * 1.4, dims.wingLensWidth * 1.6);

  return {
    config: {
      ...config,
      headScale: hs,
      wingScale: ws,
      wingLengthScale: wl,
      wingWidthScale: ww,
      wingHeightScale: wh,
    },
    dims,
    parts,
    totals: {
      partCount: parts.reduce((acc, p) => acc + p.quantity, 0),
      totalWeightGrams,
      totalPrintHours: round1(totalMinutes / 60),
      minPrinterBedMm: Math.ceil((maxPartDim + 24) / 10) * 10,
    },
  };
}

export interface CommunityTemplateRef {
  platform: string;
  title: string;
  authorOrQuery: string;
  licenseOrCost: string;
  highlights: string;
  searchUrl: string;
}

export const COMMUNITY_STL_TEMPLATES: CommunityTemplateRef[] = [
  {
    platform: 'Thingiverse（免费开源）',
    title: 'Super Asurada AKF-11 Mechanical Head（多版本 Ver5）',
    authorOrQuery: '作者 Willian_Tang · 搜索 "Super Asurada AKF-11 Mechanical head"',
    licenseOrCost: 'CC 开源免费 STL',
    highlights: '海外最经典的开源阿斯拉达机械头图纸，带环状后翼与分件壳体，可直接作为纯外壳打印，也预留了二期舵机与灯光扩展位。',
    searchUrl: 'https://www.thingiverse.com/search?q=Super+Asurada+AKF-11+Mechanical+head',
  },
  {
    platform: 'MakerWorld（拓竹社区）',
    title: 'Super Asurada 01 / Future GPX Cyber Formula Asurada Head',
    authorOrQuery: '搜索 "Super Asurada 01" 或 "Asurada Head"',
    licenseOrCost: '免费 3MF / STL',
    highlights: '针对拓竹 AMS 多色打印与 FDM 免支撑做了切片优化，自带球形阻尼底座与分色配置（Print Profiles），下载 3MF 即可直接打印。',
    searchUrl: 'https://makerworld.com/zh/search/models?keyword=Asurada+head',
  },
  {
    platform: 'Cults3D（精品模型）',
    title: 'Asurada Cyber Formula Head / Detail Kits',
    authorOrQuery: '搜索 "Asurada head" 或 "Asurada Cyber Formula"',
    licenseOrCost: '免费 / 少量付费 STL',
    highlights: '包含多款玩家魔改的硬朗双翼展示版、Cosplay 比例版与 Willian_Tang 衍生机械改件，适合参考细节拆件思路。',
    searchUrl: 'https://cults3d.com/en/search?q=Asurada+head',
  },
  {
    platform: 'Yeggi / B 站（聚合与国内开源）',
    title: '全网 STL 聚合检索 & 国内极客开源版',
    authorOrQuery: 'Yeggi 搜 "Asurada head" · B 站搜 "阿斯拉达 3D打印 STL"',
    licenseOrCost: '聚合免费索引',
    highlights: 'Yeggi 可一站聚合 Thingiverse / Printables / Cults3D 衍生模型；B 站不少 UP 主在简介或评论区分享带环状后翼的实车改装 STL。',
    searchUrl: 'https://www.yeggi.com/q/asurada+head/',
  },
];

