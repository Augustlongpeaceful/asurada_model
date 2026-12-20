/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import {
  computeAsuradaSpec,
  type ParametricConfig,
  type PartId,
} from './data/asuradaSpec';
import { AsuradaViewport } from './three/AsuradaViewport';
import { BlueprintDrawings } from './components/BlueprintDrawings';
import { PartsAndPrintGuide } from './components/PartsAndPrintGuide';
import { CarFitmentGuide } from './components/CarFitmentGuide';
import { ExportModal } from './components/ExportModal';
import { PrintableSpecSheet } from './components/PrintableSpecSheet';

type ViewId = '3d' | 'blueprint' | 'parts' | 'fitment';

const STORAGE_KEY = 'asurada_shell_cad_config_v6';

const DEFAULT_CONFIG: ParametricConfig = {
  scalePreset: 'standard-100',
  scaleFactor: 1.0,
  headScale: 1.05,
  wingScale: 0.95,
  wingLengthScale: 1.0,
  wingWidthScale: 1.0,
  wingHeightScale: 1.0,
  wallThicknessMm: 2.5,
  clearanceMm: 0.2,
  opticMode: 'normal',
  finish: 'anime-navy',
};

function loadSavedConfig(): ParametricConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CONFIG;
    const parsed = JSON.parse(raw) as Partial<ParametricConfig>;
    return {
      ...DEFAULT_CONFIG,
      ...parsed,
      headScale: typeof parsed.headScale === 'number' ? parsed.headScale : DEFAULT_CONFIG.headScale,
      wingScale: typeof parsed.wingScale === 'number' ? parsed.wingScale : DEFAULT_CONFIG.wingScale,
      wingLengthScale:
        typeof parsed.wingLengthScale === 'number'
          ? parsed.wingLengthScale
          : DEFAULT_CONFIG.wingLengthScale,
      wingWidthScale:
        typeof parsed.wingWidthScale === 'number'
          ? parsed.wingWidthScale
          : DEFAULT_CONFIG.wingWidthScale,
      wingHeightScale:
        typeof parsed.wingHeightScale === 'number'
          ? parsed.wingHeightScale
          : DEFAULT_CONFIG.wingHeightScale,
    };
  } catch {
    return DEFAULT_CONFIG;
  }
}

const NAV_ITEMS: Array<{ id: ViewId; label: string }> = [
  { id: '3d', label: '3D 外壳模型' },
  { id: 'blueprint', label: '三视图尺寸' },
  { id: 'parts', label: '外壳分件清单' },
  { id: 'fitment', label: '装车与耗材' },
];

export default function App() {
  const [activeView, setActiveView] = useState<ViewId>('3d');
  const [config, setConfig] = useState<ParametricConfig>(loadSavedConfig);
  const [selectedPartId, setSelectedPartId] = useState<PartId | null>(null);
  const [exportOpen, setExportOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // Ignore storage quota errors
    }
  }, [config]);

  const spec = useMemo(() => computeAsuradaSpec(config), [config]);

  const handleUpdateConfig = (partial: Partial<ParametricConfig>) => {
    setConfig((prev) => ({ ...prev, ...partial }));
  };

  const handleInspectPartIn3D = (id: PartId) => {
    setSelectedPartId(id);
    setActiveView('3d');
  };

  return (
    <>
      <div className="no-print min-h-screen flex flex-col bg-[#0D1117] text-[#E6EDF3]">
        {/* Strict 3-Zone Top Bar Contract */}
        <header className="sticky top-0 z-30 h-14 flex items-center justify-between gap-8 px-6 border-b border-white/10 bg-[#0D1117]">
          <button
            type="button"
            onClick={() => setActiveView('3d')}
            className="font-display text-base font-bold tracking-wide text-white whitespace-nowrap shrink-0 hover:text-sky-400 transition-colors"
          >
            阿斯拉达 1:1 外壳图纸
          </button>

          <nav className="flex items-center gap-6 overflow-x-auto" aria-label="主工作区导航">
            {NAV_ITEMS.map((item) => {
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveView(item.id)}
                  className={`relative py-4 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active ? 'text-white' : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute inset-x-0 bottom-0 h-0.5 bg-sky-400" />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setExportOpen(true)}
              className="rounded-md bg-sky-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-400 transition-colors whitespace-nowrap shrink-0"
            >
              导出尺寸文档
            </button>
          </div>
        </header>

        <main className={activeView === '3d' ? 'flex-1 h-[calc(100vh-56px)]' : 'flex-1'}>
          {activeView === '3d' && (
            <AsuradaViewport
              spec={spec}
              config={config}
              onUpdateConfig={handleUpdateConfig}
              selectedPartId={selectedPartId}
              onSelectPart={setSelectedPartId}
            />
          )}

          {activeView === 'blueprint' && (
            <BlueprintDrawings
              spec={spec}
              config={config}
              onUpdateConfig={handleUpdateConfig}
            />
          )}

          {activeView === 'parts' && (
            <PartsAndPrintGuide
              spec={spec}
              config={config}
              onUpdateConfig={handleUpdateConfig}
              onInspectPartIn3D={handleInspectPartIn3D}
            />
          )}

          {activeView === 'fitment' && <CarFitmentGuide spec={spec} />}
        </main>
      </div>

      <ExportModal open={exportOpen} onClose={() => setExportOpen(false)} spec={spec} />
      <PrintableSpecSheet spec={spec} />
    </>
  );
}
