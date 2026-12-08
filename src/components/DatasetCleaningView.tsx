import React, { useMemo, useRef, useState } from 'react';
import { Upload, Plus, RotateCcw, Search } from 'lucide-react';
import type { CleanedReview, CleaningConfig, ReviewRecord, SentimentLabel } from '../ml/types';
import { parseCsvReviews } from '../ml/dataset';

interface DatasetCleaningViewProps {
  reviews: ReviewRecord[];
  cleanedReviews: CleanedReview[];
  cleaningConfig: CleaningConfig;
  onCleaningConfigChange: (next: CleaningConfig) => void;
  onAddReview: (review: ReviewRecord) => void;
  onReplaceDataset: (reviews: ReviewRecord[]) => void;
  onResetDataset: () => void;
}

export const DatasetCleaningView: React.FC<DatasetCleaningViewProps> = ({
  reviews,
  cleanedReviews,
  cleaningConfig,
  onCleaningConfigChange,
  onAddReview,
  onReplaceDataset,
  onResetDataset,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [sentimentFilter, setSentimentFilter] = useState<'all' | 'pos' | 'neg'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [uploadError, setUploadError] = useState<string>('');
  const [showAddForm, setShowAddForm] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Electronics');
  const [newSentiment, setNewSentiment] = useState<SentimentLabel>(1);
  const [newText, setNewText] = useState('');
  const [formError, setFormError] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(reviews.map((r) => r.category))).sort();
    return ['all', ...unique];
  }, [reviews]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return cleanedReviews.filter((r) => {
      if (sentimentFilter === 'pos' && r.sentiment !== 1) return false;
      if (sentimentFilter === 'neg' && r.sentiment !== 0) return false;
      if (categoryFilter !== 'all' && r.category !== categoryFilter) return false;
      if (q) {
        return (
          r.rawText.toLowerCase().includes(q) ||
          r.cleanedText.toLowerCase().includes(q) ||
          r.productTitle.toLowerCase().includes(q) ||
          r.id.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [cleanedReviews, searchQuery, sentimentFilter, categoryFilter]);

  const posCount = reviews.filter((r) => r.sentiment === 1).length;
  const negCount = reviews.length - posCount;

  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = String(reader.result ?? '');
        const parsed = parseCsvReviews(text);
        setUploadError('');
        onReplaceDataset(parsed);
      } catch (err) {
        setUploadError(err instanceof Error ? err.message : 'Unable to parse CSV file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newText.trim()) {
      setFormError('Both product name and review text are required.');
      return;
    }
    const nextReview: ReviewRecord = {
      id: `USR-${String(reviews.length + 1).padStart(3, '0')}`,
      productTitle: newTitle.trim(),
      category: newCategory,
      rating: newSentiment === 1 ? 5 : 1,
      rawText: newText.trim(),
      sentiment: newSentiment,
    };
    onAddReview(nextReview);
    setNewTitle('');
    setNewText('');
    setFormError('');
    setShowAddForm(false);
  };

  const toggleOption = (key: keyof CleaningConfig) => {
    onCleaningConfigChange({
      ...cleaningConfig,
      [key]: !cleaningConfig[key],
    });
  };

  return (
    <div className="space-y-6">
      {/* Text Cleaning Configuration */}
      <section className="bg-neutral-900 border border-neutral-800 rounded-lg p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-yellow-400">
              Text Preprocessing & Cleaning Rules
            </h2>
            <p className="mt-1 text-sm text-neutral-300">
              Configure Pandas / Regex normalization steps. Toggling any rule immediately cleans the corpus and retrains TF-IDF features.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,text/csv"
              onChange={handleCsvUpload}
              className="hidden"
              aria-label="Upload CSV dataset"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-yellow-300 bg-neutral-950 border border-yellow-400/40 hover:bg-neutral-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
              Import CSV
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-neutral-950 bg-yellow-400 hover:bg-yellow-300 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              Add Review
            </button>
            <button
              type="button"
              onClick={onResetDataset}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-neutral-300 hover:text-yellow-300 hover:bg-neutral-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset Default
            </button>
          </div>
        </div>

        {uploadError && (
          <p role="alert" className="mt-3 text-xs font-medium text-red-400">
            {uploadError}
          </p>
        )}

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {(
            [
              { key: 'lowercase', label: 'Lowercase text', hint: 'Normalize case' },
              { key: 'removeHtml', label: 'Strip HTML tags', hint: 'Remove <br /> markup' },
              { key: 'removeUrls', label: 'Remove URLs', hint: 'Strip http/www links' },
              { key: 'removePunctuation', label: 'Strip punctuation', hint: 'Keep alphanumeric tokens' },
              { key: 'removeNumbers', label: 'Remove digits', hint: 'Drop numeric tokens' },
              { key: 'removeStopwords', label: 'Remove stopwords', hint: 'Filter filler words' },
              { key: 'preserveNegations', label: 'Keep negation words', hint: 'Retain "not", "never"' },
            ] as const
          ).map((opt) => (
            <label
              key={opt.key}
              className={`flex items-start gap-2.5 p-3 rounded-md border transition-colors cursor-pointer select-none ${
                cleaningConfig[opt.key]
                  ? 'bg-neutral-950 border-yellow-400/50 hover:border-yellow-400'
                  : 'bg-neutral-950/60 border-neutral-800 hover:border-neutral-700'
              }`}
            >
              <input
                type="checkbox"
                checked={cleaningConfig[opt.key]}
                onChange={() => toggleOption(opt.key)}
                disabled={opt.key === 'preserveNegations' && !cleaningConfig.removeStopwords}
                className="mt-0.5 rounded border-neutral-600 bg-neutral-900 accent-yellow-400 focus:ring-yellow-400"
              />
              <div>
                <div className="text-xs font-medium text-neutral-100">{opt.label}</div>
                <div className="text-[11px] text-neutral-400">{opt.hint}</div>
              </div>
            </label>
          ))}
        </div>

        {showAddForm && (
          <form onSubmit={handleAddSubmit} className="mt-5 pt-5 border-t border-neutral-800 grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-5">
              <label htmlFor="new-product-title" className="block text-xs font-medium text-yellow-300 mb-1">
                Product Name
              </label>
              <input
                id="new-product-title"
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g., Bose Wireless Speaker"
                className="w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-1.5 text-sm text-neutral-100 placeholder:text-neutral-500 focus:border-yellow-400 focus:outline-none"
              />
            </div>
            <div className="md:col-span-3">
              <label htmlFor="new-product-category" className="block text-xs font-medium text-yellow-300 mb-1">
                Category
              </label>
              <select
                id="new-product-category"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-1.5 text-sm text-neutral-100 focus:border-yellow-400 focus:outline-none"
              >
                <option value="Electronics">Electronics</option>
                <option value="Home & Kitchen">Home & Kitchen</option>
                <option value="Books">Books</option>
                <option value="Apparel">Apparel</option>
                <option value="Beauty">Beauty</option>
              </select>
            </div>
            <div className="md:col-span-4">
              <label htmlFor="new-product-sentiment" className="block text-xs font-medium text-yellow-300 mb-1">
                Ground-Truth Sentiment
              </label>
              <select
                id="new-product-sentiment"
                value={newSentiment}
                onChange={(e) => setNewSentiment(Number(e.target.value) as SentimentLabel)}
                className="w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-1.5 text-sm text-neutral-100 focus:border-yellow-400 focus:outline-none"
              >
                <option value={1}>Positive (1)</option>
                <option value={0}>Negative (0)</option>
              </select>
            </div>
            <div className="md:col-span-12">
              <label htmlFor="new-review-text" className="block text-xs font-medium text-yellow-300 mb-1">
                Raw Review Text
              </label>
              <textarea
                id="new-review-text"
                rows={2}
                value={newText}
                onChange={(e) => setNewText(e.target.value)}
                placeholder="Write review text to append to training/test corpus..."
                className="w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-1.5 text-sm text-neutral-100 placeholder:text-neutral-500 focus:border-yellow-400 focus:outline-none"
              />
              {formError && <p className="mt-1 text-xs text-red-400">{formError}</p>}
              <div className="mt-2.5 flex items-center gap-2">
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-semibold text-neutral-950 bg-yellow-400 hover:bg-yellow-300 rounded-md transition-colors cursor-pointer"
                >
                  Save & Retrain
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-3 py-1.5 text-xs font-medium text-neutral-300 hover:text-yellow-300 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          </form>
        )}
      </section>

      {/* DataFrame Table */}
      <section className="bg-neutral-900 border border-neutral-800 rounded-lg overflow-hidden">
        <div className="p-5 border-b border-neutral-800 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-yellow-400">
              Amazon Product Reviews DataFrame
            </h2>
            <p className="mt-0.5 text-xs text-neutral-400 font-mono tabular-nums">
              {reviews.length} total rows · {posCount} positive · {negCount} negative
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-yellow-400/70 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search reviews or products..."
                aria-label="Search reviews"
                className="pl-8 pr-3 py-1.5 text-xs rounded-md border border-neutral-700 bg-neutral-950 text-neutral-100 placeholder:text-neutral-500 focus:border-yellow-400 focus:outline-none w-56"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
              className="px-2.5 py-1.5 text-xs rounded-md border border-neutral-700 bg-neutral-950 text-neutral-200 focus:border-yellow-400 focus:outline-none"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c === 'all' ? 'All Categories' : c}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-1 p-1 bg-neutral-950 border border-neutral-800 rounded-lg" role="group" aria-label="Filter by sentiment">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'pos', label: 'Positive' },
                  { id: 'neg', label: 'Negative' },
                ] as const
              ).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSentimentFilter(s.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    sentimentFilter === s.id
                      ? 'bg-yellow-400 text-neutral-950 font-semibold'
                      : 'text-neutral-300 hover:text-yellow-300'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-neutral-800 bg-neutral-950 text-xs font-medium text-yellow-400">
                <th className="py-2.5 px-4">ID</th>
                <th className="py-2.5 px-4">Product</th>
                <th className="py-2.5 px-4">Raw Review Text</th>
                <th className="py-2.5 px-4">Cleaned Text</th>
                <th className="py-2.5 px-4 text-right">Label</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800 text-xs">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 px-4 text-center text-sm text-neutral-400">
                    No reviews matched your search or filter criteria.
                  </td>
                </tr>
              ) : (
                filtered.map((row) => (
                  <tr key={row.id} className="hover:bg-neutral-800/50 transition-colors align-top">
                    <td className="py-3 px-4 font-mono text-yellow-400/90 whitespace-nowrap">
                      {row.id}
                    </td>
                    <td className="py-3 px-4 min-w-[160px]">
                      <div className="font-medium text-neutral-100">{row.productTitle}</div>
                      <div className="text-[11px] text-neutral-400 mt-0.5">
                        {row.category} · {row.rating} Stars
                      </div>
                    </td>
                    <td className="py-3 px-4 text-neutral-300 max-w-xs">{row.rawText}</td>
                    <td className="py-3 px-4 font-mono text-yellow-200/90 max-w-xs break-words">
                      {row.cleanedText}
                    </td>
                    <td className="py-3 px-4 text-right font-medium whitespace-nowrap">
                      <span className={row.sentiment === 1 ? 'text-yellow-400' : 'text-red-400'}>
                        {row.sentiment === 1 ? 'Positive (1)' : 'Negative (0)'}
                      </span>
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
