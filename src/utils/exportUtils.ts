import * as THREE from 'three';
import { STLExporter } from 'three/addons/exporters/STLExporter.js';
import {
  SCALE_PRESETS,
  SHELL_BOM,
  type ComputedSpec,
  type PartId,
} from '../data/asuradaSpec';
import { buildAsuradaModel } from '../three/asuradaGeometry';

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Exports a slicer-ready binary STL in exact millimeters (mm), rotated to Z-up with bottom at Z = 0.
 */
export function exportAsuradaSTL(
  scaleFactor: number,
  partId: PartId | 'ALL',
  headScale = 1.0,
  wingScale = 1.0,
  wingLengthScale = 1.0,
  wingWidthScale = 1.0,
  wingHeightScale = 1.0,
): void {
  const rig = buildAsuradaModel(true, 1);
  rig.applyProportions(headScale, wingScale, wingLengthScale, wingWidthScale, wingHeightScale);
  rig.root.updateMatrixWorld(true);
  const exporter = new STLExporter();

  const exportRoot = new THREE.Group();
  let sourceObj: THREE.Object3D;

  if (partId === 'ALL') {
    rig.dimensionGroup.visible = false;
    sourceObj = rig.root.clone(true);
  } else {
    rig.root.updateMatrixWorld(true);
    const partGroup = rig.parts[partId];
    const clonedPart = partGroup.clone(true);
    clonedPart.applyMatrix4(partGroup.matrixWorld);
    sourceObj = clonedPart;
  }

  const toRemove: THREE.Object3D[] = [];
  sourceObj.traverse((obj) => {
    if (obj instanceof THREE.Line || obj instanceof THREE.Sprite) {
      toRemove.push(obj);
    }
  });
  toRemove.forEach((obj) => obj.parent?.remove(obj));

  sourceObj.scale.multiplyScalar(scaleFactor);
  sourceObj.rotation.x += Math.PI / 2;
  exportRoot.add(sourceObj);
  exportRoot.updateMatrixWorld(true);

  const bbox = new THREE.Box3().setFromObject(exportRoot);
  if (isFinite(bbox.min.z)) {
    exportRoot.position.z = -bbox.min.z;
    exportRoot.updateMatrixWorld(true);
  }

  const binarySTL = exporter.parse(exportRoot, { binary: true });
  const scaleTag = Math.round(scaleFactor * 100);
  const propTag = `H${Math.round(headScale * 100)}_W${Math.round(wingScale * 100)}_L${Math.round(wingLengthScale * 100)}D${Math.round(wingWidthScale * 100)}V${Math.round(wingHeightScale * 100)}`;
  const filename =
    partId === 'ALL'
      ? `Asurada_Shell_Complete_${scaleTag}pct_${propTag}_mm.stl`
      : `Asurada_${partId}_${scaleTag}pct_${propTag}_mm.stl`;

  const arrayBuffer =
    binarySTL instanceof DataView
      ? (binarySTL.buffer.slice(
          binarySTL.byteOffset,
          binarySTL.byteOffset + binarySTL.byteLength,
        ) as ArrayBuffer)
      : new TextEncoder().encode(String(binarySTL)).buffer;

  triggerDownload(new Blob([arrayBuffer], { type: 'application/octet-stream' }), filename);
  rig.dispose();
}

export function generateDimensionMarkdown(spec: ComputedSpec): string {
  const preset = SCALE_PRESETS.find((p) => p.id === spec.config.scalePreset);
  const { dims, config, parts, totals } = spec;
  const dateStr = new Date().toISOString().slice(0, 10);

  const partRows = parts
    .map(
      (p) =>
        `| ${p.id} | ${p.name} | ${p.quantity} | ${p.dimsMm.w} × ${p.dimsMm.d} × ${p.dimsMm.h} | ${p.weightGrams} g | ${p.layerHeightMm} | ${p.supportRequired} | ${p.recommendedMaterial} |`,
    )
    .join('\n');

  const bomRows = SHELL_BOM.map(
    (b) => `| ${b.code} | ${b.name} | ${b.spec} | ${b.qty} | ${b.stage} | ${b.estPriceCny} | ${b.purpose} |`,
  ).join('\n');

  return `# 阿斯拉达（Super Asurada 01 Ver.）原著动画规范 1:1 车载纯外壳件 — 工程尺寸与 3D 打印制作文档

> 生成日期：${dateStr}  
> 尺寸基准：**严格按原著动画《高智能方程式》正视图比例规范，以主球径 D = Ø${dims.sphereDiameter} mm（1.00D）为锚点**  
> 制作范围：**仅外壳件（+8°/34° 硬朗折角双翼 + Ø${dims.rearRingOuterDia} mm 背面环状后翼 + 44/34/22 三格翼灯罩 + 9 刻度眉槽主球 + 紧凑锥台底座）**  
> 比例方案：${preset?.label ?? `${Math.round(config.scaleFactor * 100)}%`}（整机缩放 ${config.scaleFactor.toFixed(2)}× ｜ **圆形头部 ${Math.round(config.headScale * 100)}% ｜ 双翼整体 ${Math.round(config.wingScale * 100)}% ｜ 双翼长/宽/高 ${Math.round(config.wingLengthScale * 100)}% / ${Math.round(config.wingWidthScale * 100)}% / ${Math.round(config.wingHeightScale * 100)}%**）  
> 外壳壁厚：${config.wallThicknessMm.toFixed(1)} mm ｜ 卡扣装配公差：±${config.clearanceMm.toFixed(2)} mm  
> 单位标准：全文档统一采用公制毫米（mm）

---

## 一、整机外形与当前自定义比例表

| 尺寸项目 | 比例 (相对于 D) | 数值 (mm) | 外形对应部位说明 |
| :--- | :---: | :---: | :--- |
| 主球体外壳外径 / 空心内径 | **1.00D** | **Ø${dims.sphereDiameter} / Ø${dims.hollowSphereInnerDia} mm** | 头部缩放 **${Math.round(config.headScale * 100)}%**；正面设 9 道眉线刻度槽与双顶盖 |
| 整机全宽（硬朗折角双翼尖距） | **${dims.wingToHeadRatio.toFixed(2)}D** | **${dims.totalWingspan} mm** | 双翼长/宽/高 **${Math.round(config.wingLengthScale * 100)}% / ${Math.round(config.wingWidthScale * 100)}% / ${Math.round(config.wingHeightScale * 100)}%**，单翼外延 ${dims.wingProtrusionEach} mm，纵深 ${dims.wingDepth} mm，根高 ${dims.wingRootHeight} mm |
| 背面连续环状后翼外径 | **${(dims.rearRingOuterDia / Math.max(1, dims.sphereDiameter)).toFixed(2)}D** | **Ø${dims.rearRingOuterDia} mm** | 随头部与双翼自适应贴合，厚约 ${dims.rearRingThickness} mm |
| 整机全高（底座底面至球顶） | **${(dims.totalHeight / Math.max(1, dims.sphereDiameter)).toFixed(2)}D** | **${dims.totalHeight} mm** | 底座与颈柱保持车用稳固尺寸，球头贴合颈口向上舒展 |
| 整机最大纵深（前镜框至后环外缘） | **${(dims.totalDepth / Math.max(1, dims.sphereDiameter)).toFixed(2)}D** | **${dims.totalDepth} mm** | 包含主球与背面环状后翼的完整纵深 |
| 正面黑底眼腔 / 外圈倒角框 | **0.50D / 0.57D** | **Ø${dims.faceRecessInnerDia} / Ø${dims.faceBezelOuterDia} mm** | 随主球等比缩放，装入四眼翠绿镜片背板 |
| 正面四颗翠绿眼规格 | **0.25× 眼腔** | **4×Ø${dims.greenEyeDia} mm（距 ${dims.greenEyePitch}）** | 2×2 正方排布（中心距约 0.42× 眼腔） |
| 单侧三格翼灯罩 (W×H) | **44% / 34% / 22%** | **${dims.wingLensWidth} × ${dims.wingLensHeight} mm** | 随双翼长/宽/高实时同步的三段直边分格 |
| 圆柱颈部外径 × 外露高 | — | **Ø${dims.neckOuterDia} × ${dims.neckVisibleHeight} mm** | 利落深色机械颈柱，两侧设竖向加强筋 |
| 紧凑锥台底座外径 × 高 | — | **Ø${dims.baseBottomDia} × ${dims.baseRingHeight} mm** | 上口 Ø${dims.baseTopDia} mm 斜收锥台领座，底部预留防滑垫槽 |

---

## 二、纯外壳 3D 打印分件尺寸与切片参数（6 组编码 / 共 ${totals.partCount} 件）

- 预估总耗材净重：**约 ${totals.totalWeightGrams} g**（不含支撑）
- 预估总打印时长：**约 ${totals.totalPrintHours} 小时**（0.4 mm 喷嘴精细层高）
- 最低打印机成型平台要求：**≥ ${totals.minPrinterBedMm} × ${totals.minPrinterBedMm} mm**

| 编码 | 外壳分件名称 | 数量 | 单件外形 W×D×H (mm) | 预估重量 | 推荐层高 | 支撑建议 | 推荐耐温材料 |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :--- |
${partRows}

### 车载外壳打印关键提示
1. **夏季耐温**：前挡风玻璃下方夏季暴晒可达 75–85°C，正式装车外壳请务必使用 **ASA** 或 **耐高温 PETG**，切勿使用普通 PLA。
2. **分色打印省去遮盖**：本套结构已按颜色自然拆件（动漫靛蓝紫/官方枪灰主球壳与环状后翼、银白直边翼框与锥台底座、三格直边红翼罩、哑光黑+翠绿四眼），多色打印或单色打印后分别喷漆均无需繁琐遮盖纸。
3. **纯外壳提亮技巧**：本期不装 LED 时，在红灯罩（\`SHL-04\`）与四绿眼（\`SHL-05\`）背面贴一层高亮银色电镀反光贴，在车内自然光下即可呈现类似通电发光的鲜艳通透质感。

---

## 三、纯外壳配套耗材与组装清单

| 编号 | 物料名称 | 规格型号 | 数量 | 类别 | 预估费用 | 用途说明 |
| :--- | :--- | :--- | :---: | :--- | :---: | :--- |
${bomRows}
`;
}

export function downloadDimensionMarkdown(spec: ComputedSpec): void {
  const md = generateDimensionMarkdown(spec);
  const scaleTag = Math.round(spec.config.scaleFactor * 100);
  triggerDownload(
    new Blob([md], { type: 'text/markdown;charset=utf-8' }),
    `Asurada_Shell_Dimension_Spec_${scaleTag}pct.md`,
  );
}

export function downloadSvgElement(svgEl: SVGSVGElement | null, filename: string): void {
  if (!svgEl) return;
  const serializer = new XMLSerializer();
  let source = serializer.serializeToString(svgEl);
  if (!source.includes('xmlns="http://www.w3.org/2000/svg"')) {
    source = source.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
  }
  const blob = new Blob(['<?xml version="1.0" encoding="UTF-8"?>\n', source], {
    type: 'image/svg+xml;charset=utf-8',
  });
  triggerDownload(blob, filename);
}
