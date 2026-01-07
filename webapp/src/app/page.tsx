'use client';

import { useState, useEffect } from 'react';
import { Calendar, TrendingDown, MapPin, Clock, Sparkles, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { EventCard, StatsCard, EventGridSkeleton } from '@/components';
import { mockEvents } from '@/lib/api';
import { useAppStore } from '@/store';
import { TicketmasterEvent } from '@/types';

export default function Dashboard() {
  const [events, setEvents] = useState<TicketmasterEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const { city, savedEvents, getRemainingBudget } = useAppStore();

  useEffect(() => {
    // Simulate API call - in production, use the actual API
    setTimeout(() => {
      setEvents(mockEvents);
      setLoading(false);
    }, 1000);
  }, [city]);

  const featuredEvent = events[0];
  const upcomingEvents = events.slice(1, 4);
  const cheapestEvents = [...events]
    .filter(e => e.priceRanges?.[0]?.min)
    .sort((a, b) => (a.priceRanges?.[0]?.min || 0) - (b.priceRanges?.[0]?.min || 0))
    .slice(0, 3);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Section */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">
            Welcome back! <span className="wave">👋</span>
          </h1>
          <p className="text-[var(--muted)]">
            Discover events happening in {city} and around the world.
          </p>
        </div>
        <Link href="/discover" className="btn-primary flex items-center gap-2">
          <Sparkles className="w-4 h-4" />
          Explore All Events
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Events Near You"
          value={events.length}
          subtitle="In the next 30 days"
          icon={Calendar}
          variant="gradient"
        />
        <StatsCard
          title="Saved Events"
          value={savedEvents.length}
          subtitle="Ready to explore"
          icon={Sparkles}
        />
        <StatsCard
          title="Budget Remaining"
          value={`$${getRemainingBudget()}`}
          subtitle="This month"
          icon={TrendingDown}
        />
        <StatsCard
          title="Last Minute Deals"
          value="12"
          subtitle="Next 48 hours"
          icon={Clock}
          trend={{ value: 23, label: "vs last week", positive: true }}
        />
      </div>

      {/* Featured Event */}
      {loading ? (
        <div className="h-80 skeleton rounded-2xl" />
      ) : featuredEvent && (
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">Featured Event</h2>
            <span className="badge badge-accent">Hot 🔥</span>
          </div>
          <EventCard event={featuredEvent} variant="featured" />
        </section>
      )}

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Upcoming Events */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">Upcoming Events</h2>
            <Link href="/discover" className="text-[var(--primary)] text-sm flex items-center gap-1 hover:underline">
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-24 skeleton rounded-xl" />
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {upcomingEvents.map((event) => (
                <EventCard key={event.id} event={event} variant="compact" />
              ))}
            </div>
          )}
        </section>

        {/* Cheapest Tickets */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">Cheapest Tickets</h2>
            <Link href="/cheap-tickets" className="text-[var(--primary)] text-sm flex items-center gap-1 hover:underline">
              Find deals <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-24 skeleton rounded-xl" />
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {cheapestEvents.map((event) => (
                <EventCard key={event.id} event={event} variant="compact" />
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Quick Actions */}
      <section>
        <h2 className="text-xl font-bold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Link href="/tour-tracker" className="p-6 bg-[var(--card)] border border-[var(--border)] rounded-2xl card-hover text-center">
            <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-[var(--primary)]/10 flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-[var(--primary)]" />
            </div>
            <h3 className="font-semibold mb-1">Track a Tour</h3>
            <p className="text-xs text-[var(--muted)]">Follow your favorite artists</p>
          </Link>

          <Link href="/cheap-tickets" className="p-6 bg-[var(--card)] border border-[var(--border)] rounded-2xl card-hover text-center">
            <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-[var(--success)]/10 flex items-center justify-center">
              <TrendingDown className="w-6 h-6 text-[var(--success)]" />
            </div>
            <h3 className="font-semibold mb-1">Find Cheap Tickets</h3>
            <p className="text-xs text-[var(--muted)]">Best prices guaranteed</p>
          </Link>

          <Link href="/venues" className="p-6 bg-[var(--card)] border border-[var(--border)] rounded-2xl card-hover text-center">
            <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-[var(--secondary)]/10 flex items-center justify-center">
              <MapPin className="w-6 h-6 text-[var(--secondary)]" />
            </div>
            <h3 className="font-semibold mb-1">Explore Venues</h3>
            <p className="text-xs text-[var(--muted)]">Discover local spots</p>
          </Link>

          <Link href="/deals" className="p-6 bg-[var(--card)] border border-[var(--border)] rounded-2xl card-hover text-center">
            <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-[var(--accent)]/10 flex items-center justify-center">
              <Clock className="w-6 h-6 text-[var(--accent)]" />
            </div>
            <h3 className="font-semibold mb-1">Last Minute Deals</h3>
            <p className="text-xs text-[var(--muted)]">Events in 48 hours</p>
          </Link>
        </div>
      </section>
    </div>
  );
}
