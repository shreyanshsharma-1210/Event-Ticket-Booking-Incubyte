import { Search, SlidersHorizontal } from 'lucide-react';
import type { FormEvent } from 'react';
import type { EventSearchFilters } from '../../services/eventsService';

const CATEGORIES = ['', 'concert', 'conference', 'sports', 'theatre'] as const;

interface EventSearchBarProps {
  filters: EventSearchFilters;
  onChange: (next: EventSearchFilters) => void;
  onSubmit: (e: FormEvent) => void;
  onReset: () => void;
}

export function EventSearchBar({ filters, onChange, onSubmit, onReset }: EventSearchBarProps) {
  const update = (patch: Partial<EventSearchFilters>) => onChange({ ...filters, ...patch });

  return (
    <form
      onSubmit={onSubmit}
      aria-label="Search and filter events"
      className="rounded-2xl border border-slate-800 bg-[#111827] p-5 space-y-4"
    >
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Category filter">
        {CATEGORIES.map((cat) => {
          const active = (filters.category ?? '') === cat;
          const label = cat === '' ? 'All' : cat.charAt(0).toUpperCase() + cat.slice(1);
          return (
            <button
              key={label}
              type="button"
              aria-pressed={active}
              onClick={() => update({ category: cat })}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C7F464] ${
                active
                  ? 'bg-[#C7F464] text-slate-950'
                  : 'border border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <div>
          <label htmlFor="search-name" className="block text-xs font-medium text-slate-400">
            Search by Name
          </label>
          <div className="relative mt-1">
            <Search
              className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500"
              aria-hidden="true"
            />
            <input
              id="search-name"
              type="text"
              value={filters.name ?? ''}
              onChange={(e) => update({ name: e.target.value })}
              placeholder="Concert, summit..."
              className="w-full rounded-xl border border-slate-700 bg-slate-900 pl-9 pr-3 py-2 text-sm text-white placeholder-slate-500 focus:border-[#C7F464] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="search-venue" className="block text-xs font-medium text-slate-400">
            Venue
          </label>
          <input
            id="search-venue"
            type="text"
            value={filters.venue ?? ''}
            onChange={(e) => update({ venue: e.target.value })}
            placeholder="City or arena"
            className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-[#C7F464] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="search-start-date" className="block text-xs font-medium text-slate-400">
            From Date
          </label>
          <input
            id="search-start-date"
            type="date"
            value={filters.startDate ?? ''}
            onChange={(e) => update({ startDate: e.target.value })}
            className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-[#C7F464] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="search-end-date" className="block text-xs font-medium text-slate-400">
            To Date
          </label>
          <input
            id="search-end-date"
            type="date"
            value={filters.endDate ?? ''}
            onChange={(e) => update({ endDate: e.target.value })}
            className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-[#C7F464] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="search-min-price" className="block text-xs font-medium text-slate-400">
            Min Price ($)
          </label>
          <input
            id="search-min-price"
            type="number"
            min="0"
            step="0.01"
            value={filters.minPrice ?? ''}
            onChange={(e) => update({ minPrice: e.target.value })}
            placeholder="0"
            className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-[#C7F464] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="search-max-price" className="block text-xs font-medium text-slate-400">
            Max Price ($)
          </label>
          <input
            id="search-max-price"
            type="number"
            min="0"
            step="0.01"
            value={filters.maxPrice ?? ''}
            onChange={(e) => update({ maxPrice: e.target.value })}
            placeholder="500"
            className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-[#C7F464] focus:outline-none"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3">
        <button
          type="button"
          onClick={onReset}
          className="rounded-xl border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-300 hover:border-slate-500 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C7F464]"
        >
          Reset Filters
        </button>
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-xl bg-[#C7F464] px-4 py-2 text-sm font-bold text-slate-950 hover:bg-[#d6f887] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C7F464]"
        >
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          Apply Filters
        </button>
      </div>
    </form>
  );
}
