import type { ConfusionMatrix, FeatureWeight, SentimentLabel } from './types';

export function computeConfusionMatrix(
  yTrue: SentimentLabel[],
  yPred: SentimentLabel[]
): ConfusionMatrix {
  let tp = 0;
  let fp = 0;
  let tn = 0;
  let fn = 0;

  for (let i = 0; i < yTrue.length; i++) {
    const actual = yTrue[i];
    const predicted = yPred[i];
    if (actual === 1 && predicted === 1) tp++;
    else if (actual === 0 && predicted === 1) fp++;
    else if (actual === 0 && predicted === 0) tn++;
    else if (actual === 1 && predicted === 0) fn++;
  }

  return { tp, fp, tn, fn };
}

export function computeAccuracy(cm: ConfusionMatrix): number {
  const total = cm.tp + cm.fp + cm.tn + cm.fn;
  if (total === 0) return 0;
  return (cm.tp + cm.tn) / total;
}

export function computePrecision(cm: ConfusionMatrix): number {
  const denom = cm.tp + cm.fp;
  if (denom === 0) return 0;
  return cm.tp / denom;
}

export function computeRecall(cm: ConfusionMatrix): number {
  const denom = cm.tp + cm.fn;
  if (denom === 0) return 0;
  return cm.tp / denom;
}

export function computeF1Score(precision: number, recall: number): number {
  if (precision + recall === 0) return 0;
  return (2 * precision * recall) / (precision + recall);
}

export function computeMacroF1(cm: ConfusionMatrix): number {
  const posPrec = computePrecision(cm);
  const posRec = computeRecall(cm);
  const posF1 = computeF1Score(posPrec, posRec);

  const negPrec = cm.tn + cm.fn === 0 ? 0 : cm.tn / (cm.tn + cm.fn);
  const negRec = cm.tn + cm.fp === 0 ? 0 : cm.tn / (cm.tn + cm.fp);
  const negF1 = computeF1Score(negPrec, negRec);

  return (posF1 + negF1) / 2;
}

export function extractTopFeatures(
  vocabulary: string[],
  weights: Float64Array,
  idf: Float64Array,
  docFreqs: Int32Array,
  topK = 10
): { topPositive: FeatureWeight[]; topNegative: FeatureWeight[] } {
  const all: FeatureWeight[] = vocabulary.map((term, i) => ({
    term,
    weight: weights[i] ?? 0,
    idf: idf[i] ?? 0,
    docFreq: docFreqs[i] ?? 0,
  }));

  const topPositive = all
    .filter((f) => f.weight > 0)
    .sort((a, b) => b.weight - a.weight)
    .slice(0, topK);

  const topNegative = all
    .filter((f) => f.weight < 0)
    .sort((a, b) => a.weight - b.weight)
    .slice(0, topK);

  return { topPositive, topNegative };
}
