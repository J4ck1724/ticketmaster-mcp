'use client';

import { useState, useEffect } from 'react';
import { Clock, Zap, TrendingDown, Timer, Bell } from 'lucide-react';
import { EventCard, StatsCard, EventGridSkeleton, EmptyState } from '@/components';
import { mockEvents } from '@/lib/api';
import { TicketmasterEvent } from '@/types';
import { formatCurrency } from '@/lib/utils';

export default function DealsPage() {
  const [events, setEvents] = useState<TicketmasterEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeFilter, setTimeFilter] = useState<'24h' | '48h' | 'week'>('48h');

  useEffect(() => {
    setTimeout(() => {
      // In production, filter by actual dates
      setEvents(mockEvents);
      setLoading(false);
    }, 1000);
  }, [timeFilter]);

  const eventsWithPrices = events.filter(e => e.priceRanges?.[0]?.min);
  const avgDiscount = 25; // Mock discount percentage
  const dealsCount = eventsWithPrices.length;
  const totalSavings = eventsWithPrices.reduce((sum, e) => {
    const price = e.priceRanges?.[0]?.min || 0;
    return sum + (price * avgDiscount / 100);
  }, 0);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
          <Clock className="w-8 h-8 text-[var(--accent)]" />
          Last Minute Deals
        </h1>
        <p className="text-[var(--muted)]">
          Events happening soon with potential discounts. Don&apos;t miss out!
        </p>
      </div>

      {/* Alert Banner */}
      <div className="p-4 bg-gradient-to-r from-[var(--accent)]/20 to-[var(--primary)]/20 border border-[var(--accent)]/30 rounded-xl flex items-center gap-4">
        <div className="p-2 bg-[var(--accent)] rounded-full">
          <Zap className="w-5 h-5 text-black" />
        </div>
        <div className="flex-1">
          <h3 className="font-semibold">Flash Deals Active!</h3>
          <p className="text-sm text-[var(--muted)]">
            Prices often drop as event dates approach. Check back frequently!
          </p>
        </div>
        <button className="btn-secondary flex items-center gap-2">
          <Bell className="w-4 h-4" />
          Set Alert
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatsCard
          title="Deals Available"
          value={dealsCount}
          subtitle="In the next 48 hours"
          icon={Clock}
          variant="gradient"
        />
        <StatsCard
          title="Average Savings"
          value={`${avgDiscount}%`}
          subtitle="Compared to advance purchase"
          icon={TrendingDown}
        />
        <StatsCard
          title="Potential Savings"
          value={formatCurrency(totalSavings)}
          subtitle="Across all deals"
          icon={Zap}
        />
      </div>

      {/* Time Filters */}
      <div className="flex gap-3">
        <button
          onClick={() => setTimeFilter('24h')}
          className={`px-6 py-3 rounded-xl font-medium transition-all flex items-center gap-2 ${
            timeFilter === '24h'
              ? 'bg-[var(--accent)] text-black'
              : 'bg-[var(--card)] border border-[var(--border)] hover:border-[var(--accent)]'
          }`}
        >
          <Timer className="w-4 h-4" />
          Next 24 Hours
        </button>
        <button
          onClick={() => setTimeFilter('48h')}
          className={`px-6 py-3 rounded-xl font-medium transition-all flex items-center gap-2 ${
            timeFilter === '48h'
              ? 'bg-[var(--accent)] text-black'
              : 'bg-[var(--card)] border border-[var(--border)] hover:border-[var(--accent)]'
          }`}
        >
          <Timer className="w-4 h-4" />
          Next 48 Hours
        </button>
        <button
          onClick={() => setTimeFilter('week')}
          className={`px-6 py-3 rounded-xl font-medium transition-all flex items-center gap-2 ${
            timeFilter === 'week'
              ? 'bg-[var(--accent)] text-black'
              : 'bg-[var(--card)] border border-[var(--border)] hover:border-[var(--accent)]'
          }`}
        >
          <Timer className="w-4 h-4" />
          This Week
        </button>
      </div>

      {/* Deals Grid */}
      {loading ? (
        <EventGridSkeleton count={6} />
      ) : events.length === 0 ? (
        <EmptyState
          icon={Clock}
          title="No last minute deals"
          description="Check back later for events happening soon."
        />
      ) : (
        <>
          <p className="text-sm text-[var(--muted)]">
            Found {events.length} events with potential deals
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event, index) => (
              <div key={event.id} className="relative">
                {/* Urgency Badge */}
                <div className="absolute -top-2 -right-2 z-10 px-3 py-1 bg-[var(--accent)] text-black text-xs font-bold rounded-full flex items-center gap-1">
                  <Zap className="w-3 h-3" />
                  {index < 2 ? 'HOT DEAL' : 'ENDING SOON'}
                </div>
                <EventCard event={event} />
              </div>
            ))}
          </div>
        </>
      )}

      {/* Tips */}
      <div className="p-6 bg-[var(--card)] border border-[var(--border)] rounded-xl">
        <h3 className="font-bold mb-4">Tips for Getting the Best Deals</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-[var(--muted)]">
          <div className="flex items-start gap-3">
            <span className="text-[var(--accent)]">1.</span>
            <p>Check back frequently - prices can drop hours before an event.</p>
          </div>
          <div className="flex items-start gap-3">
            <span className="text-[var(--accent)]">2.</span>
            <p>Set alerts for events you&apos;re interested in to get notified of price drops.</p>
          </div>
          <div className="flex items-start gap-3">
            <span className="text-[var(--accent)]">3.</span>
            <p>Be flexible with seating - cheaper seats often become available last minute.</p>
          </div>
          <div className="flex items-start gap-3">
            <span className="text-[var(--accent)]">4.</span>
            <p>Weekday events typically have more last-minute availability than weekends.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
