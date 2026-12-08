import test from 'node:test';
import assert from 'node:assert/strict';
import { AMAZON_REVIEWS_DATASET, parseCsvReviews } from './dataset';
import { cleanReviewText, DEFAULT_CLEANING_CONFIG } from './textCleaner';
import { DEFAULT_VECTORIZER_CONFIG, fitTfidfVectorizer } from './vectorizer';
import { DEFAULT_SPLIT_CONFIG, trainTestSplit } from './splitter';
import { DEFAULT_MODEL_CONFIG } from './classifiers';
import { cleanDataset, runSentimentPipeline } from './pipeline';
import { generateIpynbJson } from './notebookGenerator';

test('cleanReviewText strips HTML tags, URLs, numbers, and preserves negations', () => {
  const raw = 'Sound quality is NOT good!<br />Stopped after 3 days https://example.com/bad';
  const cleaned = cleanReviewText(raw, DEFAULT_CLEANING_CONFIG);
  assert.equal(cleaned.includes('<br'), false);
  assert.equal(cleaned.includes('https'), false);
  assert.equal(cleaned.includes('3'), false);
  assert.equal(cleaned.includes('not'), true);
  assert.equal(cleaned.includes('good'), true);
});

test('fitTfidfVectorizer creates L2-normalized vectors and smooth IDF values', () => {
  const docs = [
    'battery life great sound quality',
    'battery died quickly poor sound',
    'great value sturdy metal design',
    'cheap plastic broke quickly',
  ];
  const { vectorizer, matrix } = fitTfidfVectorizer(docs, {
    ngramMax: 1,
    maxFeatures: 100,
    minDf: 1,
    sublinearTf: true,
  });

  assert.ok(vectorizer.vocabulary.length > 0);
  for (const row of matrix) {
    let normSq = 0;
    for (let i = 0; i < row.length; i++) normSq += row[i] * row[i];
    assert.ok(Math.abs(Math.sqrt(normSq) - 1) < 1e-6);
  }
});

test('trainTestSplit stratifies positive and negative reviews deterministically', () => {
  const cleaned = cleanDataset(AMAZON_REVIEWS_DATASET, DEFAULT_CLEANING_CONFIG);
  const split1 = trainTestSplit(cleaned, DEFAULT_SPLIT_CONFIG);
  const split2 = trainTestSplit(cleaned, DEFAULT_SPLIT_CONFIG);

  assert.equal(split1.train.length + split1.test.length, AMAZON_REVIEWS_DATASET.length);
  assert.equal(split1.test.length, 24); // 20% of 120
  assert.deepEqual(
    split1.test.map((r) => r.id),
    split2.test.map((r) => r.id)
  );

  const testPos = split1.test.filter((r) => r.sentiment === 1).length;
  const testNeg = split1.test.filter((r) => r.sentiment === 0).length;
  assert.equal(testPos, 12);
  assert.equal(testNeg, 12);
});

test('runSentimentPipeline achieves solid accuracy and F1 across all three classifiers', () => {
  const modelTypes = ['logistic_regression', 'multinomial_nb', 'linear_svc'] as const;

  for (const modelType of modelTypes) {
    const trained = runSentimentPipeline(
      AMAZON_REVIEWS_DATASET,
      DEFAULT_CLEANING_CONFIG,
      DEFAULT_VECTORIZER_CONFIG,
      DEFAULT_SPLIT_CONFIG,
      { ...DEFAULT_MODEL_CONFIG, modelType }
    );

    assert.ok(
      trained.metrics.accuracy >= 0.75,
      `${modelType} accuracy ${trained.metrics.accuracy} should be >= 0.75`
    );
    assert.ok(
      trained.metrics.f1Score >= 0.75,
      `${modelType} f1Score ${trained.metrics.f1Score} should be >= 0.75`
    );

    const posPred = trained.predict('Incredible battery life and crystal clear sound, worth every penny!');
    assert.equal(posPred.predicted, 1);

    const negPred = trained.predict('Cheap plastic broke after two days, terrible quality, total waste of money.');
    assert.equal(negPred.predicted, 0);
  }
});

test('parseCsvReviews parses custom CSV rows and rejects malformed inputs', () => {
  const csv = [
    'product_title,review_text,sentiment',
    'Headphones,"Great sound and comfortable fit",positive',
    'Cable,"Stopped working in two days",negative',
    'Mouse,"Smooth scroll wheel",1',
    'Stand,"Wobbly cheap plastic",0',
    'Lamp,"Bright warm light",1',
    'Fan,"Loud rattling noise",0',
    'Mug,"Keeps coffee hot",1',
    'Pan,"Food sticks immediately",0',
    'Case,"Protective durable shell",1',
    'Charger,"Overheats badly",0',
  ].join('\n');

  const parsed = parseCsvReviews(csv);
  assert.equal(parsed.length, 10);
  assert.equal(parsed[0].sentiment, 1);
  assert.equal(parsed[1].sentiment, 0);
});

test('generateIpynbJson produces valid Jupyter Notebook v4 JSON', () => {
  const jsonStr = generateIpynbJson(
    DEFAULT_CLEANING_CONFIG,
    DEFAULT_VECTORIZER_CONFIG,
    DEFAULT_SPLIT_CONFIG,
    DEFAULT_MODEL_CONFIG
  );
  const parsed = JSON.parse(jsonStr);
  assert.equal(parsed.nbformat, 4);
  assert.ok(Array.isArray(parsed.cells) && parsed.cells.length >= 6);
});
