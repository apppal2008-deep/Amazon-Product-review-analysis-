import type { CleaningConfig, ModelConfig, SplitConfig, VectorizerConfig } from './types';

export interface NotebookCell {
  id: string;
  title: string;
  cellType: 'markdown' | 'code';
  source: string;
}

export function buildColabCells(
  cleaning: CleaningConfig,
  vectorizer: VectorizerConfig,
  split: SplitConfig,
  model: ModelConfig
): NotebookCell[] {
  const modelImport =
    model.modelType === 'multinomial_nb'
      ? 'from sklearn.naive_bayes import MultinomialNB'
      : model.modelType === 'linear_svc'
        ? 'from sklearn.svm import LinearSVC'
        : 'from sklearn.linear_model import LogisticRegression';

  const modelInit =
    model.modelType === 'multinomial_nb'
      ? `model = MultinomialNB(alpha=${model.alpha.toFixed(2)})`
      : model.modelType === 'linear_svc'
        ? `model = LinearSVC(C=${model.regularizationC.toFixed(2)}, random_state=${split.randomState})`
        : `model = LogisticRegression(C=${model.regularizationC.toFixed(2)}, max_iter=1000, random_state=${split.randomState})`;

  const stratifyArg = split.stratify ? ', stratify=y' : '';

  return [
    {
      id: 'cell-1',
      title: '1. Import Libraries (Pandas, NumPy, Scikit-learn)',
      cellType: 'code',
      source: `import re
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
${modelImport}
from sklearn.metrics import accuracy_score, f1_score, classification_report, confusion_matrix`,
    },
    {
      id: 'cell-2',
      title: '2. Load Amazon Product Review Dataset',
      cellType: 'code',
      source: `# Load CSV exported from the workbench or Kaggle/Amazon Reviews dataset
df = pd.read_csv("amazon_product_reviews.csv")

# Map star ratings or keep binary sentiment (1 = Positive, 0 = Negative)
df = df.dropna(subset=["review_text", "sentiment"])
print(f"Loaded {len(df)} reviews | Positive: {(df['sentiment'] == 1).sum()} | Negative: {(df['sentiment'] == 0).sum()}")
df.head()`,
    },
    {
      id: 'cell-3',
      title: '3. Clean & Preprocess Review Text',
      cellType: 'code',
      source: `STOPWORDS = {
    "a", "an", "and", "are", "as", "at", "be", "by", "for", "from",
    "has", "he", "in", "is", "it", "its", "of", "on", "that", "the",
    "to", "was", "were", "will", "with", "this", "they", "you", "your"
}
NEGATIONS = {"no", "not", "never", "neither", "nor", "cannot"}

def clean_review_text(text: str) -> str:
    text = str(text)
    ${cleaning.removeHtml ? 'text = re.sub(r"<[^>]+>", " ", text)' : '# HTML tag removal disabled'}
    ${cleaning.removeUrls ? 'text = re.sub(r"https?://\\S+|www\\.\\S+", " ", text)' : '# URL removal disabled'}
    ${cleaning.lowercase ? 'text = text.lower()' : '# Lowercasing disabled'}
    ${cleaning.removeNumbers ? 'text = re.sub(r"\\d+", " ", text)' : '# Number removal disabled'}
    ${cleaning.removePunctuation ? 'text = re.sub(r"[^a-zA-Z0-9\\s]", " ", text)' : '# Punctuation removal disabled'}
    tokens = [t for t in text.split() if len(t) > 1]
    ${
      cleaning.removeStopwords
        ? cleaning.preserveNegations
          ? 'tokens = [t for t in tokens if (t in NEGATIONS or t not in STOPWORDS)]'
          : 'tokens = [t for t in tokens if t not in STOPWORDS]'
        : '# Stopword removal disabled'
    }
    return " ".join(tokens)

df["cleaned_text"] = df["review_text"].apply(clean_review_text)
df[["review_text", "cleaned_text", "sentiment"]].head()`,
    },
    {
      id: 'cell-4',
      title: '4. Train / Test Split & TF-IDF Feature Extraction',
      cellType: 'code',
      source: `X_text = df["cleaned_text"]
y = df["sentiment"].astype(int).values

# Split dataset before fitting TF-IDF to prevent data leakage
X_train_text, X_test_text, y_train, y_test = train_test_split(
    X_text, y, test_size=${split.testSize.toFixed(2)}, random_state=${split.randomState}${stratifyArg}
)

vectorizer = TfidfVectorizer(
    ngram_range=(1, ${vectorizer.ngramMax}),
    max_features=${vectorizer.maxFeatures},
    min_df=${vectorizer.minDf},
    sublinear_tf=${vectorizer.sublinearTf ? 'True' : 'False'}
)

X_train = vectorizer.fit_transform(X_train_text)
X_test = vectorizer.transform(X_test_text)

print(f"Train shape: {X_train.shape} | Test shape: {X_test.shape}")`,
    },
    {
      id: 'cell-5',
      title: '5. Train Classifier & Evaluate (Accuracy & F1-Score)',
      cellType: 'code',
      source: `${modelInit}
model.fit(X_train, y_train)

y_pred = model.predict(X_test)
acc = accuracy_score(y_test, y_pred)
f1 = f1_score(y_test, y_pred)

print(f"Test Accuracy : {acc:.4f}")
print(f"Test F1-Score : {f1:.4f}\\n")
print("Confusion Matrix:")
print(confusion_matrix(y_test, y_pred))
print("\\nClassification Report:")
print(classification_report(y_test, y_pred, target_names=["Negative", "Positive"]))`,
    },
    {
      id: 'cell-6',
      title: '6. Predict Sentiment on New Amazon Reviews',
      cellType: 'code',
      source: `def predict_review_sentiment(new_reviews):
    cleaned = [clean_review_text(r) for r in new_reviews]
    features = vectorizer.transform(cleaned)
    preds = model.predict(features)
    for review, pred in zip(new_reviews, preds):
        label = "Positive" if pred == 1 else "Negative"
        print(f"[{label}] {review}")

sample_reviews = [
    "Battery lasts all week and sound clarity is awesome!",
    "Stopped charging after three days, cheap plastic broke easily."
]
predict_review_sentiment(sample_reviews)`,
    },
  ];
}

export function generatePythonScript(
  cleaning: CleaningConfig,
  vectorizer: VectorizerConfig,
  split: SplitConfig,
  model: ModelConfig
): string {
  const cells = buildColabCells(cleaning, vectorizer, split, model);
  return cells.map((c) => `# %% ${c.title}\n${c.source}`).join('\n\n');
}

export function generateIpynbJson(
  cleaning: CleaningConfig,
  vectorizer: VectorizerConfig,
  split: SplitConfig,
  model: ModelConfig
): string {
  const cells = buildColabCells(cleaning, vectorizer, split, model);
  const ipynb = {
    nbformat: 4,
    nbformat_minor: 0,
    metadata: {
      colab: {
        provenance: [],
        name: 'Amazon_Product_Review_Sentiment_Analysis.ipynb',
      },
      kernelspec: {
        name: 'python3',
        display_name: 'Python 3',
      },
      language_info: {
        name: 'python',
      },
    },
    cells: [
      {
        cell_type: 'markdown',
        metadata: {},
        source: [
          '# Amazon Product Review Sentiment Analysis\n',
          '\n',
          'Intermediate NLP classification pipeline using **Pandas**, **NumPy**, and **Scikit-learn** (`TfidfVectorizer`, `train_test_split`, `accuracy_score`, `f1_score`).\n',
        ],
      },
      ...cells.map((cell) => ({
        cell_type: 'code',
        execution_count: null,
        metadata: {},
        outputs: [],
        source: cell.source.split('\n').map((line, i, arr) => (i < arr.length - 1 ? `${line}\n` : line)),
      })),
    ],
  };

  return JSON.stringify(ipynb, null, 2);
}
