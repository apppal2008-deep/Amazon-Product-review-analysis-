import React, { useMemo, useState } from 'react';
import { Copy, Check, Download } from 'lucide-react';
import type {
  CleaningConfig,
  ModelConfig,
  ReviewRecord,
  SplitConfig,
  VectorizerConfig,
} from '../ml/types';
import {
  buildColabCells,
  generateIpynbJson,
  generatePythonScript,
} from '../ml/notebookGenerator';

interface ColabNotebookViewProps {
  reviews: ReviewRecord[];
  cleaningConfig: CleaningConfig;
  vectorizerConfig: VectorizerConfig;
  splitConfig: SplitConfig;
  modelConfig: ModelConfig;
}

export const ColabNotebookView: React.FC<ColabNotebookViewProps> = ({
  reviews,
  cleaningConfig,
  vectorizerConfig,
  splitConfig,
  modelConfig,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const cells = useMemo(
    () => buildColabCells(cleaningConfig, vectorizerConfig, splitConfig, modelConfig),
    [cleaningConfig, vectorizerConfig, splitConfig, modelConfig]
  );

  const handleCopyCell = async (id: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  };

  const handleCopyAll = async () => {
    const script = generatePythonScript(
      cleaningConfig,
      vectorizerConfig,
      splitConfig,
      modelConfig
    );
    await handleCopyCell('all', script);
  };

  const triggerDownload = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleDownloadIpynb = () => {
    const ipynb = generateIpynbJson(
      cleaningConfig,
      vectorizerConfig,
      splitConfig,
      modelConfig
    );
    triggerDownload(
      ipynb,
      'Amazon_Product_Review_Sentiment_Analysis.ipynb',
      'application/x-ipynb+json'
    );
  };

  const handleDownloadCsv = () => {
    const escapeCsv = (val: string) => `"${val.replace(/"/g, '""')}"`;
    const header = 'id,product_title,category,rating,review_text,sentiment';
    const rows = reviews.map(
      (r) =>
        `${escapeCsv(r.id)},${escapeCsv(r.productTitle)},${escapeCsv(r.category)},${r.rating},${escapeCsv(r.rawText)},${r.sentiment}`
    );
    triggerDownload([header, ...rows].join('\n'), 'amazon_product_reviews.csv', 'text/csv');
  };

  return (
    <div className="space-y-6">
      <section className="bg-neutral-900 border border-neutral-800 rounded-lg p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-yellow-400">
              Google Colab Notebook & Scikit-learn Pipeline Export
            </h2>
            <p className="mt-1 text-sm text-neutral-300 max-w-2xl">
              Every code cell below is dynamically synchronized with your active preprocessing flags, TF-IDF parameters, train/test split, and classifier settings using Python, Pandas, NumPy, and Scikit-learn.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-yellow-300 bg-neutral-950 border border-yellow-400/40 hover:bg-neutral-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              Export Dataset CSV
            </button>
            <button
              type="button"
              onClick={handleCopyAll}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-yellow-300 bg-neutral-950 border border-yellow-400/40 hover:bg-neutral-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedId === 'all' ? (
                <Check className="w-3.5 h-3.5 text-yellow-400" aria-hidden="true" />
              ) : (
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              {copiedId === 'all' ? 'Copied Python' : 'Copy Python Script'}
            </button>
            <button
              type="button"
              onClick={handleDownloadIpynb}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-neutral-950 bg-yellow-400 hover:bg-yellow-300 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              Download .ipynb
            </button>
          </div>
        </div>
      </section>

      <div className="space-y-4">
        {cells.map((cell, index) => (
          <section
            key={cell.id}
            className="bg-neutral-900 border border-neutral-800 rounded-lg overflow-hidden"
          >
            <div className="px-4 py-2.5 border-b border-neutral-800 bg-neutral-950 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-xs font-mono text-yellow-400 tabular-nums shrink-0">
                  [{index + 1}]
                </span>
                <h3 className="text-xs font-semibold text-yellow-300 truncate">{cell.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => handleCopyCell(cell.id, cell.source)}
                aria-label={`Copy ${cell.title}`}
                className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-neutral-300 hover:text-yellow-300 hover:bg-neutral-800 rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedId === cell.id ? (
                  <Check className="w-3 h-3 text-yellow-400" aria-hidden="true" />
                ) : (
                  <Copy className="w-3 h-3" aria-hidden="true" />
                )}
                {copiedId === cell.id ? 'Copied' : 'Copy'}
              </button>
            </div>
            <pre className="p-4 text-xs font-mono text-neutral-100 bg-neutral-950 overflow-x-auto leading-relaxed">
              <code>{cell.source}</code>
            </pre>
          </section>
        ))}
      </div>
    </div>
  );
};
