import type { VectorizerConfig } from './types';
import { tokenizeCleanedText } from './textCleaner';

export const DEFAULT_VECTORIZER_CONFIG: VectorizerConfig = {
  ngramMax: 2,
  maxFeatures: 600,
  minDf: 2,
  sublinearTf: true,
};

export interface FittedVectorizer {
  vocabulary: string[];
  termToIndex: Map<string, number>;
  idf: Float64Array;
  docFreqs: Int32Array;
  transform: (cleanedDocs: string[]) => Float64Array[];
  transformSingleWithBreakdown: (cleanedDoc: string) => {
    vector: Float64Array;
    nonZeroTerms: { term: string; index: number; tfidf: number }[];
  };
}

export function extractNgrams(tokens: string[], ngramMax: 1 | 2): string[] {
  if (tokens.length === 0) return [];
  const terms: string[] = [...tokens];
  if (ngramMax === 2 && tokens.length > 1) {
    for (let i = 0; i < tokens.length - 1; i++) {
      terms.push(`${tokens[i]} ${tokens[i + 1]}`);
    }
  }
  return terms;
}

export function fitTfidfVectorizer(
  cleanedTrainDocs: string[],
  config: VectorizerConfig
): { vectorizer: FittedVectorizer; matrix: Float64Array[] } {
  const nDocs = cleanedTrainDocs.length;
  const dfMap = new Map<string, number>();
  const tfTotalMap = new Map<string, number>();
  const docTermCounts: Map<string, number>[] = [];

  for (const doc of cleanedTrainDocs) {
    const tokens = tokenizeCleanedText(doc);
    const terms = extractNgrams(tokens, config.ngramMax);
    const counts = new Map<string, number>();
    const seen = new Set<string>();

    for (const term of terms) {
      counts.set(term, (counts.get(term) ?? 0) + 1);
      tfTotalMap.set(term, (tfTotalMap.get(term) ?? 0) + 1);
      if (!seen.has(term)) {
        seen.add(term);
        dfMap.set(term, (dfMap.get(term) ?? 0) + 1);
      }
    }
    docTermCounts.push(counts);
  }

  // Filter by minDf and sort by corpus frequency (then alphabetically for determinism)
  const effectiveMinDf = Math.min(config.minDf, Math.max(1, nDocs));
  const candidateTerms = Array.from(dfMap.entries())
    .filter(([, df]) => df >= effectiveMinDf)
    .sort((a, b) => {
      const freqDiff = (tfTotalMap.get(b[0]) ?? 0) - (tfTotalMap.get(a[0]) ?? 0);
      if (freqDiff !== 0) return freqDiff;
      return a[0].localeCompare(b[0]);
    })
    .slice(0, config.maxFeatures)
    .map(([term]) => term);

  // Sort final vocabulary alphabetically like Scikit-learn's vocabulary_
  const vocabulary = [...candidateTerms].sort((a, b) => a.localeCompare(b));
  const termToIndex = new Map<string, number>();
  vocabulary.forEach((term, idx) => termToIndex.set(term, idx));

  const nFeatures = vocabulary.length;
  const idf = new Float64Array(nFeatures);
  const docFreqs = new Int32Array(nFeatures);

  // Scikit-learn smooth_idf=True: idf(t) = log((1 + n) / (1 + df(t))) + 1
  for (let i = 0; i < nFeatures; i++) {
    const df = dfMap.get(vocabulary[i]) ?? 0;
    docFreqs[i] = df;
    idf[i] = Math.log((1 + nDocs) / (1 + df)) + 1;
  }

  function vectorizeCounts(counts: Map<string, number>): {
    vector: Float64Array;
    nonZeroTerms: { term: string; index: number; tfidf: number }[];
  } {
    const vector = new Float64Array(nFeatures);
    const nonZeroIndices: number[] = [];

    for (const [term, rawTf] of counts.entries()) {
      const idx = termToIndex.get(term);
      if (idx === undefined) continue;
      const tf = config.sublinearTf ? 1 + Math.log(rawTf) : rawTf;
      vector[idx] = tf * idf[idx];
      nonZeroIndices.push(idx);
    }

    // L2 normalization
    let normSq = 0;
    for (const idx of nonZeroIndices) {
      normSq += vector[idx] * vector[idx];
    }
    const norm = Math.sqrt(normSq);
    const nonZeroTerms: { term: string; index: number; tfidf: number }[] = [];

    if (norm > 0) {
      for (const idx of nonZeroIndices) {
        vector[idx] /= norm;
        nonZeroTerms.push({
          term: vocabulary[idx],
          index: idx,
          tfidf: vector[idx],
        });
      }
    }

    nonZeroTerms.sort((a, b) => b.tfidf - a.tfidf);
    return { vector, nonZeroTerms };
  }

  const matrix = docTermCounts.map((counts) => vectorizeCounts(counts).vector);

  const transform = (cleanedDocs: string[]): Float64Array[] => {
    return cleanedDocs.map((doc) => {
      const tokens = tokenizeCleanedText(doc);
      const terms = extractNgrams(tokens, config.ngramMax);
      const counts = new Map<string, number>();
      for (const term of terms) {
        counts.set(term, (counts.get(term) ?? 0) + 1);
      }
      return vectorizeCounts(counts).vector;
    });
  };

  const transformSingleWithBreakdown = (cleanedDoc: string) => {
    const tokens = tokenizeCleanedText(cleanedDoc);
    const terms = extractNgrams(tokens, config.ngramMax);
    const counts = new Map<string, number>();
    for (const term of terms) {
      counts.set(term, (counts.get(term) ?? 0) + 1);
    }
    return vectorizeCounts(counts);
  };

  return {
    vectorizer: {
      vocabulary,
      termToIndex,
      idf,
      docFreqs,
      transform,
      transformSingleWithBreakdown,
    },
    matrix,
  };
}
