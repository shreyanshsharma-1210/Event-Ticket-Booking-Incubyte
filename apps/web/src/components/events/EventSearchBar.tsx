import type { FormEvent } from 'react';
import { AlertCircle, Search, RotateCcw } from 'lucide-react';
import type { EventSearchFilters } from '../../services/eventsService';
import { validateSearchFilterFields } from '../../utils/validation';

export type SortOption = 'date-asc' | 'date-desc' | 'price-asc' | 'price-desc' | 'seats-desc';

interface EventSearchBarProps {
  filters: EventSearchFilters;
  onChange: (next: EventSearchFilters) => void;
  onSearch: () => void;
  onReset: () => void;
  categories?: string[];
  sortBy?: SortOption;
  onSortChange?: (sort: SortOption) => void;
  availableOnly?: boolean;
  onAvailableOnlyChange?: (value: boolean) => void;
}

export function EventSearchBar({
  filters,
  onChange,
  onSearch,
  onReset,
  categories = [],
  sortBy,
  onSortChange,
  availableOnly,
  onAvailableOnlyChange,
}: EventSearchBarProps) {
  const validation = validateSearchFilterFields(filters);
  const minHasError = Boolean(validation.minPriceError || validation.priceRangeError);
  const maxHasError = Boolean(validation.maxPriceError || validation.priceRangeError);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validation.isValid) return;
    onSearch();
  };

  const baseInputClass =
    'mt-1.5 w-full rounded-lg border bg-[var(--ep-bg-elevated)] px-3.5 py-2 text-sm text-[var(--ep-text-primary)] placeholder:text-[var(--ep-text-muted)] focus:outline-none';
  const inputClass = `${baseInputClass} border-[var(--ep-border-subtle)] focus:border-[var(--ep-accent)]`;
  const errorInputClass = `${baseInputClass} border-[var(--ep-danger)] focus:border-[var(--ep-danger)]`;
  const labelClass =
    'font-mono-meta block text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--ep-text-secondary)]';

  return (
    <form
      onSubmit={handleSubmit}
      aria-label="Search and filter events"
      className="rounded-2xl border border-[var(--ep-glass-border)] bg-[var(--ep-glass-bg)] p-5 sm:p-6 backdrop-blur-md space-y-5"
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label htmlFor="search-name" className={labelClass}>
            Search by name
          </label>
          <input
            id="search-name"
            type="text"
            value={filters.name ?? ''}
            onChange={(e) => onChange({ ...filters, name: e.target.value })}
            placeholder="Symphony, AI summit, comedy..."
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="search-venue" className={labelClass}>
            Venue
          </label>
          <input
            id="search-venue"
            type="text"
            value={filters.venue ?? ''}
            onChange={(e) => onChange({ ...filters, venue: e.target.value })}
            placeholder="Mumbai, Bengaluru, Indore..."
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="search-category" className={labelClass}>
            Category
          </label>
          {categories.length > 0 ? (
            <input
              id="search-category"
              list="ep-category-options"
              type="text"
              value={filters.category ?? ''}
              onChange={(e) => onChange({ ...filters, category: e.target.value })}
              placeholder="All categories"
              className={inputClass}
            />
          ) : (
            <input
              id="search-category"
              type="text"
              value={filters.category ?? ''}
              onChange={(e) => onChange({ ...filters, category: e.target.value })}
              placeholder="Music, Tech, Theatre..."
              className={inputClass}
            />
          )}
          {categories.length > 0 && (
            <datalist id="ep-category-options">
              {categories.map((cat) => (
                <option key={cat} value={cat} />
              ))}
            </datalist>
          )}
        </div>

        <div>
          <label htmlFor="search-date" className={labelClass}>
            From date
          </label>
          <input
            id="search-date"
            type="date"
            value={filters.startDate ?? ''}
            onChange={(e) => onChange({ ...filters, startDate: e.target.value })}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="search-min-price" className={labelClass}>
            Min price (₹)
          </label>
          <input
            id="search-min-price"
            type="number"
            min="0"
            step="0.01"
            aria-invalid={minHasError}
            aria-describedby={minHasError ? 'search-price-error' : undefined}
            value={filters.minPrice ?? ''}
            onChange={(e) => onChange({ ...filters, minPrice: e.target.value })}
            placeholder="0"
            className={minHasError ? errorInputClass : inputClass}
          />
        </div>

        <div>
          <label htmlFor="search-max-price" className={labelClass}>
            Max price (₹)
          </label>
          <input
            id="search-max-price"
            type="number"
            min="0"
            step="0.01"
            aria-invalid={maxHasError}
            aria-describedby={maxHasError ? 'search-price-error' : undefined}
            value={filters.maxPrice ?? ''}
            onChange={(e) => onChange({ ...filters, maxPrice: e.target.value })}
            placeholder="5000"
            className={maxHasError ? errorInputClass : inputClass}
          />
        </div>
      </div>

      {validation.firstError && (
        <div
          id="search-price-error"
          role="alert"
          className="flex items-center gap-2 rounded-lg border border-[var(--ep-danger)]/45 bg-[var(--ep-danger)]/10 px-3.5 py-2.5 text-xs font-medium text-[var(--ep-danger)]"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{validation.firstError}</span>
        </div>
      )}

      <div className="flex flex-col gap-4 border-t border-[var(--ep-border-neutral)] pt-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-4">
          {onSortChange && (
            <div className="flex items-center gap-2">
              <label
                htmlFor="sort-events"
                className="font-mono-meta text-xs uppercase tracking-[0.12em] text-[var(--ep-text-secondary)]"
              >
                Sort
              </label>
              <select
                id="sort-events"
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value as SortOption)}
                className="rounded-lg border border-[var(--ep-border-subtle)] bg-[var(--ep-bg-elevated)] px-3 py-1.5 text-xs text-[var(--ep-text-primary)] focus:border-[var(--ep-accent)] focus:outline-none"
              >
                <option value="date-asc">Soonest First</option>
                <option value="date-desc">Latest First</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="seats-desc">Most Seats Available</option>
              </select>
            </div>
          )}

          {onAvailableOnlyChange && (
            <label className="inline-flex items-center gap-2 text-xs text-[var(--ep-text-secondary)] cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(availableOnly)}
                onChange={(e) => onAvailableOnlyChange(e.target.checked)}
                className="h-4 w-4 accent-[var(--ep-accent)]"
              />
              <span>Available seats only</span>
            </label>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={!validation.isValid}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-[var(--ep-accent)] px-6 text-xs font-semibold tracking-[0.04em] text-[var(--ep-accent-contrast)] hover:bg-[var(--ep-accent-hover)] disabled:cursor-not-allowed disabled:opacity-45 transition-colors"
          >
            <Search className="h-3.5 w-3.5" />
            <span>Apply Filters</span>
          </button>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--ep-border-strong)] px-5 text-xs font-medium tracking-[0.04em] text-[var(--ep-text-secondary)] hover:border-[var(--ep-accent)] hover:text-[var(--ep-text-primary)] transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Filters</span>
          </button>
        </div>
      </div>
    </form>
  );
}
