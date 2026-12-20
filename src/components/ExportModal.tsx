import React, { useState } from 'react';
import { Check, Copy, Download, FileText, Package, Printer, X } from 'lucide-react';
import type { ComputedSpec } from '../data/asuradaSpec';
import {
  downloadDimensionMarkdown,
  exportAsuradaSTL,
  generateDimensionMarkdown,
} from '../utils/exportUtils';

interface ExportModalProps {
  open: boolean;
  onClose: () => void;
  spec: ComputedSpec;
}

export const ExportModal: React.FC<ExportModalProps> = ({ open, onClose, spec }) => {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const scalePct = Math.round(spec.config.scaleFactor * 100);

  const handleCopyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(generateDimensionMarkdown(spec));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      downloadDimensionMarkdown(spec);
    }
  };

  const handlePrintPdf = () => {
    onClose();
    setTimeout(() => window.print(), 120);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
    >
      <div className="w-full max-w-2xl rounded-lg border border-white/12 bg-[#141A23] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <div>
            <h2 id="export-modal-title" className="text-base font-semibold text-white">
              导出阿斯拉达外壳尺寸文档与 3D 打印 STL
            </h2>
            <p className="mt-0.5 text-xs text-slate-400 font-mono-num">
              纯外壳 6 件组 · 整机 {scalePct}% · 球头 {Math.round(spec.config.headScale * 100)}% / 双翼{' '}
              {Math.round(spec.config.wingScale * 100)}%（长{Math.round(spec.config.wingLengthScale * 100)}/宽
              {Math.round(spec.config.wingWidthScale * 100)}/高
              {Math.round(spec.config.wingHeightScale * 100)}%） · 翼展 {spec.dims.totalWingspan} × 球径 Ø
              {spec.dims.sphereDiameter} mm
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭导出窗口"
            className="rounded-md p-2 text-slate-400 hover:bg-white/5 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[78vh] overflow-y-auto">
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-slate-300">01. 外壳工程尺寸制作文档</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={handlePrintPdf}
                className="flex flex-col items-start gap-2 rounded-lg border border-sky-500/35 bg-sky-500/10 p-4 text-left hover:bg-sky-500/18 transition-colors"
              >
                <Printer className="w-4 h-4 text-sky-400" />
                <div>
                  <div className="text-xs font-semibold text-white">打印 / 存为 A4 PDF</div>
                  <div className="mt-0.5 text-[11px] text-slate-400">
                    白底工程规格书，含 6 组外壳尺寸与耗材表
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => downloadDimensionMarkdown(spec)}
                className="flex flex-col items-start gap-2 rounded-lg border border-white/10 bg-[#0D1117] p-4 text-left hover:border-white/25 transition-colors"
              >
                <FileText className="w-4 h-4 text-slate-300" />
                <div>
                  <div className="text-xs font-semibold text-white">下载 Markdown 文档</div>
                  <div className="mt-0.5 text-[11px] text-slate-400">
                    完整毫米尺寸表、切片参数与制作步骤 (.md)
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={handleCopyMarkdown}
                className="flex flex-col items-start gap-2 rounded-lg border border-white/10 bg-[#0D1117] p-4 text-left hover:border-white/25 transition-colors"
              >
                {copied ? (
                  <Check className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Copy className="w-4 h-4 text-slate-300" />
                )}
                <div>
                  <div className="text-xs font-semibold text-white">
                    {copied ? '已复制到剪贴板' : '复制纯文本尺寸表'}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-400">
                    直接发给 3D 打印代工或保存备忘
                  </div>
                </div>
              </button>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-slate-300">
                02. 3D 打印外壳 STL 模型（精确毫米 · Z 轴朝上）
              </h3>
              <button
                type="button"
                onClick={() =>
                  exportAsuradaSTL(
                    spec.config.scaleFactor,
                    'ALL',
                    spec.config.headScale,
                    spec.config.wingScale,
                    spec.config.wingLengthScale,
                    spec.config.wingWidthScale,
                    spec.config.wingHeightScale,
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-md bg-sky-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-sky-400 transition-colors whitespace-nowrap"
              >
                <Package className="w-3.5 h-3.5" />
                导出外壳合体 STL（快速验证）
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {spec.parts.map((part) => (
                <button
                  key={part.id}
                  type="button"
                  onClick={() =>
                    exportAsuradaSTL(
                      spec.config.scaleFactor,
                      part.id,
                      spec.config.headScale,
                      spec.config.wingScale,
                      spec.config.wingLengthScale,
                      spec.config.wingWidthScale,
                      spec.config.wingHeightScale,
                    )
                  }
                  className="flex items-center justify-between gap-3 rounded-md border border-white/10 bg-[#0D1117] px-3.5 py-2.5 text-left hover:border-sky-500/40 hover:bg-[#111927] transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-mono-num font-semibold text-sky-400">{part.id}</span>
                      <span className="font-medium text-white truncate">{part.name}</span>
                    </div>
                    <div className="mt-0.5 font-mono-num text-[11px] text-slate-500">
                      {part.dimsMm.w} × {part.dimsMm.d} × {part.dimsMm.h} mm · 约 {part.weightGrams}g
                    </div>
                  </div>
                  <Download className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
