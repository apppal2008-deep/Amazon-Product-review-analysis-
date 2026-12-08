import type { ModelConfig, SentimentLabel } from './types';

export const DEFAULT_MODEL_CONFIG: ModelConfig = {
  modelType: 'logistic_regression',
  regularizationC: 1.5,
  alpha: 1.0,
};

export interface FittedClassifier {
  weights: Float64Array;
  intercept: number;
  predictProbaPositive: (X: Float64Array[]) => number[];
  predict: (X: Float64Array[]) => SentimentLabel[];
}

function sigmoid(z: number): number {
  if (z >= 0) {
    const expNeg = Math.exp(-z);
    return 1 / (1 + expNeg);
  }
  const expPos = Math.exp(z);
  return expPos / (1 + expPos);
}

function dot(w: Float64Array, x: Float64Array): number {
  let sum = 0;
  for (let j = 0; j < w.length; j++) {
    if (x[j] !== 0) {
      sum += w[j] * x[j];
    }
  }
  return sum;
}

export function trainLogisticRegression(
  X: Float64Array[],
  y: SentimentLabel[],
  C: number
): FittedClassifier {
  const nSamples = X.length;
  const nFeatures = X[0]?.length ?? 0;
  const weights = new Float64Array(nFeatures);
  let intercept = 0;

  // L2 penalty lambda = 1 / (C * nSamples) in average-loss form
  const lambda = 1 / (Math.max(0.05, C) * Math.max(1, nSamples));
  const learningRate = 3.6;
  const epochs = 400;
  const gradW = new Float64Array(nFeatures);

  for (let epoch = 0; epoch < epochs; epoch++) {
    gradW.fill(0);
    let gradB = 0;

    for (let i = 0; i < nSamples; i++) {
      const xi = X[i];
      const z = dot(weights, xi) + intercept;
      const p = sigmoid(z);
      const err = p - y[i];
      gradB += err;
      for (let j = 0; j < nFeatures; j++) {
        if (xi[j] !== 0) {
          gradW[j] += err * xi[j];
        }
      }
    }

    const lr = learningRate / (1 + 0.004 * epoch);
    intercept -= lr * (gradB / nSamples);
    for (let j = 0; j < nFeatures; j++) {
      const g = gradW[j] / nSamples + lambda * weights[j];
      weights[j] -= lr * g;
    }
  }

  const predictProbaPositive = (inputs: Float64Array[]): number[] =>
    inputs.map((xi) => sigmoid(dot(weights, xi) + intercept));

  const predict = (inputs: Float64Array[]): SentimentLabel[] =>
    predictProbaPositive(inputs).map((p) => (p >= 0.5 ? 1 : 0));

  return { weights, intercept, predictProbaPositive, predict };
}

export function trainMultinomialNB(
  X: Float64Array[],
  y: SentimentLabel[],
  alpha: number
): FittedClassifier {
  const nSamples = X.length;
  const nFeatures = X[0]?.length ?? 0;
  const smoothAlpha = Math.max(0.01, alpha);

  let posDocs = 0;
  let negDocs = 0;
  const posSums = new Float64Array(nFeatures);
  const negSums = new Float64Array(nFeatures);
  let posTotal = 0;
  let negTotal = 0;

  for (let i = 0; i < nSamples; i++) {
    const xi = X[i];
    if (y[i] === 1) {
      posDocs++;
      for (let j = 0; j < nFeatures; j++) {
        if (xi[j] !== 0) {
          posSums[j] += xi[j];
          posTotal += xi[j];
        }
      }
    } else {
      negDocs++;
      for (let j = 0; j < nFeatures; j++) {
        if (xi[j] !== 0) {
          negSums[j] += xi[j];
          negTotal += xi[j];
        }
      }
    }
  }

  const logPriorPos = Math.log((posDocs + 1e-9) / Math.max(1, nSamples));
  const logPriorNeg = Math.log((negDocs + 1e-9) / Math.max(1, nSamples));
  const posDenom = posTotal + smoothAlpha * nFeatures;
  const negDenom = negTotal + smoothAlpha * nFeatures;

  // Express log-odds P(pos|x) - P(neg|x) directly as a linear decision boundary!
  // log P(y=1|x) - log P(y=0|x) = (logPriorPos - logPriorNeg) + sum_j x_j * (log P(j|1) - log P(j|0))
  const weights = new Float64Array(nFeatures);
  for (let j = 0; j < nFeatures; j++) {
    const logLikPos = Math.log((posSums[j] + smoothAlpha) / posDenom);
    const logLikNeg = Math.log((negSums[j] + smoothAlpha) / negDenom);
    weights[j] = logLikPos - logLikNeg;
  }
  const intercept = logPriorPos - logPriorNeg;

  const predictProbaPositive = (inputs: Float64Array[]): number[] =>
    inputs.map((xi) => sigmoid(dot(weights, xi) + intercept));

  const predict = (inputs: Float64Array[]): SentimentLabel[] =>
    predictProbaPositive(inputs).map((p) => (p >= 0.5 ? 1 : 0));

  return { weights, intercept, predictProbaPositive, predict };
}

export function trainLinearSVC(
  X: Float64Array[],
  y: SentimentLabel[],
  C: number
): FittedClassifier {
  const nSamples = X.length;
  const nFeatures = X[0]?.length ?? 0;
  const weights = new Float64Array(nFeatures);
  let intercept = 0;

  // Squared hinge loss with L2 regularization
  const lambda = 1 / (Math.max(0.05, C) * Math.max(1, nSamples));
  const epochs = 320;
  const gradW = new Float64Array(nFeatures);

  for (let epoch = 0; epoch < epochs; epoch++) {
    gradW.fill(0);
    let gradB = 0;

    for (let i = 0; i < nSamples; i++) {
      const xi = X[i];
      const target = y[i] === 1 ? 1 : -1;
      const margin = target * (dot(weights, xi) + intercept);
      if (margin < 1) {
        const lossGrad = -2 * (1 - margin) * target;
        gradB += lossGrad;
        for (let j = 0; j < nFeatures; j++) {
          if (xi[j] !== 0) {
            gradW[j] += lossGrad * xi[j];
          }
        }
      }
    }

    const lr = 1.2 / (1 + 0.008 * epoch);
    intercept -= lr * (gradB / nSamples);
    for (let j = 0; j < nFeatures; j++) {
      const g = gradW[j] / nSamples + lambda * weights[j];
      weights[j] -= lr * g;
    }
  }

  // Calibrated probability approximation from SVM decision margin
  const predictProbaPositive = (inputs: Float64Array[]): number[] =>
    inputs.map((xi) => sigmoid((dot(weights, xi) + intercept) * 1.6));

  const predict = (inputs: Float64Array[]): SentimentLabel[] =>
    inputs.map((xi) => (dot(weights, xi) + intercept >= 0 ? 1 : 0));

  return { weights, intercept, predictProbaPositive, predict };
}

export function fitClassifier(
  X: Float64Array[],
  y: SentimentLabel[],
  config: ModelConfig
): FittedClassifier {
  switch (config.modelType) {
    case 'multinomial_nb':
      return trainMultinomialNB(X, y, config.alpha);
    case 'linear_svc':
      return trainLinearSVC(X, y, config.regularizationC);
    case 'logistic_regression':
    default:
      return trainLogisticRegression(X, y, config.regularizationC);
  }
}
