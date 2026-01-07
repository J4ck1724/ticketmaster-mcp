'use client';

import { useState } from 'react';
import { Search, Filter, X, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SearchFiltersProps {
  onSearch: (query: string) => void;
  onFilterChange: (filters: FilterState) => void;
  categories?: string[];
  showDateFilter?: boolean;
  showPriceFilter?: boolean;
}

export interface FilterState {
  category: string;
  dateRange: 'all' | 'today' | 'tomorrow' | 'weekend' | 'week' | 'month';
  priceRange: [number, number];
  sortBy: 'date' | 'price-low' | 'price-high' | 'popularity';
}

const defaultCategories = ['All', 'Music', 'Sports', 'Arts & Theatre', 'Comedy', 'Family'];
const dateRanges = [
  { value: 'all', label: 'All Dates' },
  { value: 'today', label: 'Today' },
  { value: 'tomorrow', label: 'Tomorrow' },
  { value: 'weekend', label: 'This Weekend' },
  { value: 'week', label: 'This Week' },
  { value: 'month', label: 'This Month' },
];

export function SearchFilters({
  onSearch,
  onFilterChange,
  categories = defaultCategories,
  showDateFilter = true,
  showPriceFilter = true,
}: SearchFiltersProps) {
  const [query, setQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    category: 'All',
    dateRange: 'all',
    priceRange: [0, 1000],
    sortBy: 'date',
  });

  const handleQueryChange = (value: string) => {
    setQuery(value);
    onSearch(value);
  };

  const handleFilterChange = (key: keyof FilterState, value: FilterState[keyof FilterState]) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--muted)]" />
          <input
            type="text"
            placeholder="Search events, artists, or venues..."
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            className="input pl-12"
          />
          {query && (
            <button
              onClick={() => handleQueryChange('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--muted)] hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={cn(
            'btn-secondary flex items-center gap-2',
            showFilters && 'border-[var(--primary)] text-[var(--primary)]'
          )}
        >
          <Filter className="w-4 h-4" />
          Filters
        </button>
      </div>

      {/* Category Pills */}
      <div className="flex gap-2 flex-wrap">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => handleFilterChange('category', cat)}
            className={cn(
              'px-4 py-2 rounded-full text-sm font-medium transition-all',
              filters.category === cat
                ? 'bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] text-white'
                : 'bg-[var(--card)] border border-[var(--border)] text-[var(--muted)] hover:text-white hover:border-[var(--primary)]'
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Expanded Filters */}
      {showFilters && (
        <div className="p-4 bg-[var(--card)] border border-[var(--border)] rounded-xl grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Date Range */}
          {showDateFilter && (
            <div>
              <label className="text-sm text-[var(--muted)] mb-2 block">Date Range</label>
              <div className="relative">
                <select
                  value={filters.dateRange}
                  onChange={(e) => handleFilterChange('dateRange', e.target.value as FilterState['dateRange'])}
                  className="input appearance-none cursor-pointer"
                >
                  {dateRanges.map((range) => (
                    <option key={range.value} value={range.value}>
                      {range.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--muted)] pointer-events-none" />
              </div>
            </div>
          )}

          {/* Price Range */}
          {showPriceFilter && (
            <div>
              <label className="text-sm text-[var(--muted)] mb-2 block">
                Max Price: ${filters.priceRange[1]}
              </label>
              <input
                type="range"
                min="0"
                max="1000"
                step="25"
                value={filters.priceRange[1]}
                onChange={(e) => handleFilterChange('priceRange', [0, parseInt(e.target.value)])}
                className="w-full accent-[var(--primary)]"
              />
            </div>
          )}

          {/* Sort By */}
          <div>
            <label className="text-sm text-[var(--muted)] mb-2 block">Sort By</label>
            <div className="relative">
              <select
                value={filters.sortBy}
                onChange={(e) => handleFilterChange('sortBy', e.target.value as FilterState['sortBy'])}
                className="input appearance-none cursor-pointer"
              >
                <option value="date">Date (Soonest)</option>
                <option value="price-low">Price (Low to High)</option>
                <option value="price-high">Price (High to Low)</option>
                <option value="popularity">Popularity</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--muted)] pointer-events-none" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
