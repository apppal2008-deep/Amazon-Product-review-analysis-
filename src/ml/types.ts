export type SentimentLabel = 0 | 1; // 0 = Negative, 1 = Positive

export interface ReviewRecord {
  id: string;
  productTitle: string;
  category: string;
  rating: number;
  rawText: string;
  sentiment: SentimentLabel;
}

export interface CleanedReview extends ReviewRecord {
  cleanedText: string;
  tokens: string[];
}

export interface CleaningConfig {
  lowercase: boolean;
  removeHtml: boolean;
  removeUrls: boolean;
  removePunctuation: boolean;
  removeNumbers: boolean;
  removeStopwords: boolean;
  preserveNegations: boolean;
}

export interface VectorizerConfig {
  ngramMax: 1 | 2;
  maxFeatures: number;
  minDf: number;
  sublinearTf: boolean;
}

export interface SplitConfig {
  testSize: number; // e.g., 0.2 for 80/20 split
  randomState: number;
  stratify: boolean;
}

export type ModelType = 'logistic_regression' | 'multinomial_nb' | 'linear_svc';

export interface ModelConfig {
  modelType: ModelType;
  regularizationC: number; // for LogisticRegression / LinearSVC
  alpha: number; // Laplace smoothing for MultinomialNB
}

export interface ConfusionMatrix {
  tp: number; // Actual Positive, Predicted Positive
  fp: number; // Actual Negative, Predicted Positive
  tn: number; // Actual Negative, Predicted Negative
  fn: number; // Actual Positive, Predicted Negative
}

export interface EvaluationMetrics {
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
  macroF1: number;
  confusionMatrix: ConfusionMatrix;
  trainSamples: number;
  testSamples: number;
  trainPositiveCount: number;
  trainNegativeCount: number;
  testPositiveCount: number;
  testNegativeCount: number;
}

export interface FeatureWeight {
  term: string;
  weight: number;
  idf: number;
  docFreq: number;
}

export interface TestPredictionSample {
  id: string;
  productTitle: string;
  category: string;
  rawText: string;
  cleanedText: string;
  actual: SentimentLabel;
  predicted: SentimentLabel;
  probabilityPositive: number;
  correct: boolean;
}

export interface TokenContribution {
  term: string;
  tfidf: number;
  weight: number;
  contribution: number;
}

export interface PredictionResult {
  rawText: string;
  cleanedText: string;
  tokens: string[];
  predicted: SentimentLabel;
  probabilityPositive: number;
  confidence: number;
  matchedFeatureCount: number;
  tokenContributions: TokenContribution[];
}

export interface TrainedPipeline {
  vocabulary: string[];
  idf: Float64Array;
  weights: Float64Array;
  intercept: number;
  modelType: ModelType;
  cleaningConfig: CleaningConfig;
  vectorizerConfig: VectorizerConfig;
  splitConfig: SplitConfig;
  modelConfig: ModelConfig;
  metrics: EvaluationMetrics;
  topPositiveFeatures: FeatureWeight[];
  topNegativeFeatures: FeatureWeight[];
  testPredictions: TestPredictionSample[];
  trainingTimeMs: number;
  sampleMatrixPreview: {
    reviewId: string;
    label: SentimentLabel;
    terms: { term: string; value: number }[];
  }[];
  predict: (rawText: string) => PredictionResult;
}
