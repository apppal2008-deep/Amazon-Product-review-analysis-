import type {
  CleanedReview,
  CleaningConfig,
  ModelConfig,
  PredictionResult,
  ReviewRecord,
  SplitConfig,
  TokenContribution,
  TrainedPipeline,
  VectorizerConfig,
} from './types';
import { cleanReviewText, tokenizeCleanedText } from './textCleaner';
import { fitTfidfVectorizer } from './vectorizer';
import { trainTestSplit } from './splitter';
import { fitClassifier } from './classifiers';
import {
  computeAccuracy,
  computeConfusionMatrix,
  computeF1Score,
  computeMacroF1,
  computePrecision,
  computeRecall,
  extractTopFeatures,
} from './metrics';

export function cleanDataset(
  reviews: ReviewRecord[],
  cleaningConfig: CleaningConfig
): CleanedReview[] {
  return reviews.map((review) => {
    const cleanedText = cleanReviewText(review.rawText, cleaningConfig);
    return {
      ...review,
      cleanedText,
      tokens: tokenizeCleanedText(cleanedText),
    };
  });
}

export function runSentimentPipeline(
  reviews: ReviewRecord[],
  cleaningConfig: CleaningConfig,
  vectorizerConfig: VectorizerConfig,
  splitConfig: SplitConfig,
  modelConfig: ModelConfig
): TrainedPipeline {
  const startTime = typeof performance !== 'undefined' ? performance.now() : Date.now();

  const cleanedRecords = cleanDataset(reviews, cleaningConfig);
  const { train, test } = trainTestSplit(cleanedRecords, splitConfig);

  const trainDocs = train.map((r) => r.cleanedText);
  const testDocs = test.map((r) => r.cleanedText);

  const { vectorizer, matrix: XTrain } = fitTfidfVectorizer(trainDocs, vectorizerConfig);
  const XTest = vectorizer.transform(testDocs);

  const yTrain = train.map((r) => r.sentiment);
  const yTest = test.map((r) => r.sentiment);

  const classifier = fitClassifier(XTrain, yTrain, modelConfig);

  const yPred = classifier.predict(XTest);
  const yProba = classifier.predictProbaPositive(XTest);

  const cm = computeConfusionMatrix(yTest, yPred);
  const accuracy = computeAccuracy(cm);
  const precision = computePrecision(cm);
  const recall = computeRecall(cm);
  const f1Score = computeF1Score(precision, recall);
  const macroF1 = computeMacroF1(cm);

  const { topPositive, topNegative } = extractTopFeatures(
    vectorizer.vocabulary,
    classifier.weights,
    vectorizer.idf,
    vectorizer.docFreqs,
    10
  );

  const testPredictions = test.map((sample, idx) => ({
    id: sample.id,
    productTitle: sample.productTitle,
    category: sample.category,
    rawText: sample.rawText,
    cleanedText: sample.cleanedText,
    actual: sample.sentiment,
    predicted: yPred[idx],
    probabilityPositive: yProba[idx],
    correct: sample.sentiment === yPred[idx],
  }));

  const sampleMatrixPreview = train.slice(0, 6).map((sample, idx) => {
    const row = XTrain[idx];
    const terms: { term: string; value: number }[] = [];
    for (let j = 0; j < row.length; j++) {
      if (row[j] > 0) {
        terms.push({ term: vectorizer.vocabulary[j], value: row[j] });
      }
    }
    terms.sort((a, b) => b.value - a.value);
    return {
      reviewId: sample.id,
      label: sample.sentiment,
      terms: terms.slice(0, 5),
    };
  });

  const endTime = typeof performance !== 'undefined' ? performance.now() : Date.now();

  const predict = (rawText: string): PredictionResult => {
    const cleanedText = cleanReviewText(rawText, cleaningConfig);
    const tokens = tokenizeCleanedText(cleanedText);
    const { vector, nonZeroTerms } = vectorizer.transformSingleWithBreakdown(cleanedText);
    const probPos = classifier.predictProbaPositive([vector])[0] ?? 0.5;
    const predicted = classifier.predict([vector])[0] ?? (probPos >= 0.5 ? 1 : 0);

    const tokenContributions: TokenContribution[] = nonZeroTerms
      .map(({ term, index, tfidf }) => {
        const weight = classifier.weights[index] ?? 0;
        return {
          term,
          tfidf,
          weight,
          contribution: tfidf * weight,
        };
      })
      .sort((a, b) => Math.abs(b.contribution) - Math.abs(a.contribution));

    return {
      rawText,
      cleanedText,
      tokens,
      predicted,
      probabilityPositive: probPos,
      confidence: predicted === 1 ? probPos : 1 - probPos,
      matchedFeatureCount: nonZeroTerms.length,
      tokenContributions,
    };
  };

  return {
    vocabulary: vectorizer.vocabulary,
    idf: vectorizer.idf,
    weights: classifier.weights,
    intercept: classifier.intercept,
    modelType: modelConfig.modelType,
    cleaningConfig,
    vectorizerConfig,
    splitConfig,
    modelConfig,
    metrics: {
      accuracy,
      precision,
      recall,
      f1Score,
      macroF1,
      confusionMatrix: cm,
      trainSamples: train.length,
      testSamples: test.length,
      trainPositiveCount: train.filter((r) => r.sentiment === 1).length,
      trainNegativeCount: train.filter((r) => r.sentiment === 0).length,
      testPositiveCount: test.filter((r) => r.sentiment === 1).length,
      testNegativeCount: test.filter((r) => r.sentiment === 0).length,
    },
    topPositiveFeatures: topPositive,
    topNegativeFeatures: topNegative,
    testPredictions,
    trainingTimeMs: Math.max(1, Math.round((endTime - startTime) * 10) / 10),
    sampleMatrixPreview,
    predict,
  };
}
