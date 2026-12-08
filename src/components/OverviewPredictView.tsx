import React, { useState } from 'react';
import { Play, RotateCcw, Check, X, ArrowRight } from 'lucide-react';
import type {
  ModelConfig,
  ModelType,
  PredictionResult,
  TrainedPipeline,
} from '../ml/types';

interface OverviewPredictViewProps {
  pipeline: TrainedPipeline;
  modelConfig: ModelConfig;
  onModelConfigChange: (next: ModelConfig) => void;
  onNavigateTab: (tab: 'overview' | 'dataset' | 'features' | 'notebook') => void;
}

const SAMPLE_REVIEWS: { label: string; text: string }[] = [
  {
    label: 'Positive · Headphones',
    text: 'Crystal clear sound and incredible battery life! Paired effortlessly with my laptop and worth every penny.',
  },
  {
    label: 'Negative · Charger',
    text: 'Stopped charging after two days! Cheap plastic connector wiggles loosely and gets alarmingly hot. Total waste of money.',
  },
  {
    label: 'Positive · Skillet',
    text: 'Heats evenly and cleans up fast. Heavy sturdy construction built to last a lifetime.',
  },
  {
    label: 'Negative · Negation Test',
    text: 'Not good at all! Battery does not hold a charge and the screen protector cracked immediately.',
  },
];

const MODEL_LABELS: Record<ModelType, string> = {
  logistic_regression: 'Logistic Regression',
  multinomial_nb: 'Multinomial Naive Bayes',
  linear_svc: 'Linear SVC',
};

export const OverviewPredictView: React.FC<OverviewPredictViewProps> = ({
  pipeline,
  modelConfig,
  onModelConfigChange,
  onNavigateTab,
}) => {
  const [reviewInput, setReviewInput] = useState<string>(SAMPLE_REVIEWS[0].text);
  const [validationError, setValidationError] = useState<string>('');
  const [prediction, setPrediction] = useState<PredictionResult | null>(() =>
    pipeline.predict(SAMPLE_REVIEWS[0].text)
  );
  const [testFilter, setTestFilter] = useState<'all' | 'correct' | 'incorrect'>('all');

  const handlePredict = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = reviewInput.trim();
    if (!trimmed) {
      setValidationError('Please enter a product review before running classification.');
      return;
    }
    setValidationError('');
    setPrediction(pipeline.predict(trimmed));
  };

  const handleSelectSample = (text: string) => {
    setReviewInput(text);
    setValidationError('');
    setPrediction(pipeline.predict(text));
  };

  const { metrics } = pipeline;
  const cm = metrics.confusionMatrix;
  const maxFeatureWeight = Math.max(
    0.01,
    ...pipeline.topPositiveFeatures.map((f) => Math.abs(f.weight)),
    ...pipeline.topNegativeFeatures.map((f) => Math.abs(f.weight))
  );

  const filteredTestRows = pipeline.testPredictions.filter((row) => {
    if (testFilter === 'correct') return row.correct;
    if (testFilter === 'incorrect') return !row.correct;
    return true;
  });

  // Recompute live prediction when model changes
  const activePrediction =
    prediction && reviewInput.trim().length > 0 && prediction.rawText === reviewInput.trim()
      ? pipeline.predict(reviewInput.trim())
      : prediction;

  return (
    <div className="space-y-6">
      {/* 4-Column KPI Strip */}
      <section aria-label="Model evaluation summary" className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-neutral-900 border border-neutral-800 rounded-lg p-3.5 sm:p-5">
          <div className="text-xs font-medium text-neutral-400">Test Accuracy</div>
          <div className="mt-1.5 sm:mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="text-xl sm:text-2xl font-semibold text-yellow-400 font-mono tabular-nums">
              {(metrics.accuracy * 100).toFixed(1)}%
            </span>
            <span className="text-xs text-yellow-200/90 font-medium font-mono tabular-nums">
              {cm.tp + cm.tn}/{metrics.testSamples} correct
            </span>
          </div>
          <div className="mt-1 text-xs text-neutral-400">
            Held-out test evaluation
          </div>
        </div>

        <div className="bg-neutral-900 border border-neutral-800 rounded-lg p-3.5 sm:p-5">
          <div className="text-xs font-medium text-neutral-400">Test F1-Score</div>
          <div className="mt-1.5 sm:mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="text-xl sm:text-2xl font-semibold text-yellow-400 font-mono tabular-nums">
              {metrics.f1Score.toFixed(3)}
            </span>
            <span className="text-xs text-neutral-300 font-mono tabular-nums">
              Macro {metrics.macroF1.toFixed(3)}
            </span>
          </div>
          <div className="mt-1 text-xs text-neutral-400 font-mono tabular-nums">
            P {(metrics.precision * 100).toFixed(0)}% · R {(metrics.recall * 100).toFixed(0)}%
          </div>
        </div>

        <div className="bg-neutral-900 border border-neutral-800 rounded-lg p-3.5 sm:p-5">
          <div className="text-xs font-medium text-neutral-400">Train / Test Split</div>
          <div className="mt-1.5 sm:mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="text-xl sm:text-2xl font-semibold text-neutral-100 font-mono tabular-nums">
              {metrics.trainSamples} / {metrics.testSamples}
            </span>
            <span className="text-xs text-yellow-300 font-mono tabular-nums">
              {Math.round((1 - pipeline.splitConfig.testSize) * 100)}/{Math.round(pipeline.splitConfig.testSize * 100)}
            </span>
          </div>
          <div className="mt-1 text-xs text-neutral-400">
            {pipeline.splitConfig.stratify ? 'Stratified' : 'Random'} · Seed {pipeline.splitConfig.randomState}
          </div>
        </div>

        <div className="bg-neutral-900 border border-neutral-800 rounded-lg p-3.5 sm:p-5">
          <div className="text-xs font-medium text-neutral-400">TF-IDF Vocabulary</div>
          <div className="mt-1.5 sm:mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="text-xl sm:text-2xl font-semibold text-neutral-100 font-mono tabular-nums">
              {pipeline.vocabulary.length}
            </span>
            <span className="text-xs text-yellow-300">features</span>
          </div>
          <div className="mt-1 text-xs text-neutral-400 truncate">
            {MODEL_LABELS[pipeline.modelType]} · {pipeline.trainingTimeMs} ms
          </div>
        </div>
      </section>

      {/* Primary Focal Anchor: Live Review Sentiment Predictor + Classifier Configuration */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-neutral-900 border border-neutral-800 rounded-lg p-6 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-yellow-400">
                  Predict Sentiment on New Product Reviews
                </h2>
                <p className="mt-1 text-sm text-neutral-300">
                  Enter an Amazon review to run the text cleaning, TF-IDF vectorization, and trained{' '}
                  {MODEL_LABELS[pipeline.modelType]} inference pipeline.
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {SAMPLE_REVIEWS.map((sample) => (
                <button
                  key={sample.label}
                  type="button"
                  onClick={() => handleSelectSample(sample.text)}
                  className="px-2.5 py-1 text-xs font-medium text-yellow-300 bg-neutral-950 border border-yellow-400/40 hover:bg-neutral-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {sample.label}
                </button>
              ))}
            </div>

            <form onSubmit={handlePredict} className="mt-4">
              <label htmlFor="review-predict-input" className="block text-xs font-medium text-yellow-300 mb-1.5">
                Product Review Text
              </label>
              <textarea
                id="review-predict-input"
                rows={4}
                value={reviewInput}
                onChange={(e) => {
                  setReviewInput(e.target.value);
                  if (validationError) setValidationError('');
                }}
                placeholder="Type or paste a product review (e.g., 'Battery life is outstanding and sound is crisp!')"
                className="w-full rounded-md border border-neutral-700 bg-neutral-950 px-3.5 py-2.5 text-sm text-neutral-100 placeholder:text-neutral-500 focus:border-yellow-400 focus:outline-none"
              />
              {validationError && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-red-400">
                  {validationError}
                </p>
              )}

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-neutral-950 bg-yellow-400 hover:bg-yellow-300 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" aria-hidden="true" />
                    Predict Sentiment
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setReviewInput('');
                      setValidationError('');
                      setPrediction(null);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-neutral-300 hover:text-yellow-300 hover:bg-neutral-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    Clear
                  </button>
                </div>
                <span className="text-xs text-neutral-400 font-mono tabular-nums">
                  {reviewInput.trim().split(/\s+/).filter(Boolean).length} raw words
                </span>
              </div>
            </form>
          </div>

          {/* Prediction Result Output */}
          <div className="mt-6 pt-5 border-t border-neutral-800" data-testid="prediction-result">
            {activePrediction ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="text-xs font-medium text-neutral-400">Predicted Class</div>
                    <div className="mt-1 flex items-center gap-2.5">
                      <span
                        className={`inline-flex items-center gap-1.5 text-lg font-semibold ${
                          activePrediction.predicted === 1 ? 'text-yellow-400' : 'text-red-400'
                        }`}
                      >
                        {activePrediction.predicted === 1 ? (
                          <Check className="w-5 h-5" aria-hidden="true" />
                        ) : (
                          <X className="w-5 h-5" aria-hidden="true" />
                        )}
                        {activePrediction.predicted === 1 ? 'Positive Review' : 'Negative Review'}
                      </span>
                      <span className="text-xs text-neutral-500" aria-hidden="true">·</span>
                      <span className="text-sm font-mono tabular-nums text-neutral-200">
                        {(activePrediction.confidence * 100).toFixed(1)}% confidence
                      </span>
                    </div>
                  </div>

                  <div className="w-full sm:w-52">
                    <div className="flex justify-between text-xs text-neutral-300 font-mono tabular-nums mb-1">
                      <span>Neg {(100 - activePrediction.probabilityPositive * 100).toFixed(0)}%</span>
                      <span>Pos {(activePrediction.probabilityPositive * 100).toFixed(0)}%</span>
                    </div>
                    <div className="h-2 w-full rounded-sm overflow-hidden flex gap-0.5 bg-neutral-950">
                      <div
                        className="h-full bg-red-500 transition-all duration-200"
                        style={{ width: `${Math.round((1 - activePrediction.probabilityPositive) * 100)}%` }}
                      />
                      <div
                        className="h-full bg-yellow-400 transition-all duration-200"
                        style={{ width: `${Math.round(activePrediction.probabilityPositive * 100)}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-neutral-800">
                  <div className="text-xs font-medium text-neutral-400">Cleaned Text Input</div>
                  <p className="mt-1 text-xs font-mono text-yellow-200/90 bg-neutral-950 px-3 py-2 rounded-md border border-neutral-800 break-words">
                    {activePrediction.cleanedText || '(no tokens remaining after stopword filtering)'}
                  </p>
                </div>

                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs text-neutral-400 mb-2">
                    <span className="font-medium">Top Contributing TF-IDF Features</span>
                    <span className="font-mono tabular-nums">
                      {activePrediction.matchedFeatureCount} matched in vocabulary
                    </span>
                  </div>
                  {activePrediction.tokenContributions.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5">
                      {activePrediction.tokenContributions.slice(0, 6).map((item) => (
                        <div
                          key={item.term}
                          className="flex items-center justify-between text-xs py-1 border-b border-neutral-800"
                        >
                          <span className="font-mono text-neutral-200 truncate pr-2">{item.term}</span>
                          <span
                            className={`font-mono tabular-nums shrink-0 ${
                              item.contribution >= 0 ? 'text-yellow-400' : 'text-red-400'
                            }`}
                          >
                            {item.contribution >= 0 ? '+' : ''}
                            {item.contribution.toFixed(3)}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-neutral-400">
                      No terms matched the fitted vocabulary. Try adding descriptive product words.
                    </p>
                  )}
                </div>
              </>
            ) : (
              <div className="py-6 text-center text-sm text-neutral-400">
                Enter a product review above and click <span className="font-medium text-yellow-300">Predict Sentiment</span> to view classification output.
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Model Selection + Confusion Matrix */}
        <div className="lg:col-span-5 bg-neutral-900 border border-neutral-800 rounded-lg p-6 flex flex-col justify-between space-y-6">
          <div>
            <h2 className="text-base font-semibold text-yellow-400">
              Scikit-learn Classifier & Hyperparameters
            </h2>
            <p className="mt-1 text-sm text-neutral-300">
              Switch models or tune regularization to compare test Accuracy and F1-Score.
            </p>

            <div className="mt-4">
              <label className="block text-xs font-medium text-yellow-300 mb-1.5">
                Classification Algorithm
              </label>
              <div className="grid grid-cols-3 gap-1 p-1 bg-neutral-950 border border-neutral-800 rounded-lg" role="group" aria-label="Classification Algorithm">
                {(
                  [
                    { id: 'logistic_regression', short: 'Logistic Reg' },
                    { id: 'multinomial_nb', short: 'Naive Bayes' },
                    { id: 'linear_svc', short: 'Linear SVC' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onModelConfigChange({ ...modelConfig, modelType: m.id })}
                    className={`px-2 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      modelConfig.modelType === m.id
                        ? 'bg-yellow-400 text-neutral-950 font-semibold'
                        : 'text-neutral-300 hover:text-yellow-300'
                    }`}
                  >
                    {m.short}
                  </button>
                ))}
              </div>
            </div>

            {modelConfig.modelType === 'multinomial_nb' ? (
              <div className="mt-4">
                <div className="flex items-center justify-between text-xs mb-1">
                  <label htmlFor="alpha-slider" className="font-medium text-neutral-300">
                    Laplace Smoothing (alpha)
                  </label>
                  <span className="font-mono tabular-nums text-yellow-400">
                    {modelConfig.alpha.toFixed(2)}
                  </span>
                </div>
                <input
                  id="alpha-slider"
                  type="range"
                  min={0.1}
                  max={3.0}
                  step={0.1}
                  value={modelConfig.alpha}
                  onChange={(e) =>
                    onModelConfigChange({ ...modelConfig, alpha: Number(e.target.value) })
                  }
                  className="w-full accent-yellow-400 cursor-pointer"
                />
              </div>
            ) : (
              <div className="mt-4">
                <div className="flex items-center justify-between text-xs mb-1">
                  <label htmlFor="c-slider" className="font-medium text-neutral-300">
                    Regularization Strength (C)
                  </label>
                  <span className="font-mono tabular-nums text-yellow-400">
                    {modelConfig.regularizationC.toFixed(2)}
                  </span>
                </div>
                <input
                  id="c-slider"
                  type="range"
                  min={0.2}
                  max={5.0}
                  step={0.1}
                  value={modelConfig.regularizationC}
                  onChange={(e) =>
                    onModelConfigChange({ ...modelConfig, regularizationC: Number(e.target.value) })
                  }
                  className="w-full accent-yellow-400 cursor-pointer"
                />
              </div>
            )}
          </div>

          {/* Confusion Matrix */}
          <div className="pt-5 border-t border-neutral-800">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-yellow-400">Test Confusion Matrix</h3>
              <span className="text-xs text-neutral-400 font-mono tabular-nums">
                n = {metrics.testSamples}
              </span>
            </div>

            <div className="grid grid-cols-[auto_1fr_1fr] gap-2 items-center text-xs">
              <div />
              <div className="text-center font-medium text-neutral-400 pb-1">Pred Negative</div>
              <div className="text-center font-medium text-neutral-400 pb-1">Pred Positive</div>

              <div className="font-medium text-neutral-400 pr-2 text-right">Actual Neg</div>
              <div className="bg-yellow-400/10 border border-yellow-400/50 rounded-md p-3 text-center">
                <div className="text-lg font-semibold text-yellow-300 font-mono tabular-nums">
                  {cm.tn}
                </div>
                <div className="text-[11px] text-yellow-400">True Negative</div>
              </div>
              <div className="bg-red-950/60 border border-red-800/60 rounded-md p-3 text-center">
                <div className="text-lg font-semibold text-red-300 font-mono tabular-nums">
                  {cm.fp}
                </div>
                <div className="text-[11px] text-red-400">False Positive</div>
              </div>

              <div className="font-medium text-neutral-400 pr-2 text-right">Actual Pos</div>
              <div className="bg-red-950/60 border border-red-800/60 rounded-md p-3 text-center">
                <div className="text-lg font-semibold text-red-300 font-mono tabular-nums">
                  {cm.fn}
                </div>
                <div className="text-[11px] text-red-400">False Negative</div>
              </div>
              <div className="bg-yellow-400/10 border border-yellow-400/50 rounded-md p-3 text-center">
                <div className="text-lg font-semibold text-yellow-300 font-mono tabular-nums">
                  {cm.tp}
                </div>
                <div className="text-[11px] text-yellow-400">True Positive</div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-neutral-800 flex items-center justify-between text-xs">
            <span className="text-neutral-400">Inspect preprocessing or export to Colab</span>
            <button
              type="button"
              onClick={() => onNavigateTab('notebook')}
              className="inline-flex items-center gap-1 font-medium text-yellow-400 hover:text-yellow-300 cursor-pointer whitespace-nowrap shrink-0"
            >
              Open Colab Code
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* Feature Importance Weights (coef_) */}
      <section className="bg-neutral-900 border border-neutral-800 rounded-lg p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
          <div>
            <h2 className="text-base font-semibold text-yellow-400">
              Learned TF-IDF Feature Coefficients
            </h2>
            <p className="mt-0.5 text-sm text-neutral-300">
              Highest-weight unigrams and bigrams driving Negative vs Positive classification.
            </p>
          </div>
          <span className="text-xs text-neutral-400 font-mono">
            {MODEL_LABELS[pipeline.modelType]} · Top 10 per class
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <div className="text-xs font-semibold text-red-400 mb-3">
              Negative Sentiment Predictors
            </div>
            <div className="space-y-2.5">
              {pipeline.topNegativeFeatures.slice(0, 8).map((feat) => {
                const pct = Math.min(100, (Math.abs(feat.weight) / maxFeatureWeight) * 100);
                return (
                  <div key={feat.term} className="grid grid-cols-[120px_1fr_56px] items-center gap-3 text-xs">
                    <span className="font-mono text-neutral-200 truncate" title={feat.term}>
                      {feat.term}
                    </span>
                    <div className="h-2 bg-neutral-950 rounded-sm overflow-hidden">
                      <div
                        className="h-full bg-red-500 rounded-sm"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="font-mono tabular-nums text-right text-red-400">
                      {feat.weight.toFixed(2)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <div className="text-xs font-semibold text-yellow-400 mb-3">
              Positive Sentiment Predictors
            </div>
            <div className="space-y-2.5">
              {pipeline.topPositiveFeatures.slice(0, 8).map((feat) => {
                const pct = Math.min(100, (Math.abs(feat.weight) / maxFeatureWeight) * 100);
                return (
                  <div key={feat.term} className="grid grid-cols-[120px_1fr_56px] items-center gap-3 text-xs">
                    <span className="font-mono text-neutral-200 truncate" title={feat.term}>
                      {feat.term}
                    </span>
                    <div className="h-2 bg-neutral-950 rounded-sm overflow-hidden">
                      <div
                        className="h-full bg-yellow-400 rounded-sm"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="font-mono tabular-nums text-right text-yellow-400">
                      +{feat.weight.toFixed(2)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Held-Out Test Set Predictions Table */}
      <section className="bg-neutral-900 border border-neutral-800 rounded-lg overflow-hidden">
        <div className="p-6 pb-4 flex flex-wrap items-center justify-between gap-4 border-b border-neutral-800">
          <div>
            <h2 className="text-base font-semibold text-yellow-400">
              Held-Out Test Set Evaluation ({metrics.testSamples} Reviews)
            </h2>
            <p className="mt-0.5 text-sm text-neutral-300">
              Sample-level predictions on unseen test data split via train_test_split.
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 bg-neutral-950 border border-neutral-800 rounded-lg" role="group" aria-label="Filter test predictions">
            {(
              [
                { id: 'all', label: `All (${pipeline.testPredictions.length})` },
                {
                  id: 'correct',
                  label: `Correct (${pipeline.testPredictions.filter((r) => r.correct).length})`,
                },
                {
                  id: 'incorrect',
                  label: `Misclassified (${pipeline.testPredictions.filter((r) => !r.correct).length})`,
                },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTestFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  testFilter === tab.id
                    ? 'bg-yellow-400 text-neutral-950 font-semibold'
                    : 'text-neutral-300 hover:text-yellow-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-neutral-800 bg-neutral-950 text-xs font-medium text-yellow-400">
                <th className="py-2.5 px-4">ID</th>
                <th className="py-2.5 px-4">Product & Review</th>
                <th className="py-2.5 px-4">Actual</th>
                <th className="py-2.5 px-4">Predicted</th>
                <th className="py-2.5 px-4 text-right">P(Pos)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800 text-sm">
              {filteredTestRows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 px-4 text-center text-sm text-neutral-400">
                    No test samples match this filter.
                  </td>
                </tr>
              ) : (
                filteredTestRows.map((row) => (
                  <tr key={row.id} className="hover:bg-neutral-800/50 transition-colors">
                    <td className="py-2.5 px-4 font-mono text-xs text-yellow-400/90 whitespace-nowrap">
                      {row.id}
                    </td>
                    <td className="py-2.5 px-4 max-w-lg">
                      <div className="text-xs font-medium text-neutral-100">
                        {row.productTitle}{' '}
                        <span className="text-neutral-400 font-normal">· {row.category}</span>
                      </div>
                      <div className="text-xs text-neutral-300 line-clamp-2 mt-0.5">{row.rawText}</div>
                    </td>
                    <td className="py-2.5 px-4 text-xs font-medium whitespace-nowrap">
                      <span className={row.actual === 1 ? 'text-yellow-400' : 'text-red-400'}>
                        {row.actual === 1 ? 'Positive' : 'Negative'}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-xs font-medium whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 ${
                          row.correct ? 'text-neutral-100' : 'text-red-300 font-semibold'
                        }`}
                      >
                        {row.correct ? (
                          <Check className="w-3.5 h-3.5 text-yellow-400" aria-hidden="true" />
                        ) : (
                          <X className="w-3.5 h-3.5 text-red-400" aria-hidden="true" />
                        )}
                        {row.predicted === 1 ? 'Positive' : 'Negative'}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-xs text-neutral-200 whitespace-nowrap">
                      {(row.probabilityPositive * 100).toFixed(1)}%
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
