import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import type { SplitConfig, TrainedPipeline, VectorizerConfig } from '../ml/types';

interface FeaturesSplitViewProps {
  pipeline: TrainedPipeline;
  vectorizerConfig: VectorizerConfig;
  splitConfig: SplitConfig;
  onVectorizerConfigChange: (next: VectorizerConfig) => void;
  onSplitConfigChange: (next: SplitConfig) => void;
}

export const FeaturesSplitView: React.FC<FeaturesSplitViewProps> = ({
  pipeline,
  vectorizerConfig,
  splitConfig,
  onVectorizerConfigChange,
  onSplitConfigChange,
}) => {
  const [termFilter, setTermFilter] = useState('');

  const vocabRows = useMemo(() => {
    const q = termFilter.trim().toLowerCase();
    return pipeline.vocabulary
      .map((term, idx) => ({
        term,
        idf: pipeline.idf[idx] ?? 0,
        weight: pipeline.weights[idx] ?? 0,
      }))
      .filter((row) => (!q ? true : row.term.includes(q)))
      .sort((a, b) => Math.abs(b.weight) - Math.abs(a.weight))
      .slice(0, 80);
  }, [pipeline, termFilter]);

  const { metrics } = pipeline;
  const totalSamples = metrics.trainSamples + metrics.testSamples;
  const trainPct = totalSamples > 0 ? Math.round((metrics.trainSamples / totalSamples) * 100) : 80;
  const testPct = 100 - trainPct;

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* TF-IDF Vectorizer Configuration */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-lg p-6 space-y-5">
          <div>
            <h2 className="text-base font-semibold text-yellow-400">
              TF-IDF Feature Extraction Settings
            </h2>
            <p className="mt-1 text-sm text-neutral-300">
              Convert cleaned review strings into normalized numerical matrices using smoothed IDF weighting.
            </p>
          </div>

          <div>
            <span className="block text-xs font-medium text-yellow-300 mb-1.5">
              N-gram Range (ngram_range)
            </span>
            <div className="grid grid-cols-2 gap-1 p-1 bg-neutral-950 border border-neutral-800 rounded-lg">
              <button
                type="button"
                onClick={() => onVectorizerConfigChange({ ...vectorizerConfig, ngramMax: 1 })}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  vectorizerConfig.ngramMax === 1
                    ? 'bg-yellow-400 text-neutral-950 font-semibold'
                    : 'text-neutral-300 hover:text-yellow-300'
                }`}
              >
                (1, 1) Unigrams Only
              </button>
              <button
                type="button"
                onClick={() => onVectorizerConfigChange({ ...vectorizerConfig, ngramMax: 2 })}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  vectorizerConfig.ngramMax === 2
                    ? 'bg-yellow-400 text-neutral-950 font-semibold'
                    : 'text-neutral-300 hover:text-yellow-300'
                }`}
              >
                (1, 2) Unigrams + Bigrams
              </button>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <label htmlFor="max-features-slider" className="font-medium text-neutral-300">
                Max Vocabulary Features (max_features)
              </label>
              <span className="font-mono tabular-nums text-yellow-400">
                {vectorizerConfig.maxFeatures}
              </span>
            </div>
            <input
              id="max-features-slider"
              type="range"
              min={100}
              max={1200}
              step={50}
              value={vectorizerConfig.maxFeatures}
              onChange={(e) =>
                onVectorizerConfigChange({
                  ...vectorizerConfig,
                  maxFeatures: Number(e.target.value),
                })
              }
              className="w-full accent-yellow-400 cursor-pointer"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="min-df-select" className="block text-xs font-medium text-yellow-300 mb-1.5">
                Min Doc Frequency (min_df)
              </label>
              <select
                id="min-df-select"
                value={vectorizerConfig.minDf}
                onChange={(e) =>
                  onVectorizerConfigChange({
                    ...vectorizerConfig,
                    minDf: Number(e.target.value),
                  })
                }
                className="w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-1.5 text-xs text-neutral-100 focus:border-yellow-400 focus:outline-none"
              >
                <option value={1}>1 document</option>
                <option value={2}>2 documents</option>
                <option value={3}>3 documents</option>
                <option value={4}>4 documents</option>
              </select>
            </div>

            <label
              className={`flex items-start gap-2.5 p-3 rounded-md border transition-colors cursor-pointer select-none ${
                vectorizerConfig.sublinearTf
                  ? 'bg-neutral-950 border-yellow-400/50 hover:border-yellow-400'
                  : 'bg-neutral-950/60 border-neutral-800 hover:border-neutral-700'
              }`}
            >
              <input
                type="checkbox"
                checked={vectorizerConfig.sublinearTf}
                onChange={(e) =>
                  onVectorizerConfigChange({
                    ...vectorizerConfig,
                    sublinearTf: e.target.checked,
                  })
                }
                className="mt-0.5 rounded border-neutral-600 bg-neutral-900 accent-yellow-400 focus:ring-yellow-400"
              />
              <div>
                <div className="text-xs font-medium text-neutral-100">Sublinear TF Scaling</div>
                <div className="text-[11px] text-neutral-400">Use 1 + log(tf)</div>
              </div>
            </label>
          </div>
        </div>

        {/* Train/Test Split Configuration */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-lg p-6 space-y-5">
          <div>
            <h2 className="text-base font-semibold text-yellow-400">
              Train / Test Split Strategy
            </h2>
            <p className="mt-1 text-sm text-neutral-300">
              Partition cleaned reviews before fitting TF-IDF to prevent data leakage onto the held-out evaluation set.
            </p>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <label htmlFor="test-size-slider" className="font-medium text-neutral-300">
                Test Split Ratio (test_size)
              </label>
              <span className="font-mono tabular-nums text-yellow-400">
                {testPct}% test / {trainPct}% train
              </span>
            </div>
            <input
              id="test-size-slider"
              type="range"
              min={0.1}
              max={0.4}
              step={0.05}
              value={splitConfig.testSize}
              onChange={(e) =>
                onSplitConfigChange({
                  ...splitConfig,
                  testSize: Number(e.target.value),
                })
              }
              className="w-full accent-yellow-400 cursor-pointer"
            />
          </div>

          {/* Visual Split Proportion Bar */}
          <div>
            <div className="flex justify-between text-xs font-mono tabular-nums text-neutral-300 mb-1.5">
              <span>
                X_train: {metrics.trainSamples} ({metrics.trainPositiveCount} Pos ·{' '}
                {metrics.trainNegativeCount} Neg)
              </span>
              <span>
                X_test: {metrics.testSamples} ({metrics.testPositiveCount} Pos ·{' '}
                {metrics.testNegativeCount} Neg)
              </span>
            </div>
            <div className="h-3 w-full bg-neutral-950 rounded-sm overflow-hidden flex border border-neutral-800">
              <div
                className="h-full bg-yellow-400 transition-all duration-200"
                style={{ width: `${trainPct}%` }}
                title={`Train set: ${metrics.trainSamples} reviews`}
              />
              <div
                className="h-full bg-neutral-600 transition-all duration-200"
                style={{ width: `${testPct}%` }}
                title={`Test set: ${metrics.testSamples} reviews`}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="random-state-input" className="block text-xs font-medium text-yellow-300 mb-1.5">
                Random Seed (random_state)
              </label>
              <input
                id="random-state-input"
                type="number"
                min={0}
                max={9999}
                value={splitConfig.randomState}
                onChange={(e) =>
                  onSplitConfigChange({
                    ...splitConfig,
                    randomState: Number(e.target.value) || 0,
                  })
                }
                className="w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-1.5 text-xs font-mono tabular-nums text-neutral-100 focus:border-yellow-400 focus:outline-none"
              />
            </div>

            <label
              className={`flex items-start gap-2.5 p-3 rounded-md border transition-colors cursor-pointer select-none ${
                splitConfig.stratify
                  ? 'bg-neutral-950 border-yellow-400/50 hover:border-yellow-400'
                  : 'bg-neutral-950/60 border-neutral-800 hover:border-neutral-700'
              }`}
            >
              <input
                type="checkbox"
                checked={splitConfig.stratify}
                onChange={(e) =>
                  onSplitConfigChange({
                    ...splitConfig,
                    stratify: e.target.checked,
                  })
                }
                className="mt-0.5 rounded border-neutral-600 bg-neutral-900 accent-yellow-400 focus:ring-yellow-400"
              />
              <div>
                <div className="text-xs font-medium text-neutral-100">Stratified Split</div>
                <div className="text-[11px] text-neutral-400">Keep 50/50 class balance</div>
              </div>
            </label>
          </div>
        </div>
      </section>

      {/* Sample TF-IDF Vector Matrix Preview */}
      <section className="bg-neutral-900 border border-neutral-800 rounded-lg p-6">
        <h2 className="text-base font-semibold text-yellow-400">
          Numerical Feature Vectors (Sparse TF-IDF Preview)
        </h2>
        <p className="mt-1 text-sm text-neutral-300">
          L2-normalized feature vectors generated for the first 6 reviews in X_train.
        </p>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-neutral-800 bg-neutral-950 text-xs font-medium text-yellow-400">
                <th className="py-2 px-3">Review ID</th>
                <th className="py-2 px-3">Label</th>
                <th className="py-2 px-3">Top TF-IDF Feature Entries (term : value)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800 text-xs">
              {pipeline.sampleMatrixPreview.map((row) => (
                <tr key={row.reviewId} className="hover:bg-neutral-800/50">
                  <td className="py-2.5 px-3 font-mono text-yellow-400/90 whitespace-nowrap">
                    {row.reviewId}
                  </td>
                  <td className="py-2.5 px-3 whitespace-nowrap font-medium">
                    <span className={row.label === 1 ? 'text-yellow-400' : 'text-red-400'}>
                      {row.label === 1 ? 'Positive (1)' : 'Negative (0)'}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 font-mono tabular-nums text-neutral-300">
                    {row.terms.map((t, i) => (
                      <span key={t.term}>
                        {i > 0 && <span className="text-neutral-600 mx-2">·</span>}
                        <span className="text-neutral-100">{t.term}</span>
                        <span className="text-yellow-300">:{t.value.toFixed(3)}</span>
                      </span>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Learned Vocabulary Table */}
      <section className="bg-neutral-900 border border-neutral-800 rounded-lg overflow-hidden">
        <div className="p-5 border-b border-neutral-800 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-yellow-400">
              Fitted Vocabulary & Weights ({pipeline.vocabulary.length} features)
            </h2>
            <p className="mt-0.5 text-xs text-neutral-400">
              Sorted by absolute classifier weight magnitude.
            </p>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-yellow-400/70 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="search"
              value={termFilter}
              onChange={(e) => setTermFilter(e.target.value)}
              placeholder="Filter vocabulary terms..."
              aria-label="Filter vocabulary terms"
              className="pl-8 pr-3 py-1.5 text-xs rounded-md border border-neutral-700 bg-neutral-950 text-neutral-100 placeholder:text-neutral-500 focus:border-yellow-400 focus:outline-none w-56"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-neutral-800 bg-neutral-950 text-xs font-medium text-yellow-400">
                <th className="py-2.5 px-4">Term / N-gram</th>
                <th className="py-2.5 px-4 text-right">IDF Weight</th>
                <th className="py-2.5 px-4 text-right">Model Coefficient</th>
                <th className="py-2.5 px-4 text-right">Direction</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800 text-xs">
              {vocabRows.map((row) => (
                <tr key={row.term} className="hover:bg-neutral-800/50">
                  <td className="py-2 px-4 font-mono text-neutral-100">{row.term}</td>
                  <td className="py-2 px-4 font-mono tabular-nums text-right text-neutral-300">
                    {row.idf.toFixed(3)}
                  </td>
                  <td
                    className={`py-2 px-4 font-mono tabular-nums text-right font-medium ${
                      row.weight >= 0 ? 'text-yellow-400' : 'text-red-400'
                    }`}
                  >
                    {row.weight >= 0 ? '+' : ''}
                    {row.weight.toFixed(4)}
                  </td>
                  <td className="py-2 px-4 text-right text-neutral-300">
                    {row.weight >= 0 ? 'Positive' : 'Negative'}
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
