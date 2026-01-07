'use client';

import { useState, useEffect } from 'react';
import { Music, Search, MapPin, Calendar, TrendingDown, Star, Plus } from 'lucide-react';
import Image from 'next/image';
import { EventCard, StatsCard, EmptyState } from '@/components';
import { mockEvents } from '@/lib/api';
import { TicketmasterEvent } from '@/types';
import { formatCurrency } from '@/lib/utils';

interface Artist {
  id: string;
  name: string;
  image: string;
  genre: string;
  tourDates: number;
  cheapestCity: string;
  cheapestPrice: number;
}

const mockArtists: Artist[] = [
  {
    id: '1',
    name: 'Taylor Swift',
    image: 'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?w=400',
    genre: 'Pop',
    tourDates: 45,
    cheapestCity: 'Nashville',
    cheapestPrice: 89,
  },
  {
    id: '2',
    name: 'Ed Sheeran',
    image: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400',
    genre: 'Pop',
    tourDates: 32,
    cheapestCity: 'Chicago',
    cheapestPrice: 65,
  },
  {
    id: '3',
    name: 'The Weeknd',
    image: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=400',
    genre: 'R&B',
    tourDates: 28,
    cheapestCity: 'Detroit',
    cheapestPrice: 75,
  },
];

export default function TourTrackerPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedArtist, setSelectedArtist] = useState<Artist | null>(null);
  const [artistEvents, setArtistEvents] = useState<TicketmasterEvent[]>([]);
  const [followedArtists, setFollowedArtists] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const filteredArtists = mockArtists.filter((artist) =>
    artist.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSelectArtist = (artist: Artist) => {
    setSelectedArtist(artist);
    setLoading(true);

    // Simulate loading tour dates
    setTimeout(() => {
      const events = mockEvents.filter(e =>
        e.classifications?.[0]?.segment?.name === 'Music'
      );
      setArtistEvents(events);
      setLoading(false);
    }, 800);
  };

  const toggleFollow = (artistId: string) => {
    setFollowedArtists(prev =>
      prev.includes(artistId)
        ? prev.filter(id => id !== artistId)
        : [...prev, artistId]
    );
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
          <Music className="w-8 h-8 text-[var(--primary)]" />
          Tour Tracker
        </h1>
        <p className="text-[var(--muted)]">
          Follow your favorite artists and find the cheapest city to see them live.
        </p>
      </div>

      {/* Search */}
      <div className="relative max-w-xl">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--muted)]" />
        <input
          type="text"
          placeholder="Search for an artist or band..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="input pl-12"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Artist List */}
        <div className="lg:col-span-1 space-y-4">
          <h2 className="text-lg font-bold">Popular Artists</h2>
          {filteredArtists.map((artist) => (
            <div
              key={artist.id}
              onClick={() => handleSelectArtist(artist)}
              className={`p-4 bg-[var(--card)] border rounded-xl cursor-pointer transition-all ${
                selectedArtist?.id === artist.id
                  ? 'border-[var(--primary)] bg-[var(--primary)]/10'
                  : 'border-[var(--border)] hover:border-[var(--primary)]/50'
              }`}
            >
              <div className="flex items-center gap-4">
                <div className="relative w-16 h-16 rounded-xl overflow-hidden">
                  <Image
                    src={artist.image}
                    alt={artist.name}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold">{artist.name}</h3>
                  <p className="text-sm text-[var(--muted)]">{artist.genre}</p>
                  <p className="text-xs text-[var(--primary)] mt-1">
                    {artist.tourDates} upcoming shows
                  </p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleFollow(artist.id);
                  }}
                  className={`p-2 rounded-full transition-all ${
                    followedArtists.includes(artist.id)
                      ? 'bg-[var(--primary)] text-white'
                      : 'bg-[var(--card-hover)] hover:bg-[var(--primary)]/20'
                  }`}
                >
                  {followedArtists.includes(artist.id) ? (
                    <Star className="w-4 h-4 fill-current" />
                  ) : (
                    <Plus className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Artist Details */}
        <div className="lg:col-span-2">
          {selectedArtist ? (
            <div className="space-y-6">
              {/* Artist Header */}
              <div className="relative h-48 rounded-2xl overflow-hidden">
                <Image
                  src={selectedArtist.image}
                  alt={selectedArtist.name}
                  fill
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                <div className="absolute bottom-4 left-4">
                  <h2 className="text-2xl font-bold">{selectedArtist.name}</h2>
                  <p className="text-white/80">{selectedArtist.genre}</p>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <StatsCard
                  title="Tour Dates"
                  value={selectedArtist.tourDates}
                  subtitle="Worldwide"
                  icon={Calendar}
                />
                <StatsCard
                  title="Cheapest City"
                  value={selectedArtist.cheapestCity}
                  subtitle={`From ${formatCurrency(selectedArtist.cheapestPrice)}`}
                  icon={MapPin}
                  variant="gradient"
                />
                <StatsCard
                  title="Price Range"
                  value={`${formatCurrency(selectedArtist.cheapestPrice)} - ${formatCurrency(selectedArtist.cheapestPrice * 5)}`}
                  subtitle="Across all shows"
                  icon={TrendingDown}
                />
              </div>

              {/* Tour Dates */}
              <div>
                <h3 className="text-lg font-bold mb-4">Upcoming Shows</h3>
                {loading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="h-24 skeleton rounded-xl" />
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {artistEvents.map((event) => (
                      <EventCard key={event.id} event={event} variant="compact" />
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <EmptyState
              icon={Music}
              title="Select an artist"
              description="Choose an artist from the list to see their upcoming tour dates and find the cheapest tickets."
            />
          )}
        </div>
      </div>
    </div>
  );
}
