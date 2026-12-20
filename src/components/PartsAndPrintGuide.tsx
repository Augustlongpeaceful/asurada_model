import React, { useState } from 'react';
import { Download, ExternalLink, FileText, Package } from 'lucide-react';
import {
  COMMUNITY_STL_TEMPLATES,
  SCALE_PRESETS,
  type ComputedSpec,
  type ParametricConfig,
  type PartId,
  type ScalePresetId,
} from '../data/asuradaSpec';
import { downloadDimensionMarkdown, exportAsuradaSTL } from '../utils/exportUtils';

interface PartsAndPrintGuideProps {
  spec: ComputedSpec;
  config: ParametricConfig;
  onUpdateConfig: (partial: Partial<ParametricConfig>) => void;
  onInspectPartIn3D: (id: PartId) => void;
}

const MATERIAL_COMPARISON = [
  {
    material: 'ASA（首选车规外饰料）',
    hdt: '95 – 100°C',
    uv: '极佳（暴晒不发黄）',
    verdict: '首选推荐',
    verdictTone: 'text-sky-400',
    notes: '最适合打印金属枪灰/靛蓝紫主球壳、紧凑锥台底座与硬朗直边翼框，夏季前挡暴晒完全不变形，打磨喷漆附着力极好。',
  },
  {
    material: '耐温 PETG / PETG-CF',
    hdt: '80 – 85°C',
    uv: '良好',
    verdict: '次选推荐',
    verdictTone: 'text-emerald-400',
    notes: '开放式打印机即可轻松打印，停地库或配合遮阳挡使用完全足够；半透红 PETG 可直接印红翼罩。',
  },
  {
    material: '半透明红 / 翠绿光敏树脂',
    hdt: '95 – 120°C（耐温树脂）',
    uv: '需罩抗 UV 亮光清漆',
    verdict: '灯罩镜片专用',
    verdictTone: 'text-amber-400',
    notes: 'SHL-04 两侧三格红罩（格比 44/34/22）与 SHL-05 绿眼镜片建议光固化打印或网购 Ø10–10.5mm 绿宝石半圆珠替代。',
  },
  {
    material: '普通 PLA / PLA+',
    hdt: '52 – 58°C',
    uv: '一般',
    verdict: '车内禁用',
    verdictTone: 'text-red-400',
    notes: '仅限室内快速打印试装看比例大小，切勿夏季留在中控台上，暴晒 1 小时即软化塌陷。',
  },
];

export const PartsAndPrintGuide: React.FC<PartsAndPrintGuideProps> = ({
  spec,
  config,
  onUpdateConfig,
  onInspectPartIn3D,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<string>('全部');

  const categories = ['全部', '主球外壳', '双翼外壳', '透明灯罩', '底座外壳'];
  const filteredParts =
    categoryFilter === '全部'
      ? spec.parts
      : spec.parts.filter((p) => p.category === categoryFilter);

  return (
    <div className="mx-auto max-w-[1320px] px-6 py-8 space-y-10">
      {/* Header & Bulk Export */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-white/10">
        <div>
          <p className="text-xs text-sky-400 font-medium mb-1.5">
            纯外壳件分体打印方案 · 按颜色自然拆分为 6 组编码（共 {spec.totals.partCount} 件）
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            外壳分件尺寸表与 3D 打印工艺清单
          </h1>
          <p className="mt-2 text-sm text-slate-400 max-w-2xl">
            当前阶段仅聚焦纯外壳件：无内部复杂电路支架，分色拆件省去繁琐遮盖喷漆，所有 STL 导出即 1:1 毫米比例、Z 轴朝上归零，直接切片。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => downloadDimensionMarkdown(spec)}
            className="inline-flex items-center gap-1.5 rounded-md border border-white/12 bg-[#161C26] px-4 py-2 text-xs font-medium text-slate-200 hover:bg-[#1F2735] transition-colors whitespace-nowrap"
          >
            <FileText className="w-3.5 h-3.5" />
            下载 Markdown 尺寸文档
          </button>
          <button
            type="button"
            onClick={() =>
              exportAsuradaSTL(
                config.scaleFactor,
                'ALL',
                config.headScale,
                config.wingScale,
                config.wingLengthScale,
                config.wingWidthScale,
                config.wingHeightScale,
              )
            }
            className="inline-flex items-center gap-1.5 rounded-md bg-sky-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-400 transition-colors whitespace-nowrap"
          >
            <Package className="w-3.5 h-3.5" />
            导出外壳合体 STL
          </button>
        </div>
      </div>

      {/* Parametric Controls Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 rounded-lg border border-white/10 bg-[#141A23] p-5">
        <div className="lg:col-span-5">
          <label className="block text-xs text-slate-400 mb-2">选择车型适配比例</label>
          <div className="flex items-center gap-1 bg-[#0D1117] p-1 rounded-md">
            {SCALE_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() =>
                  onUpdateConfig({
                    scalePreset: preset.id as ScalePresetId,
                    scaleFactor: preset.factor,
                  })
                }
                className={`flex-1 px-2.5 py-2 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                  config.scalePreset === preset.id
                    ? 'bg-sky-500 text-slate-950'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {preset.shortLabel}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-slate-500">
            {SCALE_PRESETS.find((p) => p.id === config.scalePreset)?.carType}
          </p>
        </div>

        <div className="lg:col-span-3 flex flex-col justify-center gap-2.5">
          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-slate-300">圆形头部比例</span>
              <span className="font-mono-num text-sky-400 font-semibold">
                {Math.round(config.headScale * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0.85}
              max={1.3}
              step={0.02}
              value={config.headScale}
              onChange={(e) => onUpdateConfig({ headScale: Number(e.target.value) })}
              className="cad-slider w-full"
            />
          </div>
          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-slate-300">双翼大小比例</span>
              <span className="font-mono-num text-sky-400 font-semibold">
                {Math.round(config.wingScale * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0.65}
              max={1.15}
              step={0.02}
              value={config.wingScale}
              onChange={(e) => onUpdateConfig({ wingScale: Number(e.target.value) })}
              className="cad-slider w-full"
            />
          </div>
        </div>

        <div className="lg:col-span-4 grid grid-cols-3 gap-4 border-t lg:border-t-0 lg:border-l border-white/10 pt-4 lg:pt-0 lg:pl-6 items-center">
          <div>
            <div className="text-xs text-slate-400">外壳分件</div>
            <div className="mt-1 text-xl font-bold font-mono-num text-white">
              {spec.totals.partCount} 件
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-400">预估净重</div>
            <div className="mt-1 text-xl font-bold font-mono-num text-white">
              {spec.totals.totalWeightGrams} g
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-400">预估耗时</div>
            <div className="mt-1 text-xl font-bold font-mono-num text-sky-400">
              {spec.totals.totalPrintHours} h
            </div>
          </div>
        </div>

        {/* Manual Twin Wing Length / Width / Height Sliders */}
        <div className="lg:col-span-12 grid grid-cols-1 sm:grid-cols-4 gap-5 border-t border-white/10 pt-4 items-center">
          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-slate-300">双翼长度（外延 X）</span>
              <span className="font-mono-num text-sky-400 font-semibold">
                {Math.round(config.wingLengthScale * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0.65}
              max={1.4}
              step={0.02}
              value={config.wingLengthScale}
              onChange={(e) => onUpdateConfig({ wingLengthScale: Number(e.target.value) })}
              className="cad-slider w-full"
            />
          </div>
          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-slate-300">双翼宽度（前后 Z）</span>
              <span className="font-mono-num text-sky-400 font-semibold">
                {Math.round(config.wingWidthScale * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0.65}
              max={1.4}
              step={0.02}
              value={config.wingWidthScale}
              onChange={(e) => onUpdateConfig({ wingWidthScale: Number(e.target.value) })}
              className="cad-slider w-full"
            />
          </div>
          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-slate-300">双翼高度（纵高 Y）</span>
              <span className="font-mono-num text-sky-400 font-semibold">
                {Math.round(config.wingHeightScale * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0.65}
              max={1.4}
              step={0.02}
              value={config.wingHeightScale}
              onChange={(e) => onUpdateConfig({ wingHeightScale: Number(e.target.value) })}
              className="cad-slider w-full"
            />
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                onUpdateConfig({
                  wingLengthScale: 1.0,
                  wingWidthScale: 1.0,
                  wingHeightScale: 1.0,
                })
              }
              className="w-full sm:w-auto rounded-md border border-white/12 bg-[#0D1117] px-3.5 py-2 text-xs font-medium text-slate-300 hover:border-sky-500/40 hover:text-white transition-colors whitespace-nowrap"
            >
              重置双翼长宽高 (100%)
            </button>
          </div>
        </div>
      </div>

      {/* 6-Part Shell Specification Table */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-white">01. 纯外壳分件尺寸与切片参数</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              最低热床尺寸要求：≥ {spec.totals.minPrinterBedMm} × {spec.totals.minPrinterBedMm} mm（A1 mini / Ender 3 / P1S 等全系桌面机直打）
            </p>
          </div>
          <div className="flex items-center gap-1 bg-[#141A23] border border-white/10 p-1 rounded-md">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                  categoryFilter === cat
                    ? 'bg-[#1F2937] text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto rounded-lg border border-white/10 bg-[#121720]">
          <table className="w-full text-left border-collapse min-w-[960px]">
            <thead>
              <tr className="border-b border-white/10 text-xs text-slate-400 bg-[#161C26]">
                <th className="py-3 px-4 font-medium">编码 / 外壳分件名称</th>
                <th className="py-3 px-4 font-medium">外形尺寸 W×D×H (mm)</th>
                <th className="py-3 px-4 font-medium">净重 / 时长</th>
                <th className="py-3 px-4 font-medium">层高与填充</th>
                <th className="py-3 px-4 font-medium">摆放与支撑建议</th>
                <th className="py-3 px-4 font-medium">分色与推荐材料</th>
                <th className="py-3 px-4 font-medium text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8 text-sm">
              {filteredParts.map((part) => (
                <tr key={part.id} className="hover:bg-white/[0.025] transition-colors align-top">
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-num text-xs font-semibold text-sky-400">
                        {part.id}
                      </span>
                      <span className="font-semibold text-white">{part.name}</span>
                      {part.quantity > 1 && (
                        <span className="font-mono-num text-xs text-amber-400">×{part.quantity}</span>
                      )}
                    </div>
                    <div className="mt-1 text-xs text-slate-500">
                      {part.category} · {part.assemblyMethod}
                    </div>
                    <p className="mt-1.5 text-xs text-slate-400 max-w-xs leading-relaxed">
                      {part.notes}
                    </p>
                  </td>
                  <td className="py-4 px-4 font-mono-num text-xs text-slate-200 whitespace-nowrap">
                    {part.dimsMm.w} × {part.dimsMm.d} × {part.dimsMm.h}
                    <div className="mt-1 text-slate-500">{part.fitClearanceNote}</div>
                  </td>
                  <td className="py-4 px-4 font-mono-num text-xs text-slate-300 whitespace-nowrap">
                    约 {part.weightGrams} g
                    <div className="mt-1 text-slate-500">约 {part.printMinutes} min</div>
                  </td>
                  <td className="py-4 px-4 text-xs text-slate-300 whitespace-nowrap">
                    <div className="font-mono-num">{part.layerHeightMm}</div>
                    <div className="mt-1 text-slate-500">{part.infillPct}</div>
                  </td>
                  <td className="py-4 px-4 text-xs text-slate-300 max-w-[200px]">
                    <div>{part.printOrientation}</div>
                    <div className="mt-1 text-slate-500">{part.supportRequired}</div>
                  </td>
                  <td className="py-4 px-4 text-xs text-slate-300 max-w-[170px]">
                    <div className="text-white font-medium">{part.colorHint}</div>
                    <div className="mt-1 text-slate-400">{part.recommendedMaterial}</div>
                  </td>
                  <td className="py-4 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onInspectPartIn3D(part.id)}
                        className="rounded border border-white/12 px-2.5 py-1.5 text-xs text-slate-300 hover:text-white hover:bg-white/5 transition-colors"
                      >
                        3D 定位
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          exportAsuradaSTL(
                            config.scaleFactor,
                            part.id,
                            config.headScale,
                            config.wingScale,
                            config.wingLengthScale,
                            config.wingWidthScale,
                            config.wingHeightScale,
                          )
                        }
                        className="inline-flex items-center gap-1 rounded bg-sky-500/15 border border-sky-500/35 px-2.5 py-1.5 text-xs font-medium text-sky-300 hover:bg-sky-500 hover:text-slate-950 transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" />
                        STL
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Thermal Safety & Automotive Filament Comparison */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-white">02. 车载耐高温外壳材料选型</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            夏季正午车内中控台可达 75–85°C，请按耐热变形温度（HDT）选用外壳耗材。
          </p>
        </div>

        <div className="overflow-x-auto rounded-lg border border-white/10 bg-[#121720]">
          <table className="w-full text-left border-collapse min-w-[760px]">
            <thead>
              <tr className="border-b border-white/10 text-xs text-slate-400 bg-[#161C26]">
                <th className="py-3 px-4 font-medium">材料类型</th>
                <th className="py-3 px-4 font-medium">热变形温度 (HDT)</th>
                <th className="py-3 px-4 font-medium">抗紫外线老化</th>
                <th className="py-3 px-4 font-medium">车内适用结论</th>
                <th className="py-3 px-4 font-medium">外壳打印与后处理说明</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8 text-xs">
              {MATERIAL_COMPARISON.map((row) => (
                <tr key={row.material} className="hover:bg-white/[0.02]">
                  <td className="py-3.5 px-4 font-semibold text-white">{row.material}</td>
                  <td className="py-3.5 px-4 font-mono-num text-slate-200">{row.hdt}</td>
                  <td className="py-3.5 px-4 text-slate-300">{row.uv}</td>
                  <td className={`py-3.5 px-4 font-semibold ${row.verdictTone}`}>{row.verdict}</td>
                  <td className="py-3.5 px-4 text-slate-400 max-w-md leading-relaxed">{row.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Shell Fabrication Steps */}
      <section className="space-y-4 pb-6">
        <h2 className="text-lg font-semibold text-white">03. 纯外壳件分步制作流程</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
          {[
            {
              step: '01. 打印主球壳与底座',
              title: '0.12mm 精细层高打球面',
              desc: '将 SHL-01 与 SHL-02 的中分平面朝下平放打印，开启「自适应层高」可将球顶台阶纹降至最低。',
            },
            {
              step: '02. 分色打印硬朗双翼与棱镜罩',
              title: '直边银白翼框 + 三段棱镜灯罩',
              desc: 'SHL-03 硬朗折角外框与 SHL-04 三段棱镜红橙灯罩分件打印，笔直边缘折角锐利；灯罩背面贴银色电镀反光膜即可在白天呈现立体竖纹质感。',
            },
            {
              step: '03. 四绿眼与右下小红眼',
              title: '光固化镜片或成品半圆珠',
              desc: `将 4 颗 Ø${spec.dims.greenEyeDia} mm 翠绿半圆珠卡入 SHL-05 哑光黑底板（2×2 中心距 ${spec.dims.greenEyePitch} mm），再把 Ø${spec.dims.chinPodLensDia} mm 红宝石珠嵌入右下角斜切传感舱。`,
            },
            {
              step: '04. 打磨喷漆并装车验证',
              title: '240→800 目水砂 + 动漫蓝紫/枪灰',
              desc: `球壳与 Ø${spec.dims.baseBottomDia} mm 紧凑锥台底座打磨后可选喷动漫靛蓝紫或官方金属枪灰漆，底部粘 3M VHB 或 PU 防滑垫放置中控台验证实车观感。`,
            },
          ].map((item) => (
            <div key={item.step} className="rounded-lg border border-white/10 bg-[#141A23] p-5">
              <div className="text-xs font-mono-num text-sky-400 font-semibold">{item.step}</div>
              <h3 className="mt-1.5 text-sm font-semibold text-white">{item.title}</h3>
              <p className="mt-2 text-xs text-slate-400 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Online Ready-Made Community 3D Printing Templates */}
      <section className="space-y-4 pb-8">
        <div>
          <h2 className="text-lg font-semibold text-white">04. 网上现成阿斯拉达 3D 打印模板参考</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            除本页直接导出参数化 STL 外，以下为实测可检索到的主流开源/社区现成模型模板，可下载对照拆件结构与卡扣细节。
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {COMMUNITY_STL_TEMPLATES.map((tpl) => (
            <div
              key={tpl.platform}
              className="rounded-lg border border-white/10 bg-[#141A23] p-5 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-sky-400">{tpl.platform}</span>
                  <span className="font-mono-num text-slate-400">{tpl.licenseOrCost}</span>
                </div>
                <h3 className="mt-1.5 text-sm font-semibold text-white">{tpl.title}</h3>
                <p className="mt-1 text-xs font-mono-num text-slate-400">{tpl.authorOrQuery}</p>
                <p className="mt-2 text-xs text-slate-300 leading-relaxed">{tpl.highlights}</p>
              </div>

              <div className="pt-2 border-t border-white/8 flex items-center justify-end">
                <a
                  href={tpl.searchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-400 hover:text-sky-300 transition-colors"
                >
                  前往检索现成模板
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
