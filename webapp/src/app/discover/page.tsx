'use client';

import { useState, useEffect } from 'react';
import { EventCard, SearchFilters, EventGridSkeleton, EmptyState, FilterState } from '@/components';
import { mockEvents } from '@/lib/api';
import { TicketmasterEvent } from '@/types';
import { Search } from 'lucide-react';

export default function DiscoverPage() {
  const [events, setEvents] = useState<TicketmasterEvent[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<TicketmasterEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setTimeout(() => {
      setEvents(mockEvents);
      setFilteredEvents(mockEvents);
      setLoading(false);
    }, 1000);
  }, []);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    filterEvents(query, null);
  };

  const handleFilterChange = (filters: FilterState) => {
    filterEvents(searchQuery, filters);
  };

  const filterEvents = (query: string, filters: FilterState | null) => {
    let filtered = [...events];

    // Search filter
    if (query) {
      const lowerQuery = query.toLowerCase();
      filtered = filtered.filter(
        (e) =>
          e.name.toLowerCase().includes(lowerQuery) ||
          e._embedded?.venues?.[0]?.name?.toLowerCase().includes(lowerQuery) ||
          e._embedded?.attractions?.[0]?.name?.toLowerCase().includes(lowerQuery)
      );
    }

    // Category filter
    if (filters?.category && filters.category !== 'All') {
      filtered = filtered.filter(
        (e) => e.classifications?.[0]?.segment?.name === filters.category
      );
    }

    // Price filter
    if (filters?.priceRange) {
      filtered = filtered.filter((e) => {
        const minPrice = e.priceRanges?.[0]?.min || 0;
        return minPrice <= filters.priceRange[1];
      });
    }

    // Sort
    if (filters?.sortBy) {
      switch (filters.sortBy) {
        case 'price-low':
          filtered.sort((a, b) => (a.priceRanges?.[0]?.min || 0) - (b.priceRanges?.[0]?.min || 0));
          break;
        case 'price-high':
          filtered.sort((a, b) => (b.priceRanges?.[0]?.min || 0) - (a.priceRanges?.[0]?.min || 0));
          break;
        case 'date':
        default:
          filtered.sort((a, b) =>
            new Date(a.dates.start.localDate).getTime() - new Date(b.dates.start.localDate).getTime()
          );
      }
    }

    setFilteredEvents(filtered);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold mb-2">Discover Events</h1>
        <p className="text-[var(--muted)]">
          Find concerts, sports, theater, and more happening near you.
        </p>
      </div>

      <SearchFilters
        onSearch={handleSearch}
        onFilterChange={handleFilterChange}
      />

      {loading ? (
        <EventGridSkeleton count={6} />
      ) : filteredEvents.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No events found"
          description="Try adjusting your search or filters to find what you're looking for."
          action={{
            label: 'Clear filters',
            onClick: () => {
              setSearchQuery('');
              setFilteredEvents(events);
            },
          }}
        />
      ) : (
        <>
          <p className="text-sm text-[var(--muted)]">
            Showing {filteredEvents.length} events
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
