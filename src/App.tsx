import React, { useMemo, useState } from 'react';
import {
  Activity,
  Database,
  Sliders,
  FileCode2,
  Download,
  Menu,
  X,
} from 'lucide-react';
import { AMAZON_REVIEWS_DATASET } from './ml/dataset';
import { DEFAULT_CLEANING_CONFIG } from './ml/textCleaner';
import { DEFAULT_VECTORIZER_CONFIG } from './ml/vectorizer';
import { DEFAULT_SPLIT_CONFIG } from './ml/splitter';
import { DEFAULT_MODEL_CONFIG } from './ml/classifiers';
import { cleanDataset, runSentimentPipeline } from './ml/pipeline';
import { generateIpynbJson } from './ml/notebookGenerator';
import type {
  CleaningConfig,
  ModelConfig,
  ReviewRecord,
  SplitConfig,
  VectorizerConfig,
} from './ml/types';
import { OverviewPredictView } from './components/OverviewPredictView';
import { DatasetCleaningView } from './components/DatasetCleaningView';
import { FeaturesSplitView } from './components/FeaturesSplitView';
import { ColabNotebookView } from './components/ColabNotebookView';

type ActiveTab = 'overview' | 'dataset' | 'features' | 'notebook';

const NAV_ITEMS: { id: ActiveTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Evaluate & Predict', icon: Activity },
  { id: 'dataset', label: 'Dataset & Cleaning', icon: Database },
  { id: 'features', label: 'TF-IDF & Split', icon: Sliders },
  { id: 'notebook', label: 'Colab Notebook', icon: FileCode2 },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [reviews, setReviews] = useState<ReviewRecord[]>(AMAZON_REVIEWS_DATASET);
  const [cleaningConfig, setCleaningConfig] = useState<CleaningConfig>(DEFAULT_CLEANING_CONFIG);
  const [vectorizerConfig, setVectorizerConfig] = useState<VectorizerConfig>(
    DEFAULT_VECTORIZER_CONFIG
  );
  const [splitConfig, setSplitConfig] = useState<SplitConfig>(DEFAULT_SPLIT_CONFIG);
  const [modelConfig, setModelConfig] = useState<ModelConfig>(DEFAULT_MODEL_CONFIG);

  const cleanedReviews = useMemo(
    () => cleanDataset(reviews, cleaningConfig),
    [reviews, cleaningConfig]
  );

  const pipeline = useMemo(
    () =>
      runSentimentPipeline(
        reviews,
        cleaningConfig,
        vectorizerConfig,
        splitConfig,
        modelConfig
      ),
    [reviews, cleaningConfig, vectorizerConfig, splitConfig, modelConfig]
  );

  const handleDownloadIpynb = () => {
    const ipynb = generateIpynbJson(
      cleaningConfig,
      vectorizerConfig,
      splitConfig,
      modelConfig
    );
    const blob = new Blob([ipynb], { type: 'application/x-ipynb+json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Amazon_Product_Review_Sentiment_Analysis.ipynb';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleSelectTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-neutral-950 text-neutral-100">
      {/* Top Bar: Clean 3-zone contract */}
      <header className="sticky top-0 z-30 h-16 border-b border-neutral-800 bg-neutral-950 text-neutral-100 px-4 lg:px-6 flex items-center justify-between gap-8">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden p-2 -ml-2 rounded-md cursor-pointer text-yellow-400 hover:text-yellow-300"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              handleSelectTab('overview');
            }}
            className="text-sm sm:text-lg font-bold tracking-tight whitespace-nowrap truncate text-yellow-400"
          >
            Amazon Product Review Sentiment Analysis
          </a>
        </div>

        <nav
          className="hidden lg:flex items-center gap-6 text-sm font-medium text-neutral-300"
          aria-label="Primary sections"
        >
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectTab(item.id)}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                activeTab === item.id
                  ? 'text-yellow-400 border-yellow-400 font-semibold'
                  : 'border-transparent hover:text-yellow-300'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            onClick={handleDownloadIpynb}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-neutral-950 bg-yellow-400 hover:bg-yellow-300 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Download .ipynb</span>
            <span className="sm:hidden">.ipynb</span>
          </button>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-b border-neutral-800 bg-neutral-950 px-4 py-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectTab(item.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm font-medium rounded-md transition-colors cursor-pointer ${
                  activeTab === item.id
                    ? 'bg-neutral-900 text-yellow-400'
                    : 'text-neutral-300 hover:bg-neutral-900 hover:text-yellow-300'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Workspace Shell: Left Sidebar + Main Viewport */}
      <div className="flex-1 flex max-w-[1440px] w-full mx-auto">
        <aside className="hidden lg:flex lg:w-64 shrink-0 flex-col justify-between border-r border-neutral-800 bg-neutral-950 p-5">
          <div className="space-y-6">
            <div>
              <div className="text-xs font-semibold mb-2.5 text-neutral-400">
                ML Pipeline Stages
              </div>
              <nav className="space-y-1" aria-label="Pipeline stages">
                {NAV_ITEMS.map((item, idx) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectTab(item.id)}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm rounded-md transition-colors text-left cursor-pointer ${
                        active
                          ? 'bg-yellow-400 text-neutral-950 font-semibold'
                          : 'text-neutral-300 hover:bg-neutral-900 hover:text-yellow-300 font-medium'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span className="truncate">
                        0{idx + 1}. {item.label}
                      </span>
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="pt-5 border-t border-neutral-800 space-y-3 text-xs">
              <div className="font-semibold text-yellow-400">
                Active Configuration
              </div>
              <dl className="space-y-2">
                <div className="flex justify-between gap-2">
                  <dt className="text-neutral-400">Reviews</dt>
                  <dd className="font-mono tabular-nums text-neutral-100">
                    {reviews.length}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-neutral-400">Vectorizer</dt>
                  <dd className="font-mono tabular-nums text-neutral-100">
                    TF-IDF (1,{vectorizerConfig.ngramMax})
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-neutral-400">Split</dt>
                  <dd className="font-mono tabular-nums text-neutral-100">
                    {Math.round((1 - splitConfig.testSize) * 100)}/{Math.round(splitConfig.testSize * 100)}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-neutral-400">Accuracy</dt>
                  <dd className="font-mono tabular-nums font-medium text-yellow-400">
                    {(pipeline.metrics.accuracy * 100).toFixed(1)}%
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-neutral-400">F1-Score</dt>
                  <dd className="font-mono tabular-nums font-medium text-yellow-400">
                    {pipeline.metrics.f1Score.toFixed(3)}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="pt-5 border-t border-neutral-800 text-xs leading-relaxed text-neutral-400">
            Built for Python, Pandas, NumPy, Scikit-learn, and Google Colab workflows.
          </div>
        </aside>

        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
          <div className="mb-6">
            <h1 className="text-xl sm:text-2xl font-semibold text-balance text-yellow-400">
              {activeTab === 'overview' && 'Sentiment Classification & Model Evaluation'}
              {activeTab === 'dataset' && 'Load & Clean Product Review Text'}
              {activeTab === 'features' && 'TF-IDF Numerical Features & Train/Test Split'}
              {activeTab === 'notebook' && 'Python & Google Colab Notebook'}
            </h1>
            <p className="mt-1 text-sm text-neutral-300">
              {activeTab === 'overview' &&
                'Train Scikit-learn linear classifiers on TF-IDF features, evaluate Accuracy and F1-Score, and test predictions on new Amazon reviews.'}
              {activeTab === 'dataset' &&
                'Inspect raw vs normalized review text, toggle Pandas preprocessing rules, or import your own CSV dataset.'}
              {activeTab === 'features' &&
                'Configure n-gram tokenization, smooth IDF vocabulary limits, and stratified train_test_split ratios.'}
              {activeTab === 'notebook' &&
                'Download a reproducible Jupyter Notebook (.ipynb) and dataset CSV ready to run in Google Colab.'}
            </p>
          </div>

          {activeTab === 'overview' && (
            <OverviewPredictView
              pipeline={pipeline}
              modelConfig={modelConfig}
              onModelConfigChange={setModelConfig}
              onNavigateTab={handleSelectTab}
            />
          )}

          {activeTab === 'dataset' && (
            <DatasetCleaningView
              reviews={reviews}
              cleanedReviews={cleanedReviews}
              cleaningConfig={cleaningConfig}
              onCleaningConfigChange={setCleaningConfig}
              onAddReview={(rev) => setReviews((prev) => [rev, ...prev])}
              onReplaceDataset={(next) => setReviews(next)}
              onResetDataset={() => {
                setReviews(AMAZON_REVIEWS_DATASET);
                setCleaningConfig(DEFAULT_CLEANING_CONFIG);
              }}
            />
          )}

          {activeTab === 'features' && (
            <FeaturesSplitView
              pipeline={pipeline}
              vectorizerConfig={vectorizerConfig}
              splitConfig={splitConfig}
              onVectorizerConfigChange={setVectorizerConfig}
              onSplitConfigChange={setSplitConfig}
            />
          )}

          {activeTab === 'notebook' && (
            <ColabNotebookView
              reviews={reviews}
              cleaningConfig={cleaningConfig}
              vectorizerConfig={vectorizerConfig}
              splitConfig={splitConfig}
              modelConfig={modelConfig}
            />
          )}
        </main>
      </div>
    </div>
  );
}
