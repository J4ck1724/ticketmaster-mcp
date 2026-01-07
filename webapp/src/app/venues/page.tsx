'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { MapPin, Search, Calendar, ExternalLink } from 'lucide-react';
import { VenueCard, StatsCard, EmptyState, EventCard } from '@/components';
import { mockVenues, mockEvents } from '@/lib/api';
import { TicketmasterVenue, TicketmasterEvent } from '@/types';

// Dynamically import the map component to avoid SSR issues
const VenueMap = dynamic(() => import('@/components/VenueMap'), {
  ssr: false,
  loading: () => <div className="h-96 skeleton rounded-2xl" />,
});

export default function VenuesPage() {
  const [venues, setVenues] = useState<TicketmasterVenue[]>([]);
  const [selectedVenue, setSelectedVenue] = useState<TicketmasterVenue | null>(null);
  const [venueEvents, setVenueEvents] = useState<TicketmasterEvent[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setTimeout(() => {
      setVenues(mockVenues);
      setLoading(false);
    }, 1000);
  }, []);

  const handleVenueSelect = (venue: TicketmasterVenue) => {
    setSelectedVenue(venue);
    // Simulate loading events for this venue
    const events = mockEvents.slice(0, 3);
    setVenueEvents(events);
  };

  const filteredVenues = venues.filter((venue) =>
    venue.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    venue.city?.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
          <MapPin className="w-8 h-8 text-[var(--secondary)]" />
          Venue Explorer
        </h1>
        <p className="text-[var(--muted)]">
          Discover venues and see what events are happening at each location.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatsCard
          title="Total Venues"
          value={venues.length}
          subtitle="In your area"
          icon={MapPin}
          variant="gradient"
        />
        <StatsCard
          title="With Events"
          value={venues.length}
          subtitle="This month"
          icon={Calendar}
        />
        <StatsCard
          title="Cities Covered"
          value={new Set(venues.map(v => v.city?.name)).size}
          subtitle="Across the country"
          icon={MapPin}
        />
      </div>

      {/* Search */}
      <div className="relative max-w-xl">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--muted)]" />
        <input
          type="text"
          placeholder="Search venues or cities..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="input pl-12"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Map */}
        <div className="lg:col-span-1">
          <h2 className="text-lg font-bold mb-4">Map View</h2>
          <VenueMap
            venues={filteredVenues}
            selectedVenue={selectedVenue}
            onVenueSelect={handleVenueSelect}
          />
        </div>

        {/* Venue List & Details */}
        <div className="lg:col-span-1 space-y-6">
          {selectedVenue ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">{selectedVenue.name}</h2>
                <button
                  onClick={() => setSelectedVenue(null)}
                  className="text-sm text-[var(--muted)] hover:text-white"
                >
                  ← Back to list
                </button>
              </div>

              <div className="p-4 bg-[var(--card)] border border-[var(--border)] rounded-xl">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-[var(--secondary)]/10 flex items-center justify-center">
                    <MapPin className="w-6 h-6 text-[var(--secondary)]" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-lg">{selectedVenue.name}</h3>
                    <p className="text-sm text-[var(--muted)]">
                      {selectedVenue.address?.line1}
                    </p>
                    <p className="text-sm text-[var(--muted)]">
                      {selectedVenue.city?.name}, {selectedVenue.state?.stateCode}
                    </p>
                    {selectedVenue.url && (
                      <a
                        href={selectedVenue.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-sm text-[var(--primary)] mt-2 hover:underline"
                      >
                        Visit website <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              </div>

              <h3 className="font-bold">Upcoming Events at this Venue</h3>
              {venueEvents.length === 0 ? (
                <p className="text-sm text-[var(--muted)]">No upcoming events</p>
              ) : (
                <div className="space-y-3">
                  {venueEvents.map((event) => (
                    <EventCard key={event.id} event={event} variant="compact" />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <h2 className="text-lg font-bold">All Venues</h2>
              {loading ? (
                <div className="space-y-4">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-24 skeleton rounded-xl" />
                  ))}
                </div>
              ) : filteredVenues.length === 0 ? (
                <EmptyState
                  icon={MapPin}
                  title="No venues found"
                  description="Try a different search term."
                />
              ) : (
                <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
                  {filteredVenues.map((venue) => (
                    <VenueCard
                      key={venue.id}
                      venue={venue}
                      eventCount={Math.floor(Math.random() * 10) + 1}
                      onClick={() => handleVenueSelect(venue)}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
