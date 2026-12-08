import type { CleaningConfig } from './types';

export const DEFAULT_CLEANING_CONFIG: CleaningConfig = {
  lowercase: true,
  removeHtml: true,
  removeUrls: true,
  removePunctuation: true,
  removeNumbers: true,
  removeStopwords: true,
  preserveNegations: true,
};

const BASE_STOPWORDS = new Set([
  'a', 'about', 'above', 'after', 'again', 'against', 'all', 'am', 'an', 'and',
  'any', 'are', 'as', 'at', 'be', 'because', 'been', 'before', 'being', 'below',
  'between', 'both', 'but', 'by', 'can', 'could', 'did', 'do', 'does', 'doing',
  'down', 'during', 'each', 'few', 'for', 'from', 'further', 'had', 'has',
  'have', 'having', 'he', 'her', 'here', 'hers', 'herself', 'him', 'himself',
  'his', 'how', 'i', 'if', 'in', 'into', 'is', 'it', 'its', 'itself', 'just',
  'me', 'more', 'most', 'my', 'myself', 'now', 'of', 'off', 'on', 'once',
  'only', 'or', 'other', 'our', 'ours', 'ourselves', 'out', 'over', 'own',
  'same', 'she', 'should', 'so', 'some', 'such', 'than', 'that', 'the', 'their',
  'theirs', 'them', 'themselves', 'then', 'there', 'these', 'they', 'this',
  'those', 'through', 'to', 'too', 'under', 'until', 'up', 'very', 'was', 'we',
  'were', 'what', 'when', 'where', 'which', 'while', 'who', 'whom', 'why',
  'will', 'with', 'would', 'you', 'your', 'yours', 'yourself', 'yourselves',
  'ive', 'im', 'id', 'ill', 'youre', 'thats', 'its', 'product', 'item', 'amazon',
  'bought', 'buy', 'one', 'two', 'got', 'get', 'also', 'really', 'much',
]);

const NEGATION_WORDS = new Set([
  'no', 'not', 'nor', 'never', 'neither', 'none', 'nothing', 'nowhere',
  'hardly', 'barely', 'scarcely', 'dont', 'doesnt', 'didnt', 'wasnt',
  'werent', 'wont', 'wouldnt', 'cant', 'cannot', 'couldnt', 'shouldnt',
  'isnt', 'arent', 'havent', 'hasnt', 'hadnt', 'without',
]);

const CONTRACTIONS: Array<[RegExp, string]> = [
  [/\bdon't\b/gi, 'do not'],
  [/\bdoesn't\b/gi, 'does not'],
  [/\bdidn't\b/gi, 'did not'],
  [/\bwon't\b/gi, 'will not'],
  [/\bwouldn't\b/gi, 'would not'],
  [/\bcan't\b/gi, 'cannot'],
  [/\bcannot\b/gi, 'can not'],
  [/\bcouldn't\b/gi, 'could not'],
  [/\bshouldn't\b/gi, 'should not'],
  [/\bisn't\b/gi, 'is not'],
  [/\baren't\b/gi, 'are not'],
  [/\bwasn't\b/gi, 'was not'],
  [/\bweren't\b/gi, 'were not'],
  [/\bhaven't\b/gi, 'have not'],
  [/\bhasn't\b/gi, 'has not'],
  [/\bhadn't\b/gi, 'had not'],
  [/\bit's\b/gi, 'it is'],
  [/\bi'm\b/gi, 'i am'],
  [/\bi've\b/gi, 'i have'],
  [/\bi'd\b/gi, 'i would'],
  [/\bthat's\b/gi, 'that is'],
];

export function cleanReviewText(rawText: string, config: CleaningConfig): string {
  let text = rawText;

  if (config.removeHtml) {
    text = text.replace(/<[^>]*>/g, ' ');
    text = text.replace(/&amp;/g, ' and ').replace(/&quot;|&apos;|&#39;/g, ' ');
  }

  if (config.removeUrls) {
    text = text.replace(/https?:\/\/\S+|www\.\S+/gi, ' ');
  }

  for (const [pattern, replacement] of CONTRACTIONS) {
    text = text.replace(pattern, replacement);
  }

  if (config.lowercase) {
    text = text.toLowerCase();
  }

  if (config.removeNumbers) {
    text = text.replace(/\d+/g, ' ');
  }

  if (config.removePunctuation) {
    text = text.replace(/[^a-zA-Z0-9\s]/g, ' ');
  }

  let tokens = text
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 1);

  if (config.removeStopwords) {
    tokens = tokens.filter((token) => {
      const lower = token.toLowerCase();
      if (config.preserveNegations && NEGATION_WORDS.has(lower)) {
        return true;
      }
      return !BASE_STOPWORDS.has(lower);
    });
  }

  return tokens.join(' ');
}

export function tokenizeCleanedText(cleanedText: string): string[] {
  if (!cleanedText.trim()) return [];
  return cleanedText.trim().split(/\s+/);
}
