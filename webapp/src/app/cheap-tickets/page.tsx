'use client';

import { useState, useEffect } from 'react';
import { TrendingDown, DollarSign, ArrowUpDown, Filter } from 'lucide-react';
import { EventCard, StatsCard, EventGridSkeleton, EmptyState } from '@/components';
import { mockEvents } from '@/lib/api';
import { TicketmasterEvent } from '@/types';
import { formatCurrency } from '@/lib/utils';

export default function CheapTicketsPage() {
  const [events, setEvents] = useState<TicketmasterEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [maxPrice, setMaxPrice] = useState(200);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  useEffect(() => {
    setTimeout(() => {
      const eventsWithPrices = mockEvents.filter(e => e.priceRanges?.[0]?.min);
      const sorted = [...eventsWithPrices].sort(
        (a, b) => (a.priceRanges![0].min) - (b.priceRanges![0].min)
      );
      setEvents(sorted);
      setLoading(false);
    }, 1000);
  }, []);

  const filteredEvents = events
    .filter(e => (e.priceRanges?.[0]?.min || 0) <= maxPrice)
    .sort((a, b) => {
      const aPrice = a.priceRanges?.[0]?.min || 0;
      const bPrice = b.priceRanges?.[0]?.min || 0;
      return sortOrder === 'asc' ? aPrice - bPrice : bPrice - aPrice;
    });

  const lowestPrice = events[0]?.priceRanges?.[0]?.min || 0;
  const avgPrice = events.length > 0
    ? events.reduce((sum, e) => sum + (e.priceRanges?.[0]?.min || 0), 0) / events.length
    : 0;
  const under100Count = events.filter(e => (e.priceRanges?.[0]?.min || 0) < 100).length;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
          <TrendingDown className="w-8 h-8 text-[var(--success)]" />
          Cheapest Tickets
        </h1>
        <p className="text-[var(--muted)]">
          Find the best deals on events. Sorted by lowest price first.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatsCard
          title="Lowest Price"
          value={formatCurrency(lowestPrice)}
          subtitle="Available now"
          icon={DollarSign}
          variant="gradient"
        />
        <StatsCard
          title="Average Price"
          value={formatCurrency(avgPrice)}
          subtitle="Across all events"
          icon={TrendingDown}
        />
        <StatsCard
          title="Under $100"
          value={under100Count}
          subtitle="Events available"
          icon={DollarSign}
        />
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4 items-center p-4 bg-[var(--card)] border border-[var(--border)] rounded-xl">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-[var(--muted)]" />
          <span className="text-sm font-medium">Filters:</span>
        </div>

        <div className="flex items-center gap-3 flex-1">
          <label className="text-sm text-[var(--muted)]">Max Price:</label>
          <input
            type="range"
            min="25"
            max="500"
            step="25"
            value={maxPrice}
            onChange={(e) => setMaxPrice(parseInt(e.target.value))}
            className="flex-1 max-w-xs accent-[var(--primary)]"
          />
          <span className="text-sm font-bold text-[var(--success)] min-w-[60px]">
            {formatCurrency(maxPrice)}
          </span>
        </div>

        <button
          onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
          className="btn-secondary flex items-center gap-2"
        >
          <ArrowUpDown className="w-4 h-4" />
          {sortOrder === 'asc' ? 'Low to High' : 'High to Low'}
        </button>
      </div>

      {/* Quick Filter Buttons */}
      <div className="flex gap-2 flex-wrap">
        {[50, 100, 150, 200, 300, 500].map((price) => (
          <button
            key={price}
            onClick={() => setMaxPrice(price)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
              maxPrice === price
                ? 'bg-[var(--success)] text-black'
                : 'bg-[var(--card)] border border-[var(--border)] hover:border-[var(--success)]'
            }`}
          >
            Under {formatCurrency(price)}
          </button>
        ))}
      </div>

      {/* Results */}
      {loading ? (
        <EventGridSkeleton count={6} />
      ) : filteredEvents.length === 0 ? (
        <EmptyState
          icon={TrendingDown}
          title="No events in this price range"
          description={`Try increasing your budget above ${formatCurrency(maxPrice)} to see more options.`}
          action={{
            label: 'Show all prices',
            onClick: () => setMaxPrice(500),
          }}
        />
      ) : (
        <>
          <p className="text-sm text-[var(--muted)]">
            Found {filteredEvents.length} events under {formatCurrency(maxPrice)}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.map((event, index) => (
              <div key={event.id} className="relative">
                {index < 3 && (
                  <div className="absolute -top-2 -left-2 z-10 w-8 h-8 rounded-full bg-[var(--success)] flex items-center justify-center text-black font-bold text-sm">
                    #{index + 1}
                  </div>
                )}
                <EventCard event={event} />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
