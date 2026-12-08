import type { CleanedReview, SplitConfig } from './types';

export const DEFAULT_SPLIT_CONFIG: SplitConfig = {
  testSize: 0.2,
  randomState: 42,
  stratify: true,
};

// Deterministic Mulberry32 PRNG for reproducible random_state splits
function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleInPlace<T>(items: T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

export function trainTestSplit(
  records: CleanedReview[],
  config: SplitConfig
): { train: CleanedReview[]; test: CleanedReview[] } {
  if (records.length < 4) {
    throw new Error('Dataset must contain at least 4 reviews to split train and test sets.');
  }

  const rng = createRng(config.randomState);
  const clampedTestSize = Math.min(0.5, Math.max(0.1, config.testSize));

  if (!config.stratify) {
    const shuffled = shuffleInPlace(records, rng);
    const testCount = Math.max(1, Math.round(shuffled.length * clampedTestSize));
    return {
      test: shuffled.slice(0, testCount),
      train: shuffled.slice(testCount),
    };
  }

  // Stratified split preserving positive/negative ratio
  const positives = shuffleInPlace(
    records.filter((r) => r.sentiment === 1),
    rng
  );
  const negatives = shuffleInPlace(
    records.filter((r) => r.sentiment === 0),
    rng
  );

  const posTestCount = Math.max(1, Math.round(positives.length * clampedTestSize));
  const negTestCount = Math.max(1, Math.round(negatives.length * clampedTestSize));

  const test = shuffleInPlace(
    [...positives.slice(0, posTestCount), ...negatives.slice(0, negTestCount)],
    rng
  );
  const train = shuffleInPlace(
    [...positives.slice(posTestCount), ...negatives.slice(negTestCount)],
    rng
  );

  return { train, test };
}
