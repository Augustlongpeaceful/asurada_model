import React, { useRef, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import {
  SCALE_PRESETS,
  type ComputedSpec,
  type ParametricConfig,
  type ScalePresetId,
} from '../data/asuradaSpec';
import { downloadSvgElement } from '../utils/exportUtils';

interface BlueprintDrawingsProps {
  spec: ComputedSpec;
  config: ParametricConfig;
  onUpdateConfig: (partial: Partial<ParametricConfig>) => void;
}

type PaperTheme = 'cad-dark' | 'paper-light';

export const BlueprintDrawings: React.FC<BlueprintDrawingsProps> = ({
  spec,
  config,
  onUpdateConfig,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [paperTheme, setPaperTheme] = useState<PaperTheme>('cad-dark');

  const { dims } = spec;
  const hs = config.headScale;
  const ws = config.wingScale;
  const wl = config.wingLengthScale;
  const ww = config.wingWidthScale;
  const wh = config.wingHeightScale;
  const effLen = ws * wl;
  const effHei = ws * wh;
  const haloXZ = 0.65 * hs + 0.35 * ws;
  const haloY = 0.5 * hs + 0.5 * effHei;
  const haloZ = haloXZ * (0.85 + 0.15 * ww);
  const baseHeadY = -139.4;
  const headCenterY = -68 - 71.4 * hs;
  const sphereTopY = -68 - 142.8 * hs;
  const wingHalfPx = (29.0 * hs + 53.1 * effLen) * 1.7;
  const wingAnchorX = 49.3 * hs;
  const wingAnchorY = headCenterY - 3.4 * hs;
  const presetInfo = SCALE_PRESETS.find((p) => p.id === config.scalePreset);
  const scaleLabel = `${Math.round(config.scaleFactor * 100)}%`;

  const isLight = paperTheme === 'paper-light';
  const bg = isLight ? '#FFFFFF' : '#0B1018';
  const gridMinor = isLight ? '#E2E8F0' : '#151E2E';
  const gridMajor = isLight ? '#CBD5E1' : '#1E2D45';
  const outlinePrimary = isLight ? '#0F172A' : '#E2E8F0';
  const outlineSecondary = isLight ? '#475569' : '#94A3B8';
  const accentBlue = isLight ? '#1D4ED8' : '#38BDF8';
  const accentRed = isLight ? '#DC2626' : '#F87171';
  const accentOrange = isLight ? '#D97706' : '#F59E0B';
  const accentGreen = isLight ? '#15803D' : '#4ADE80';
  const hatchColor = isLight ? '#94A3B8' : '#334155';
  const centerLineColor = isLight ? '#DC2626' : '#F87171';
  const fillSoft = isLight ? '#F8FAFC' : '#111A28';
  const amberFill = isLight ? 'rgba(234, 88, 12, 0.16)' : 'rgba(249, 115, 22, 0.24)';
  const rubyFill = isLight ? 'rgba(185, 28, 28, 0.18)' : 'rgba(220, 38, 38, 0.24)';
  const blackCavity = isLight ? '#1E293B' : '#070A10';

  const handleDownloadSvg = () => {
    downloadSvgElement(
      svgRef.current,
      `SuperAsurada_1to1_Shell_Blueprint_${Math.round(config.scaleFactor * 100)}pct.svg`,
    );
  };

  return (
    <div className="mx-auto max-w-[1320px] px-6 py-8">
      {/* Page Header + Official Reference Thumbnails */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-white/10">
        <div className="flex items-start gap-4">
          <div className="hidden sm:flex items-center gap-2 shrink-0">
            <div className="w-24 h-20 rounded-md overflow-hidden border border-sky-500/45 bg-[#141A23]">
              <img
                src="/assets/aistudio/WechatIMG299_05906718.jpg"
                alt="原著动画阿斯拉达标准正视参考图"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
            </div>
            <div className="w-20 h-20 rounded-md overflow-hidden border border-white/15 bg-[#141A23]">
              <img
                src="/assets/aistudio/image_a183f8be.png"
                alt="官方 1/1 Super Asurada 01 实物参考"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-bottom"
              />
            </div>
          </div>
          <div>
            <p className="text-xs text-sky-400 font-medium mb-1">
              原著动画规范比例 · 基准球径 D=Ø{dims.sphereDiameter} mm (1.00D) · 单位：mm
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Super Asurada 1:1 纯外壳工程三视图（原著动画标准比例）
            </h1>
            <p className="mt-1.5 text-sm text-slate-400 max-w-2xl">
              当前手动比例：圆形头部 <span className="font-mono-num text-sky-400">{Math.round(hs * 100)}%</span>（Ø{dims.sphereDiameter} mm） · 双翼整体 <span className="font-mono-num text-sky-400">{Math.round(ws * 100)}%</span> · 长/宽/高 <span className="font-mono-num text-sky-400">{Math.round(wl * 100)}/{Math.round(ww * 100)}/{Math.round(wh * 100)}%</span>（翼展 {dims.totalWingspan} mm / {dims.wingToHeadRatio.toFixed(2)}D），三视图实时同步变形。
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="flex items-center gap-1 bg-[#141A23] border border-white/10 p-1 rounded-md">
            {SCALE_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() =>
                  onUpdateConfig({ scalePreset: p.id as ScalePresetId, scaleFactor: p.factor })
                }
                className={`px-2.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                  config.scalePreset === p.id
                    ? 'bg-sky-500 text-slate-950'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {p.shortLabel}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 bg-[#141A23] border border-white/10 p-1 rounded-md">
            <button
              type="button"
              onClick={() => setPaperTheme('cad-dark')}
              className={`px-2.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                paperTheme === 'cad-dark'
                  ? 'bg-[#1F2937] text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              蓝图深色
            </button>
            <button
              type="button"
              onClick={() => setPaperTheme('paper-light')}
              className={`px-2.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                paperTheme === 'paper-light'
                  ? 'bg-white text-slate-900'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              白底制图纸
            </button>
          </div>

          <button
            type="button"
            onClick={handleDownloadSvg}
            className="inline-flex items-center gap-1.5 rounded-md border border-white/12 bg-[#161C26] px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-[#1F2735] transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            导出 SVG
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-md bg-sky-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-400 transition-colors whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" />
            打印 / PDF
          </button>
        </div>
      </div>

      {/* Key Shell Dimensions Strip + Live Manual Sliders */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-5 py-5 border-b border-white/8 items-center">
        <div>
          <div className="text-xs text-slate-400">总翼展 × 总高（{dims.wingToHeadRatio.toFixed(2)}D）</div>
          <div className="mt-1 text-lg font-semibold font-mono-num text-white">
            {dims.totalWingspan} × {dims.totalHeight} mm
          </div>
          <div className="mt-0.5 text-xs text-slate-500">单翼外延 {dims.wingProtrusionEach} mm</div>
        </div>
        <div>
          <div className="text-xs text-slate-400">主球外径 / 后环外径</div>
          <div className="mt-1 text-lg font-semibold font-mono-num text-sky-400">
            Ø{dims.sphereDiameter} / Ø{dims.rearRingOuterDia} mm
          </div>
          <div className="mt-0.5 text-xs text-slate-500">空心内径 Ø{dims.hollowSphereInnerDia} mm</div>
        </div>
        <div>
          <div className="text-xs text-slate-400">黑底眼腔 / 四绿眼</div>
          <div className="mt-1 text-lg font-semibold font-mono-num text-white">
            Ø{dims.faceRecessInnerDia} / 4×Ø{dims.greenEyeDia} mm
          </div>
          <div className="mt-0.5 text-xs text-slate-500">2×2 中心距 {dims.greenEyePitch} mm</div>
        </div>
        <div>
          <div className="text-xs text-slate-400">锥台底座 / 颈柱</div>
          <div className="mt-1 text-lg font-semibold font-mono-num text-white">
            Ø{dims.baseBottomDia} · 颈 Ø{dims.neckOuterDia} mm
          </div>
          <div className="mt-0.5 text-xs text-slate-500">高 {dims.baseRingHeight} · 间隙 ±{config.clearanceMm.toFixed(2)} mm</div>
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-white font-medium">圆形头部</span>
            <span className="font-mono-num text-sky-400">{Math.round(hs * 100)}%</span>
          </div>
          <input
            type="range"
            min={0.85}
            max={1.3}
            step={0.02}
            value={hs}
            onChange={(e) => onUpdateConfig({ headScale: Number(e.target.value) })}
            className="cad-slider w-full"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-white font-medium">双翼整体</span>
            <span className="font-mono-num text-sky-400">{Math.round(ws * 100)}%</span>
          </div>
          <input
            type="range"
            min={0.65}
            max={1.15}
            step={0.02}
            value={ws}
            onChange={(e) => onUpdateConfig({ wingScale: Number(e.target.value) })}
            className="cad-slider w-full"
          />
        </div>
      </div>

      {/* Twin Wing Independent Length / Width / Height Manual Sliders */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-5 py-4 border-b border-white/8 items-center">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-white font-medium">双翼长度（外延 X）</span>
            <span className="font-mono-num text-sky-400">
              {Math.round(wl * 100)}% · {dims.wingProtrusionEach}mm
            </span>
          </div>
          <input
            type="range"
            min={0.65}
            max={1.4}
            step={0.02}
            value={wl}
            onChange={(e) => onUpdateConfig({ wingLengthScale: Number(e.target.value) })}
            className="cad-slider w-full"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-white font-medium">双翼宽度（前后 Z）</span>
            <span className="font-mono-num text-sky-400">
              {Math.round(ww * 100)}% · {dims.wingDepth}mm
            </span>
          </div>
          <input
            type="range"
            min={0.65}
            max={1.4}
            step={0.02}
            value={ww}
            onChange={(e) => onUpdateConfig({ wingWidthScale: Number(e.target.value) })}
            className="cad-slider w-full"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-white font-medium">双翼高度（纵高 Y）</span>
            <span className="font-mono-num text-sky-400">
              {Math.round(wh * 100)}% · {dims.wingRootHeight}mm
            </span>
          </div>
          <input
            type="range"
            min={0.65}
            max={1.4}
            step={0.02}
            value={wh}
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
            className="w-full sm:w-auto rounded-md border border-white/12 bg-[#141A23] px-3.5 py-2 text-xs font-medium text-slate-300 hover:border-sky-500/40 hover:text-white transition-colors whitespace-nowrap"
          >
            重置双翼长宽高 (100%)
          </button>
        </div>
      </div>

      {/* 4-View Vector Blueprint SVG */}
      <div className="mt-6 rounded-lg border border-white/10 overflow-hidden bg-[#0B1018]">
        <svg
          ref={svgRef}
          viewBox="0 0 1200 840"
          className="w-full h-auto block"
          role="img"
          aria-label="Super Asurada 1:1 原著动画标准比例纯外壳工程三视图"
        >
          <defs>
            <pattern id="bpGridMinor" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke={gridMinor} strokeWidth="0.6" />
            </pattern>
            <pattern id="bpGridMajor" width="100" height="100" patternUnits="userSpaceOnUse">
              <rect width="100" height="100" fill="url(#bpGridMinor)" />
              <path d="M 100 0 L 0 0 0 100" fill="none" stroke={gridMajor} strokeWidth="1" />
            </pattern>
            <pattern id="sectionHatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="8" stroke={hatchColor} strokeWidth="1.2" />
            </pattern>
            <marker id="arrowStart" markerWidth="8" markerHeight="6" refX="0" refY="3" orient="auto">
              <path d="M8,0 L0,3 L8,6 Z" fill={accentBlue} />
            </marker>
            <marker id="arrowEnd" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
              <path d="M0,0 L8,3 L0,6 Z" fill={accentBlue} />
            </marker>
            <marker id="arrowAmberStart" markerWidth="8" markerHeight="6" refX="0" refY="3" orient="auto">
              <path d="M8,0 L0,3 L8,6 Z" fill={accentOrange} />
            </marker>
            <marker id="arrowAmberEnd" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
              <path d="M0,0 L8,3 L0,6 Z" fill={accentOrange} />
            </marker>
          </defs>

          <rect x="0" y="0" width="1200" height="840" fill={bg} />
          <rect x="18" y="18" width="1164" height="804" fill="url(#bpGridMajor)" stroke={outlinePrimary} strokeWidth="1.8" />
          <rect x="24" y="24" width="1152" height="792" fill="none" stroke={outlineSecondary} strokeWidth="0.7" />

          <line x1="600" y1="24" x2="600" y2="700" stroke={gridMajor} strokeWidth="1" strokeDasharray="6 4" />
          <line x1="24" y1="392" x2="1176" y2="392" stroke={gridMajor} strokeWidth="1" strokeDasharray="6 4" />

          {/* ================================================================= */}
          {/* VIEW A: FRONT ELEVATION (正视图) — Scale 1.70 px/mm               */}
          {/* H=124mm (210.8px), W=164mm (±139.4px), D=Ø84mm (R=71.4px)         */}
          {/* ================================================================= */}
          <g transform="translate(300, 326)">
            <text x="-258" y="-278" fill={outlinePrimary} fontSize="13" fontWeight="700" fontFamily="Noto Sans SC, sans-serif">
              A. 正视图（Front View · 原著动画标准比例）
            </text>
            <text x="-258" y="-260" fill={outlineSecondary} fontSize="11" fontFamily="JetBrains Mono, monospace">
              SCALE 1:{(1 / config.scaleFactor).toFixed(2)} · 1.95D 翼展 / 1.48D 全高 / 1.10D 底座
            </text>

            {/* Vertical centerline */}
            <line x1="0" y1="-238" x2="0" y2="28" stroke={centerLineColor} strokeWidth="0.9" strokeDasharray="12 4 3 4" />

            {/* Compact Tapered Collar Base SHL-06 (Ø92→Ø56mm, H=26mm -> ±78.2..±47.6, Y: 0..-44.2) */}
            <path
              d="M -76,0 L 76,0 L 78.2,-8 L 78.2,-15 L 47.6,-44.2 L -47.6,-44.2 L -78.2,-15 L -78.2,-8 Z"
              fill={fillSoft}
              stroke={outlinePrimary}
              strokeWidth="1.8"
            />
            <line x1="-68" y1="-15" x2="68" y2="-15" stroke={outlineSecondary} strokeWidth="0.9" strokeDasharray="4 2" />
            {/* 32 subtle lower louver lines */}
            {Array.from({ length: 17 }).map((_, i) => {
              const vx = -68 + i * 8.5;
              return <line key={i} x1={vx} y1="-14" x2={vx} y2="-5" stroke={outlineSecondary} strokeWidth="1.0" />;
            })}

            {/* Cylindrical Neck Column SHL-06 (Ø46mm -> ±39.1px, Y: -44.2 .. -74.8) */}
            <rect x="-39.1" y="-74.8" width="78.2" height="30.6" fill={fillSoft} stroke={outlinePrimary} strokeWidth="1.7" />
            <line x1="-29" y1="-74.8" x2="-29" y2="-44.2" stroke={outlineSecondary} strokeWidth="1.0" />
            <line x1="29" y1="-74.8" x2="29" y2="-44.2" stroke={outlineSecondary} strokeWidth="1.0" />
            <circle cx="0" cy="-59" r="5" fill={blackCavity} stroke={outlinePrimary} strokeWidth="1.1" />

            {/* Rear Swept Annular Collar Halo matching twin wing top height */}
            <g transform={`translate(0, ${headCenterY}) scale(${haloXZ}, ${haloY}) translate(0, ${-baseHeadY})`}>
              <path
                d="M -112,-180 C -82,-196 82,-196 112,-180 L 100,-163 C 72,-178 -72,-178 -100,-163 Z"
                fill={fillSoft}
                stroke={outlineSecondary}
                strokeWidth="1.5"
              />
            </g>

            {/* LEFT HEROIC WING with smooth concave anime inner curve */}
            <g transform={`translate(${-wingAnchorX}, ${wingAnchorY}) scale(${effLen}, ${effHei}) translate(49, 142.8)`}>
              <path
                d="M -56,-169 L -134,-180 L -139.4,-169 L -136,-156 L -65,-105 L -52,-114 Q -65,-139 -47,-159 Z"
                fill={fillSoft}
                stroke={outlinePrimary}
                strokeWidth="2.0"
                strokeLinejoin="round"
              />
              <path
                d="M -60,-163 L -87,-167 L -91,-132 L -68,-115 L -59,-121 Q -70,-139 -54,-156 Z"
                fill={rubyFill}
                stroke={accentRed}
                strokeWidth="1.3"
                strokeLinejoin="round"
              />
              <polygon points="-91,-167 -112,-170 -115,-149 -95,-135" fill={rubyFill} stroke={accentRed} strokeWidth="1.3" />
              <polygon points="-116,-171 -131,-173 -131,-161 -119,-152" fill={rubyFill} stroke={accentRed} strokeWidth="1.3" />
            </g>

            {/* RIGHT HEROIC WING with smooth concave anime inner curve */}
            <g transform={`translate(${wingAnchorX}, ${wingAnchorY}) scale(${effLen}, ${effHei}) translate(-49, 142.8)`}>
              <path
                d="M 56,-169 L 134,-180 L 139.4,-169 L 136,-156 L 65,-105 L 52,-114 Q 65,-139 47,-159 Z"
                fill={fillSoft}
                stroke={outlinePrimary}
                strokeWidth="2.0"
                strokeLinejoin="round"
              />
              <path
                d="M 60,-163 L 87,-167 L 91,-132 L 68,-115 L 59,-121 Q 70,-139 54,-156 Z"
                fill={rubyFill}
                stroke={accentRed}
                strokeWidth="1.3"
                strokeLinejoin="round"
              />
              <polygon points="91,-167 112,-170 115,-149 95,-135" fill={rubyFill} stroke={accentRed} strokeWidth="1.3" />
              <polygon points="116,-171 131,-173 131,-161 119,-152" fill={rubyFill} stroke={accentRed} strokeWidth="1.3" />
            </g>

            {/* Dynamic Sphere Head, Brow Arc, Twin Blisters, Eye Dish, 4 Green Eyes & Sensor Pod */}
            <g transform={`translate(0, ${headCenterY}) scale(${hs}) translate(0, ${-baseHeadY})`}>
              {/* Lower-Right Mini Sensor Pod */}
              <polygon
                points="28,-92 45,-101 56,-84 44,-72 30,-78"
                fill={fillSoft}
                stroke={outlinePrimary}
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
              <circle cx="42" cy="-85" r="7.6" fill={rubyFill} stroke={accentRed} strokeWidth="1.4" />

              {/* Main Ø84mm Sphere Shell SHL-01 */}
              <circle cx="0" cy="-139.4" r="71.4" fill={fillSoft} stroke={outlinePrimary} strokeWidth="2.0" />
              <path d="M -52,-168 A 59,59 0 0,1 52,-168" fill="none" stroke={outlineSecondary} strokeWidth="1.0" />
              {Array.from({ length: 9 }).map((_, i) => {
                const deg = -56 + i * 14;
                const rad = (deg * Math.PI) / 180;
                const x1 = Math.sin(rad) * 53;
                const y1 = -139.4 - Math.cos(rad) * 53;
                const x2 = Math.sin(rad) * 59;
                const y2 = -139.4 - Math.cos(rad) * 59;
                return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={outlinePrimary} strokeWidth="1.8" />;
              })}
              <ellipse cx="-30" cy="-196" rx="13" ry="6" transform="rotate(-22 -30 -196)" fill={fillSoft} stroke={outlinePrimary} strokeWidth="1.3" />
              <ellipse cx="30" cy="-196" rx="13" ry="6" transform="rotate(22 30 -196)" fill={fillSoft} stroke={outlinePrimary} strokeWidth="1.3" />
              <circle cx="0" cy="-140" r="40.8" fill="none" stroke={outlinePrimary} strokeWidth="1.5" />
              <circle cx="0" cy="-140" r="35.7" fill={blackCavity} stroke={outlinePrimary} strokeWidth="1.4" />
              {[
                [-15.0, -155.0],
                [15.0, -155.0],
                [-15.0, -125.0],
                [15.0, -125.0],
              ].map(([gx, gy], idx) => (
                <g key={idx}>
                  <circle cx={gx} cy={gy} r="8.8" fill="none" stroke={accentGreen} strokeWidth="1.6" />
                  <circle cx={gx} cy={gy} r="3.4" fill={accentGreen} fillOpacity="0.45" />
                </g>
              ))}
            </g>

            {/* Dynamic Dimension: Total Wingspan */}
            <line x1={-wingHalfPx} y1={wingAnchorY - 22 * effHei} x2={-wingHalfPx} y2={sphereTopY - 28} stroke={accentBlue} strokeWidth="0.8" />
            <line x1={wingHalfPx} y1={wingAnchorY - 22 * effHei} x2={wingHalfPx} y2={sphereTopY - 28} stroke={accentBlue} strokeWidth="0.8" />
            <line x1={-wingHalfPx + 2} y1={sphereTopY - 20} x2={wingHalfPx - 2} y2={sphereTopY - 20} stroke={accentBlue} strokeWidth="1.1" markerStart="url(#arrowStart)" markerEnd="url(#arrowEnd)" />
            <text x="0" y={sphereTopY - 27} textAnchor="middle" fill={accentBlue} fontSize="11.5" fontWeight="600" fontFamily="JetBrains Mono, monospace">
              总宽 W {dims.totalWingspan} mm（{dims.wingToHeadRatio.toFixed(2)}D · 球径 Ø{dims.sphereDiameter}）
            </text>

            {/* Dynamic Dimension: Total Height */}
            <line x1="80" y1="0" x2="210" y2="0" stroke={accentBlue} strokeWidth="0.8" />
            <line x1="0" y1={sphereTopY} x2="210" y2={sphereTopY} stroke={accentBlue} strokeWidth="0.8" />
            <line x1="202" y1="-2" x2="202" y2={sphereTopY + 2} stroke={accentBlue} strokeWidth="1.1" markerStart="url(#arrowStart)" markerEnd="url(#arrowEnd)" />
            <text x="210" y={sphereTopY * 0.5} fill={accentBlue} fontSize="11" fontWeight="600" fontFamily="JetBrains Mono, monospace">
              H {dims.totalHeight}
            </text>
            <text x="210" y={sphereTopY * 0.5 + 15} fill={outlineSecondary} fontSize="9.5" fontFamily="JetBrains Mono, monospace">
              整机全高
            </text>

            {/* Dimension: Compact Tapered Base Ø92mm */}
            <line x1="-78.2" y1="4" x2="-78.2" y2="34" stroke={accentOrange} strokeWidth="0.8" />
            <line x1="78.2" y1="4" x2="78.2" y2="34" stroke={accentOrange} strokeWidth="0.8" />
            <line x1="-76" y1="26" x2="76" y2="26" stroke={accentOrange} strokeWidth="1.1" markerStart="url(#arrowAmberStart)" markerEnd="url(#arrowAmberEnd)" />
            <text x="0" y="42" textAnchor="middle" fill={accentOrange} fontSize="11" fontWeight="600" fontFamily="JetBrains Mono, monospace">
              紧凑锥台底座 Ø{dims.baseBottomDia} mm（颈 Ø{dims.neckOuterDia}）
            </text>
          </g>

          {/* ================================================================= */}
          {/* VIEW B: RIGHT SIDE ELEVATION (右侧视图 · 面向右侧为前)            */}
          {/* ================================================================= */}
          <g transform="translate(885, 326)">
            <text x="-260" y="-278" fill={outlinePrimary} fontSize="13" fontWeight="700" fontFamily="Noto Sans SC, sans-serif">
              B. 右侧视图（Side View · 面向右侧为前）
            </text>
            <text x="-260" y="-260" fill={outlineSecondary} fontSize="11" fontFamily="JetBrains Mono, monospace">
              展示直边翼侧轮廓、Ø{dims.rearRingOuterDia} mm 环状后翼与紧凑底座纵深
            </text>

            <line x1="0" y1="-238" x2="0" y2="28" stroke={centerLineColor} strokeWidth="0.9" strokeDasharray="12 4 3 4" />

            {/* Compact Tapered Collar Base & Cylindrical Neck */}
            <path
              d="M -76,0 L 76,0 L 78.2,-8 L 78.2,-15 L 47.6,-44.2 L -47.6,-44.2 L -78.2,-15 L -78.2,-8 Z"
              fill={fillSoft}
              stroke={outlinePrimary}
              strokeWidth="1.8"
            />
            <rect x="-39.1" y="-74.8" width="78.2" height="30.6" fill={fillSoft} stroke={outlinePrimary} strokeWidth="1.7" />

            {/* Dynamic Sphere Side Outline, Bezel, Brow-Line Groove & Pod */}
            <g transform={`translate(0, ${headCenterY}) scale(${hs}) translate(0, ${-baseHeadY})`}>
              <circle cx="0" cy="-139.4" r="71.4" fill={fillSoft} stroke={outlinePrimary} strokeWidth="2.0" />
              <line x1="0" y1="-210.8" x2="0" y2="-68" stroke={accentBlue} strokeWidth="1.2" strokeDasharray="5 3" />
              {/* Brow-line tick groove seam reference (z = 22.8 mm -> x = 38.8 px) */}
              <line x1="38.8" y1="-201" x2="38.8" y2="-135" stroke={accentBlue} strokeWidth="1.4" strokeDasharray="3 2" />
              <polygon points="65,-178 76,-173 76,-107 65,-102" fill={fillSoft} stroke={outlinePrimary} strokeWidth="1.6" />
              <polygon points="16,-96 38,-90 34,-73 14,-79" fill={fillSoft} stroke={accentRed} strokeWidth="1.3" />
            </g>

            {/* Dynamic Wing + Rear Halo Collar matching wing top height & forward cheek wrap */}
            <g transform={`translate(0, ${headCenterY}) scale(${haloZ}, ${haloY}) translate(0, ${-baseHeadY})`}>
              <polygon
                points="-108,-180 -106,-159 -78,-118 -48,-120 46,-108 49.5,-176 -52,-171"
                fill={fillSoft}
                stroke={outlinePrimary}
                strokeWidth="1.9"
                strokeLinejoin="round"
              />
              <line x1="48" y1="-174" x2="45" y2="-111" stroke={accentRed} strokeWidth="2.6" />
              <line x1="-106" y1="-178" x2="-52" y2="-169" stroke={outlineSecondary} strokeWidth="1.1" />
              <circle cx="-54" cy="-110" r="10.5" fill={blackCavity} stroke={outlinePrimary} strokeWidth="1.3" />
            </g>

            {/* Dynamic Dimension: Total Depth */}
            <line x1={-108 * haloZ} y1={headCenterY - 20} x2={-108 * haloZ} y2={sphereTopY - 28} stroke={accentBlue} strokeWidth="0.8" />
            <line x1={76 * hs} y1={headCenterY} x2={76 * hs} y2={sphereTopY - 28} stroke={accentBlue} strokeWidth="0.8" />
            <line x1={-108 * haloZ + 2} y1={sphereTopY - 20} x2={76 * hs - 2} y2={sphereTopY - 20} stroke={accentBlue} strokeWidth="1.1" markerStart="url(#arrowStart)" markerEnd="url(#arrowEnd)" />
            <text x={(76 * hs - 108 * haloZ) * 0.5} y={sphereTopY - 27} textAnchor="middle" fill={accentBlue} fontSize="11.5" fontWeight="600" fontFamily="JetBrains Mono, monospace">
              最大纵深 D {dims.totalDepth} mm（含环状后翼）
            </text>

            <text x={-108 * haloZ - 6} y={headCenterY - 40} textAnchor="end" fill={accentBlue} fontSize="10" fontFamily="Noto Sans SC, sans-serif">
              同色环状后翼（厚 {dims.rearRingThickness}mm）
            </text>
          </g>

          {/* ================================================================= */}
          {/* VIEW C: TOP PLAN VIEW (俯视图 · 向上为前 · 展示 1.50D 背面环状翼) */}
          {/* ================================================================= */}
          <g transform="translate(300, 565)">
            <text x="-258" y="-146" fill={outlinePrimary} fontSize="13" fontWeight="700" fontFamily="Noto Sans SC, sans-serif">
              C. 俯视图（Top Plan View · 向上为前 · 环状后翼 1.50D）
            </text>
            <text x="-258" y="-128" fill={outlineSecondary} fontSize="11" fontFamily="JetBrains Mono, monospace">
              左右前翼向后汇合为连续半圆环状翼环（外径 Ø{dims.rearRingOuterDia} mm）
            </text>

            <line x1="0" y1="-112" x2="0" y2="122" stroke={centerLineColor} strokeWidth="0.9" strokeDasharray="12 4 3 4" />
            <line x1="-166" y1="0" x2="166" y2="0" stroke={centerLineColor} strokeWidth="0.9" strokeDasharray="12 4 3 4" />

            {/* Compact Tapered Base Projection (Ø92mm -> R = 78.2px) */}
            <circle cx="0" cy="0" r="78.2" fill="none" stroke={accentOrange} strokeWidth="1.1" strokeDasharray="5 4" />

            {/* Dynamic Continuous Semicircular Rear Annular Halo Ring + Forward-Wrapped Wings */}
            <g transform={`scale(${effLen}, ${haloZ})`}>
              <path
                d="M -46,-49.5 L -139.4,-33 L -128,8 L -108,20 A 107,106 0 0,0 108,20 L 128,8 L 139.4,-33 L 46,-49.5 Z"
                fill={fillSoft}
                stroke={outlinePrimary}
                strokeWidth="2.0"
                strokeLinejoin="round"
              />
              <path
                d="M -96,10 A 96,95 0 0,0 96,10"
                fill="none"
                stroke={outlineSecondary}
                strokeWidth="1.2"
                strokeDasharray="6 3"
              />
              <line x1="-50" y1="-47" x2="-135" y2="-31" stroke={accentRed} strokeWidth="2.4" />
              <line x1="50" y1="-47" x2="135" y2="-31" stroke={accentRed} strokeWidth="2.4" />
            </g>

            {/* Dynamic Central Sphere Plan Circle + Brow-Line Groove Arc */}
            <g transform={`scale(${hs})`}>
              <circle cx="0" cy="0" r="71.4" fill={fillSoft} stroke={outlinePrimary} strokeWidth="2.0" />
              <line x1="-60" y1="-38.8" x2="60" y2="-38.8" stroke={accentBlue} strokeWidth="1.2" strokeDasharray="3 2" />
              <polygon points="-38,-62 -38,-74 38,-74 38,-62" fill={fillSoft} stroke={outlinePrimary} strokeWidth="1.5" />
              <circle cx="-30" cy="-18" r="11.5" fill="none" stroke={outlineSecondary} strokeWidth="1.2" />
              <circle cx="30" cy="-18" r="11.5" fill="none" stroke={outlineSecondary} strokeWidth="1.2" />
            </g>

            <text x="116" y="-56" fill={accentBlue} fontSize="10.5" fontFamily="JetBrains Mono, monospace">
              后环 Ø{dims.rearRingOuterDia} mm
            </text>
            <line x1="114" y1="-51" x2="72" y2="79" stroke={accentBlue} strokeWidth="0.9" />
            <text x="-162" y="96" fill={accentOrange} fontSize="10" fontFamily="JetBrains Mono, monospace">
              底座 Ø{dims.baseBottomDia} mm
            </text>
          </g>

          {/* ================================================================= */}
          {/* VIEW D: HOLLOW SHELL WALL CROSS-SECTION (纯外壳壁厚剖面图)        */}
          {/* ================================================================= */}
          <g transform="translate(885, 588)">
            <text x="-260" y="-168" fill={outlinePrimary} fontSize="13" fontWeight="700" fontFamily="Noto Sans SC, sans-serif">
              D. 纯外壳壁厚与拼合结构剖面图（Section A-A）
            </text>
            <text x="-260" y="-150" fill={outlineSecondary} fontSize="11" fontFamily="JetBrains Mono, monospace">
              空心球内径 Ø{dims.hollowSphereInnerDia} mm · 均匀壁厚 t={config.wallThicknessMm.toFixed(1)} mm · 零电路干扰
            </text>

            {/* Outer Hatched Hollow Sphere Wall */}
            <circle cx="0" cy="-38" r="71.4" fill="url(#sectionHatch)" stroke={outlinePrimary} strokeWidth="1.8" />
            <circle cx="0" cy="-38" r="61" fill={bg} stroke={outlinePrimary} strokeWidth="1.4" />

            {/* Front Snap-In Optic Plate (SHL-05) */}
            <rect x="55" y="-73" width="11" height="70" fill={blackCavity} stroke={accentGreen} strokeWidth="1.4" />
            <circle cx="68" cy="-53" r="8" fill="none" stroke={accentGreen} strokeWidth="1.4" />
            <circle cx="68" cy="-23" r="8" fill="none" stroke={accentGreen} strokeWidth="1.4" />

            {/* Split Seam Lip */}
            <line x1="0" y1="-109.4" x2="0" y2="-99" stroke={accentBlue} strokeWidth="2.4" />
            <line x1="0" y1="23" x2="0" y2="33.4" stroke={accentBlue} strokeWidth="2.4" />

            {/* Hollow Tapered Base & Cylindrical Neck Cutaway */}
            <path
              d="M -39,34 L -39,62 L -48,66 L -78,94 L 78,94 L 48,66 L 39,62 L 39,34 L 29,34 L 29,65 L 64,86 L -64,86 L -29,65 L -29,34 Z"
              fill="url(#sectionHatch)"
              stroke={outlinePrimary}
              strokeWidth="1.6"
            />
            <rect x="-70" y="89" width="140" height="5" fill={amberFill} stroke={accentOrange} strokeWidth="1" />

            <text x="0" y="-42" textAnchor="middle" fill={outlineSecondary} fontSize="11" fontFamily="Noto Sans SC, sans-serif">
              纯空心球壳内腔
            </text>
            <text x="0" y="-25" textAnchor="middle" fill={accentBlue} fontSize="11.5" fontWeight="600" fontFamily="JetBrains Mono, monospace">
              Ø{dims.hollowSphereInnerDia} mm
            </text>
            <text x="0" y="-9" textAnchor="middle" fill={outlineSecondary} fontSize="9.5" fontFamily="Noto Sans SC, sans-serif">
              （本期纯外壳直出，后期可无损扩装）
            </text>

            <line x1="-66" y1="-80" x2="-130" y2="-108" stroke={outlinePrimary} strokeWidth="0.9" />
            <text x="-134" y="-110" textAnchor="end" fill={outlinePrimary} fontSize="10.5" fontFamily="JetBrains Mono, monospace">
              壁厚 t = {config.wallThicknessMm.toFixed(1)} mm
            </text>

            <line x1="0" y1="-104" x2="94" y2="-122" stroke={accentBlue} strokeWidth="0.9" />
            <text x="98" y="-120" fill={accentBlue} fontSize="10" fontFamily="Noto Sans SC, sans-serif">
              止口子母槽（±{config.clearanceMm.toFixed(2)} mm）
            </text>

            <line x1="70" y1="91" x2="112" y2="91" stroke={accentOrange} strokeWidth="0.9" />
            <text x="116" y="94" fill={accentOrange} fontSize="10" fontFamily="Noto Sans SC, sans-serif">
              2.5mm 防滑垫槽
            </text>
          </g>

          {/* ================================================================= */}
          {/* FORMAL ENGINEERING TITLE BLOCK (标题栏)                           */}
          {/* ================================================================= */}
          <g transform="translate(24, 706)">
            <rect x="0" y="0" width="1152" height="110" fill={fillSoft} stroke={outlinePrimary} strokeWidth="1.4" />
            <line x1="360" y1="0" x2="360" y2="110" stroke={outlinePrimary} strokeWidth="1" />
            <line x1="660" y1="0" x2="660" y2="110" stroke={outlinePrimary} strokeWidth="1" />
            <line x1="920" y1="0" x2="920" y2="110" stroke={outlinePrimary} strokeWidth="1" />
            <line x1="360" y1="55" x2="1152" y2="55" stroke={outlineSecondary} strokeWidth="0.8" />

            <text x="18" y="28" fill={outlineSecondary} fontSize="10" fontFamily="Noto Sans SC, sans-serif">
              图纸名称 / DRAWING TITLE
            </text>
            <text x="18" y="58" fill={outlinePrimary} fontSize="18" fontWeight="700" fontFamily="Noto Sans SC, sans-serif">
              Super Asurada 1:1 纯外壳总装图
            </text>
            <text x="18" y="84" fill={accentBlue} fontSize="11" fontFamily="JetBrains Mono, monospace">
              ANIME STANDARD RATIO · D=Ø{dims.sphereDiameter} · {presetInfo?.shortLabel ?? scaleLabel}
            </text>

            <text x="378" y="24" fill={outlineSecondary} fontSize="10" fontFamily="Noto Sans SC, sans-serif">
              外壳壁厚与装配公差
            </text>
            <text x="378" y="45" fill={outlinePrimary} fontSize="12.5" fontWeight="600" fontFamily="JetBrains Mono, monospace">
              壁厚 {config.wallThicknessMm.toFixed(1)} mm · 公差 ±{config.clearanceMm.toFixed(2)} mm
            </text>
            <text x="378" y="76" fill={outlineSecondary} fontSize="10" fontFamily="Noto Sans SC, sans-serif">
              车载耐温推荐材料（≥ 90°C）
            </text>
            <text x="378" y="97" fill={accentOrange} fontSize="12" fontWeight="600" fontFamily="Noto Sans SC, sans-serif">
              ASA / 耐高温 PETG（车内禁用 PLA）
            </text>

            <text x="678" y="24" fill={outlineSecondary} fontSize="10" fontFamily="Noto Sans SC, sans-serif">
              整机外形包络 (宽W × 深D × 高H)
            </text>
            <text x="678" y="45" fill={outlinePrimary} fontSize="12.5" fontWeight="600" fontFamily="JetBrains Mono, monospace">
              {dims.totalWingspan} × {dims.totalDepth} × {dims.totalHeight} mm
            </text>
            <text x="678" y="76" fill={outlineSecondary} fontSize="10" fontFamily="Noto Sans SC, sans-serif">
              纯外壳分件总数 / 预估净重
            </text>
            <text x="678" y="97" fill={outlinePrimary} fontSize="12" fontWeight="600" fontFamily="JetBrains Mono, monospace">
              {spec.totals.partCount} 件（6 组编码）· 约 {spec.totals.totalWeightGrams} g
            </text>

            <text x="938" y="24" fill={outlineSecondary} fontSize="10" fontFamily="Noto Sans SC, sans-serif">
              图号 / DOC ID
            </text>
            <text x="938" y="45" fill={outlinePrimary} fontSize="12.5" fontWeight="600" fontFamily="JetBrains Mono, monospace">
              ASR-01-ANM-{Math.round(config.scaleFactor * 100)}
            </text>
            <text x="938" y="76" fill={outlineSecondary} fontSize="10" fontFamily="Noto Sans SC, sans-serif">
              单位 / 规范基准
            </text>
            <text x="938" y="97" fill={outlinePrimary} fontSize="12" fontWeight="600" fontFamily="JetBrains Mono, monospace">
              mm · 原著动画正视
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
};
