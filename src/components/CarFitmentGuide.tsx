import React, { useState } from 'react';
import { SHELL_BOM, type ComputedSpec } from '../data/asuradaSpec';

interface CarFitmentGuideProps {
  spec: ComputedSpec;
}

export const CarFitmentGuide: React.FC<CarFitmentGuideProps> = ({ spec }) => {
  const [stageFilter, setStageFilter] = useState<'全部' | '打印耗材' | '外壳组装与涂装' | '装车固定'>('全部');
  const [dashDepthMm, setDashDepthMm] = useState(230);
  const [windshieldAngleDeg, setWindshieldAngleDeg] = useState(34);
  const [eyeAboveDashMm, setEyeAboveDashMm] = useState(320);
  const [mountFromGlassMm, setMountFromGlassMm] = useState(110);

  const { dims } = spec;

  const frontEdgeDistFromGlass = Math.max(10, mountFromGlassMm - dims.totalDepth * 0.48);
  const glassHeightAtUnit = Math.round(
    frontEdgeDistFromGlass * Math.tan((windshieldAngleDeg * Math.PI) / 180) + 55,
  );
  const glassClearanceMm = Math.round(glassHeightAtUnit - dims.totalHeight);

  const sightlineClear = dims.totalHeight <= eyeAboveDashMm * 0.45;
  const depthFits = dashDepthMm >= dims.totalDepth + 50;
  const glassFits = glassClearanceMm >= 25;
  const overallSafe = sightlineClear && depthFits && glassFits;

  const filteredBom =
    stageFilter === '全部'
      ? SHELL_BOM
      : SHELL_BOM.filter((item) => item.stage === stageFilter);

  return (
    <div className="mx-auto max-w-[1320px] px-6 py-8 space-y-10">
      {/* Header */}
      <div className="pb-6 border-b border-white/10">
        <p className="text-xs text-sky-400 font-medium mb-1.5">
          日常车中控台适配 · 无损固定方案 · 纯外壳件物料清单
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
          日常车装车空间校验与外壳制作耗材清单
        </h1>
        <p className="mt-2 text-sm text-slate-400 max-w-2xl">
          当前外壳总高 {dims.totalHeight} mm、总翼展 {dims.totalWingspan} mm、紧凑锥台底座 Ø{dims.baseBottomDia} mm。打印前可先测一下中控台尺寸，确认无玻璃干涉且不影响前向驾驶视野。
        </p>
      </div>

      {/* Interactive Dashboard Clearance & Sightline Calculator */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 rounded-lg border border-white/10 bg-[#141A23] p-6 space-y-5">
          <div>
            <h2 className="text-base font-semibold text-white">01. 实车中控台空间与视野校验器</h2>
            <p className="text-xs text-slate-400 mt-1">
              拖动滑块输入您日常车型的中控台估算尺寸，实时校验是否碰前挡玻璃或遮挡视线。
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-300">中控台平面可用深度</span>
                <span className="font-mono-num text-sky-400">{dashDepthMm} mm</span>
              </div>
              <input
                type="range"
                min={140}
                max={380}
                step={10}
                value={dashDepthMm}
                onChange={(e) => setDashDepthMm(Number(e.target.value))}
                className="cad-slider w-full"
              />
              <p className="mt-1 text-xs text-slate-500">常见轿车 190–260 mm，SUV 240–340 mm</p>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-300">底座中心距前挡玻璃底边</span>
                <span className="font-mono-num text-sky-400">{mountFromGlassMm} mm</span>
              </div>
              <input
                type="range"
                min={60}
                max={220}
                step={5}
                value={mountFromGlassMm}
                onChange={(e) => setMountFromGlassMm(Number(e.target.value))}
                className="cad-slider w-full"
              />
              <p className="mt-1 text-xs text-slate-500">越靠近驾驶员方向，前挡玻璃上方空间越大</p>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-300">前挡风玻璃倾斜角</span>
                <span className="font-mono-num text-sky-400">{windshieldAngleDeg}°</span>
              </div>
              <input
                type="range"
                min={24}
                max={52}
                step={1}
                value={windshieldAngleDeg}
                onChange={(e) => setWindshieldAngleDeg(Number(e.target.value))}
                className="cad-slider w-full"
              />
              <p className="mt-1 text-xs text-slate-500">轿跑 26–32°，家用三厢/SUV 33–40°</p>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-300">眼睛高出中控台面高度</span>
                <span className="font-mono-num text-sky-400">{eyeAboveDashMm} mm</span>
              </div>
              <input
                type="range"
                min={220}
                max={460}
                step={10}
                value={eyeAboveDashMm}
                onChange={(e) => setEyeAboveDashMm(Number(e.target.value))}
                className="cad-slider w-full"
              />
              <p className="mt-1 text-xs text-slate-500">常见正常坐姿约 280–360 mm</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-lg border border-white/10 bg-[#141A23] p-6 flex flex-col justify-between">
          <div>
            <div className="text-xs text-slate-400">
              当前外壳比例适配结论（{Math.round(spec.config.scaleFactor * 100)}%）
            </div>
            <div
              className={`mt-2 text-xl font-bold ${
                overallSafe ? 'text-emerald-400' : 'text-amber-400'
              }`}
            >
              {overallSafe ? '适配良好 — 视野与前挡余量充足' : '建议后移安装位或改用 85% 紧凑比例'}
            </div>

            <dl className="mt-5 space-y-3 text-xs border-t border-white/10 pt-4">
              <div className="flex items-center justify-between">
                <dt className="text-slate-400">球顶距前挡风玻璃余量</dt>
                <dd className={`font-mono-num font-semibold ${glassFits ? 'text-emerald-400' : 'text-red-400'}`}>
                  {glassClearanceMm >= 0 ? `+${glassClearanceMm} mm` : `${glassClearanceMm} mm（干涉）`}
                  {' · '}
                  {glassFits ? '通过' : '余量不足'}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-slate-400">中控台纵深余量</dt>
                <dd className={`font-mono-num font-semibold ${depthFits ? 'text-emerald-400' : 'text-amber-400'}`}>
                  剩余 {Math.round(dashDepthMm - dims.totalDepth)} mm · {depthFits ? '通过' : '台面偏浅'}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-slate-400">行车前向视野校验</dt>
                <dd className={`font-semibold ${sightlineClear ? 'text-emerald-400' : 'text-amber-400'}`}>
                  {sightlineClear ? '低重心无视野遮挡' : '建议缩小至 85% 比例'}
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-5 border-t border-white/10 pt-4 text-xs text-slate-400 leading-relaxed">
            装车安全提醒：底座请安装在中控台居中位置，严格避开副驾安全气囊爆开区；外壳轻量化打印后建议在底座内加 60–80g 配重片防侧倾。
          </div>
        </div>
      </section>

      {/* 3 Mounting Options */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-white">02. 三种日常车无损固定方式</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              title: '方案 A：PU 纳米防滑垫 + 底座配重（推荐首装）',
              meta: '零胶痕 · 随时可拿回家打磨喷漆',
              desc: '在 SHL-06 紧凑锥台底座内部黏入 60–80g 贴片配重块，底槽贴 2.5mm 汽车级 PU 防滑垫，日常平稳驾驶稳固，后期升级内部结构时随时拿走。',
            },
            {
              title: '方案 B：耐高温 3M VHB 5952F 汽车胶',
              meta: '耐温 120°C · 急刹过弯零位移',
              desc: '中控台先用酒精棉脱脂，将圆环状 3M VHB 黑色泡棉胶嵌入底座 2.5mm 凹槽粘牢，后期用热风吹软+鱼线即可无损拆下。',
            },
            {
              title: '方案 C：薄型磁吸快拆底盘',
              meta: '一秒拿取 · 防夏季露天极端暴晒',
              desc: '台面粘一片 Ø45mm 黑色磁吸盘，SHL-06 底座内嵌引磁片。平时稳固吸附在车内，露天长停暴晒时顺手摘下收进扶手箱。',
            },
          ].map((opt) => (
            <div key={opt.title} className="rounded-lg border border-white/10 bg-[#141A23] p-5">
              <h3 className="text-sm font-semibold text-white">{opt.title}</h3>
              <p className="mt-1 text-xs text-sky-400">{opt.meta}</p>
              <p className="mt-3 text-xs text-slate-400 leading-relaxed">{opt.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Shell-Only Materials & Hardware BOM */}
      <section className="space-y-4 pb-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-white">03. 纯外壳制作耗材与五金清单</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              本期仅制作外观外壳件，不含任何电路或舵机物料，全套材料成本约 ¥120 左右即可做出高还原度成品。
            </p>
          </div>
          <div className="flex items-center gap-1 bg-[#141A23] border border-white/10 p-1 rounded-md">
            {(['全部', '打印耗材', '外壳组装与涂装', '装车固定'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStageFilter(tab)}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                  stageFilter === tab
                    ? 'bg-[#1F2937] text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto rounded-lg border border-white/10 bg-[#121720]">
          <table className="w-full text-left border-collapse min-w-[820px]">
            <thead>
              <tr className="border-b border-white/10 text-xs text-slate-400 bg-[#161C26]">
                <th className="py-3 px-4 font-medium">编号</th>
                <th className="py-3 px-4 font-medium">物料名称与规格</th>
                <th className="py-3 px-4 font-medium">数量</th>
                <th className="py-3 px-4 font-medium">类别</th>
                <th className="py-3 px-4 font-medium">预估费用</th>
                <th className="py-3 px-4 font-medium">用途说明</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8 text-xs">
              {filteredBom.map((item) => (
                <tr key={item.code} className="hover:bg-white/[0.02]">
                  <td className="py-3.5 px-4 font-mono-num text-sky-400 font-semibold whitespace-nowrap">
                    {item.code}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-white">{item.name}</div>
                    <div className="mt-0.5 font-mono-num text-slate-400">{item.spec}</div>
                  </td>
                  <td className="py-3.5 px-4 font-mono-num text-slate-200 whitespace-nowrap">
                    {item.qty}
                  </td>
                  <td className="py-3.5 px-4 text-slate-300 whitespace-nowrap">{item.stage}</td>
                  <td className="py-3.5 px-4 font-mono-num text-slate-200 whitespace-nowrap">
                    {item.estPriceCny}
                  </td>
                  <td className="py-3.5 px-4 text-slate-400 max-w-md leading-relaxed">
                    {item.purpose}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
