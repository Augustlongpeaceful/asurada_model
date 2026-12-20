import React from 'react';
import { SCALE_PRESETS, SHELL_BOM, type ComputedSpec } from '../data/asuradaSpec';

interface PrintableSpecSheetProps {
  spec: ComputedSpec;
}

export const PrintableSpecSheet: React.FC<PrintableSpecSheetProps> = ({ spec }) => {
  const { dims, config, parts, totals } = spec;
  const preset = SCALE_PRESETS.find((p) => p.id === config.scalePreset);
  const dateStr = new Date().toISOString().slice(0, 10);

  return (
    <div className="print-only bg-white text-slate-900 p-2 text-xs leading-normal">
      <div className="border-b-2 border-slate-900 pb-3 mb-4 flex items-end justify-between">
        <div>
          <div className="text-[10px] font-mono text-slate-600">
            SUPER ASURADA 01 · HEAD {Math.round(config.headScale * 100)}% / WING {Math.round(config.wingScale * 100)}% (L{Math.round(config.wingLengthScale * 100)}/W{Math.round(config.wingWidthScale * 100)}/H{Math.round(config.wingHeightScale * 100)}% · {dims.wingToHeadRatio.toFixed(2)}D · Ø{dims.sphereDiameter}mm)
          </div>
          <h1 className="text-xl font-bold text-slate-950 mt-0.5">
            阿斯拉达车载机动头（纯外壳件）— 原著比例工程尺寸与打印文档
          </h1>
        </div>
        <div className="text-right font-mono text-[10px] text-slate-700">
          <div>图号：ASR-SHL-{Math.round(config.scaleFactor * 100)}</div>
          <div>日期：{dateStr} · 单位：mm</div>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3 border border-slate-300 p-3 mb-5 bg-slate-50">
        <div>
          <div className="text-[10px] text-slate-500">适配比例方案</div>
          <div className="font-bold text-slate-900 mt-0.5">{preset?.shortLabel}</div>
        </div>
        <div>
          <div className="text-[10px] text-slate-500">总翼展 × 总深 × 总高</div>
          <div className="font-mono font-bold text-slate-900 mt-0.5">
            {dims.totalWingspan} × {dims.totalDepth} × {dims.totalHeight} mm
          </div>
        </div>
        <div>
          <div className="text-[10px] text-slate-500">主球外径 / 空心内径</div>
          <div className="font-mono font-bold text-slate-900 mt-0.5">
            Ø{dims.sphereDiameter} / Ø{dims.hollowSphereInnerDia} mm
          </div>
        </div>
        <div>
          <div className="text-[10px] text-slate-500">外壳壁厚 / 卡扣公差</div>
          <div className="font-mono font-bold text-slate-900 mt-0.5">
            {config.wallThicknessMm.toFixed(1)} mm / ±{config.clearanceMm.toFixed(2)} mm
          </div>
        </div>
      </div>

      <h2 className="text-sm font-bold text-slate-950 mb-2">一、整机外壳关键控制尺寸表（单位：mm）</h2>
      <table className="w-full border-collapse border border-slate-400 mb-5 text-[11px]">
        <tbody>
          <tr>
            <td className="border border-slate-300 px-2.5 py-1.5 bg-slate-100 font-semibold w-1/4">黑底眼腔 / 外圈框（0.50D）</td>
            <td className="border border-slate-300 px-2.5 py-1.5 font-mono w-1/4">Ø{dims.faceRecessInnerDia} / Ø{dims.faceBezelOuterDia} mm</td>
            <td className="border border-slate-300 px-2.5 py-1.5 bg-slate-100 font-semibold w-1/4">正面四绿眼规格（2×2）</td>
            <td className="border border-slate-300 px-2.5 py-1.5 font-mono w-1/4">4×Ø{dims.greenEyeDia} mm（距 {dims.greenEyePitch}）</td>
          </tr>
          <tr>
            <td className="border border-slate-300 px-2.5 py-1.5 bg-slate-100 font-semibold">硬朗双翼伸出 / 根高（+8°/34°）</td>
            <td className="border border-slate-300 px-2.5 py-1.5 font-mono">{dims.wingProtrusionEach} mm / 高 {dims.wingRootHeight} mm</td>
            <td className="border border-slate-300 px-2.5 py-1.5 bg-slate-100 font-semibold">三格翼灯罩（44/34/22）</td>
            <td className="border border-slate-300 px-2.5 py-1.5 font-mono">{dims.wingLensWidth} × {dims.wingLensHeight} mm</td>
          </tr>
          <tr>
            <td className="border border-slate-300 px-2.5 py-1.5 bg-slate-100 font-semibold">紧凑锥台底座（1.10D）</td>
            <td className="border border-slate-300 px-2.5 py-1.5 font-mono">底 Ø{dims.baseBottomDia} / 顶 Ø{dims.baseTopDia} mm</td>
            <td className="border border-slate-300 px-2.5 py-1.5 bg-slate-100 font-semibold">底座高 / 圆柱颈柱（0.55D）</td>
            <td className="border border-slate-300 px-2.5 py-1.5 font-mono">H{dims.baseRingHeight} / Ø{dims.neckOuterDia}×{dims.neckVisibleHeight} mm</td>
          </tr>
          <tr>
            <td className="border border-slate-300 px-2.5 py-1.5 bg-slate-100 font-semibold">背面环状后翼外径（1.50D）</td>
            <td className="border border-slate-300 px-2.5 py-1.5 font-mono">Ø{dims.rearRingOuterDia} mm（厚 {dims.rearRingThickness}）</td>
            <td className="border border-slate-300 px-2.5 py-1.5 bg-slate-100 font-semibold">最低打印机热床要求</td>
            <td className="border border-slate-300 px-2.5 py-1.5 font-mono">≥ {totals.minPrinterBedMm} × {totals.minPrinterBedMm} mm</td>
          </tr>
        </tbody>
      </table>

      <h2 className="text-sm font-bold text-slate-950 mb-2">
        二、纯外壳 3D 打印分件明细（共 {totals.partCount} 件 · 净重约 {totals.totalWeightGrams}g · 约 {totals.totalPrintHours}h）
      </h2>
      <table className="w-full border-collapse border border-slate-400 mb-5 text-[10.5px]">
        <thead>
          <tr className="bg-slate-100">
            <th className="border border-slate-300 px-2 py-1.5 text-left">编码</th>
            <th className="border border-slate-300 px-2 py-1.5 text-left">外壳分件名称</th>
            <th className="border border-slate-300 px-2 py-1.5 text-left">尺寸 W×D×H (mm)</th>
            <th className="border border-slate-300 px-2 py-1.5 text-left">重量</th>
            <th className="border border-slate-300 px-2 py-1.5 text-left">层高 / 填充</th>
            <th className="border border-slate-300 px-2 py-1.5 text-left">分色与推荐材料</th>
          </tr>
        </thead>
        <tbody>
          {parts.map((p) => (
            <tr key={p.id}>
              <td className="border border-slate-300 px-2 py-1 font-mono font-bold">{p.id}</td>
              <td className="border border-slate-300 px-2 py-1 font-semibold">
                {p.name}
                {p.quantity > 1 ? ` ×${p.quantity}` : ''}
              </td>
              <td className="border border-slate-300 px-2 py-1 font-mono">
                {p.dimsMm.w} × {p.dimsMm.d} × {p.dimsMm.h}
              </td>
              <td className="border border-slate-300 px-2 py-1 font-mono">{p.weightGrams} g</td>
              <td className="border border-slate-300 px-2 py-1 font-mono">
                {p.layerHeightMm} / {p.infillPct}
              </td>
              <td className="border border-slate-300 px-2 py-1">
                {p.colorHint}；{p.recommendedMaterial}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="border border-slate-900 p-3 mb-5 bg-slate-50 text-[11px]">
        <strong>车载高温安全规范：</strong>
        夏季封闭车厢中控台温度可达 75–88°C，正式装车外壳请务必使用 ASA 或耐高温 PETG（禁用普通 PLA）。纯外壳不装 LED 时，在红灯罩与绿眼背面贴一层银色高亮反光膜即可获得通透质感。
      </div>

      <h2 className="text-sm font-bold text-slate-950 mb-2">三、纯外壳配套耗材与组装清单</h2>
      <table className="w-full border-collapse border border-slate-400 text-[10.5px]">
        <thead>
          <tr className="bg-slate-100">
            <th className="border border-slate-300 px-2 py-1.5 text-left">编号</th>
            <th className="border border-slate-300 px-2 py-1.5 text-left">物料名称</th>
            <th className="border border-slate-300 px-2 py-1.5 text-left">规格型号</th>
            <th className="border border-slate-300 px-2 py-1.5 text-left">数量</th>
            <th className="border border-slate-300 px-2 py-1.5 text-left">类别</th>
          </tr>
        </thead>
        <tbody>
          {SHELL_BOM.map((b) => (
            <tr key={b.code}>
              <td className="border border-slate-300 px-2 py-1 font-mono">{b.code}</td>
              <td className="border border-slate-300 px-2 py-1 font-semibold">{b.name}</td>
              <td className="border border-slate-300 px-2 py-1 font-mono">{b.spec}</td>
              <td className="border border-slate-300 px-2 py-1">{b.qty}</td>
              <td className="border border-slate-300 px-2 py-1">{b.stage}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
