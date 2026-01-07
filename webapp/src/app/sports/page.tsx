'use client';

import { useState, useEffect } from 'react';
import { Trophy, Star, Calendar, TrendingDown, Filter } from 'lucide-react';
import Image from 'next/image';
import { EventCard, StatsCard, EmptyState, EventGridSkeleton } from '@/components';
import { mockEvents } from '@/lib/api';
import { TicketmasterEvent } from '@/types';

interface Team {
  id: string;
  name: string;
  sport: string;
  logo: string;
  followed: boolean;
}

const mockTeams: Team[] = [
  { id: '1', name: 'LA Lakers', sport: 'Basketball', logo: '🏀', followed: false },
  { id: '2', name: 'NY Yankees', sport: 'Baseball', logo: '⚾', followed: false },
  { id: '3', name: 'Dallas Cowboys', sport: 'Football', logo: '🏈', followed: false },
  { id: '4', name: 'Boston Celtics', sport: 'Basketball', logo: '🏀', followed: false },
  { id: '5', name: 'Chicago Bulls', sport: 'Basketball', logo: '🏀', followed: false },
  { id: '6', name: 'Green Bay Packers', sport: 'Football', logo: '🏈', followed: false },
];

const sports = ['All Sports', 'Basketball', 'Football', 'Baseball', 'Hockey', 'Soccer'];

export default function SportsPage() {
  const [events, setEvents] = useState<TicketmasterEvent[]>([]);
  const [teams, setTeams] = useState<Team[]>(mockTeams);
  const [loading, setLoading] = useState(true);
  const [selectedSport, setSelectedSport] = useState('All Sports');
  const [showFavorites, setShowFavorites] = useState(false);

  useEffect(() => {
    setTimeout(() => {
      const sportsEvents = mockEvents.filter(
        (e) => e.classifications?.[0]?.segment?.name === 'Sports'
      );
      setEvents(sportsEvents);
      setLoading(false);
    }, 1000);
  }, []);

  const toggleFollow = (teamId: string) => {
    setTeams(prev =>
      prev.map(team =>
        team.id === teamId ? { ...team, followed: !team.followed } : team
      )
    );
  };

  const filteredTeams = teams.filter(team => {
    if (selectedSport !== 'All Sports' && team.sport !== selectedSport) return false;
    if (showFavorites && !team.followed) return false;
    return true;
  });

  const followedCount = teams.filter(t => t.followed).length;
  const upcomingGames = events.length;
  const cheapestGame = events.reduce((min, e) => {
    const price = e.priceRanges?.[0]?.min || Infinity;
    return price < min ? price : min;
  }, Infinity);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
          <Trophy className="w-8 h-8 text-[var(--warning)]" />
          Sports Schedule
        </h1>
        <p className="text-[var(--muted)]">
          Follow your favorite teams and never miss a game.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatsCard
          title="Followed Teams"
          value={followedCount}
          subtitle="Your favorites"
          icon={Star}
          variant="gradient"
        />
        <StatsCard
          title="Upcoming Games"
          value={upcomingGames}
          subtitle="This month"
          icon={Calendar}
        />
        <StatsCard
          title="Cheapest Ticket"
          value={cheapestGame === Infinity ? 'N/A' : `$${cheapestGame}`}
          subtitle="Available now"
          icon={TrendingDown}
        />
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4 items-center">
        <div className="flex gap-2">
          {sports.map((sport) => (
            <button
              key={sport}
              onClick={() => setSelectedSport(sport)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                selectedSport === sport
                  ? 'bg-[var(--warning)] text-black'
                  : 'bg-[var(--card)] border border-[var(--border)] hover:border-[var(--warning)]'
              }`}
            >
              {sport}
            </button>
          ))}
        </div>
        <button
          onClick={() => setShowFavorites(!showFavorites)}
          className={`btn-secondary flex items-center gap-2 ${
            showFavorites ? 'border-[var(--primary)] text-[var(--primary)]' : ''
          }`}
        >
          <Star className={`w-4 h-4 ${showFavorites ? 'fill-current' : ''}`} />
          Favorites Only
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Teams List */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold">Teams</h2>
          {filteredTeams.length === 0 ? (
            <p className="text-sm text-[var(--muted)] p-4 text-center">
              No teams match your filters
            </p>
          ) : (
            filteredTeams.map((team) => (
              <div
                key={team.id}
                className="flex items-center justify-between p-4 bg-[var(--card)] border border-[var(--border)] rounded-xl"
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{team.logo}</span>
                  <div>
                    <h3 className="font-semibold">{team.name}</h3>
                    <p className="text-xs text-[var(--muted)]">{team.sport}</p>
                  </div>
                </div>
                <button
                  onClick={() => toggleFollow(team.id)}
                  className={`p-2 rounded-full transition-all ${
                    team.followed
                      ? 'bg-[var(--warning)] text-black'
                      : 'bg-[var(--card-hover)] hover:bg-[var(--warning)]/20'
                  }`}
                >
                  <Star className={`w-4 h-4 ${team.followed ? 'fill-current' : ''}`} />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Upcoming Games */}
        <div className="lg:col-span-2">
          <h2 className="text-lg font-bold mb-4">Upcoming Games</h2>
          {loading ? (
            <EventGridSkeleton count={4} />
          ) : events.length === 0 ? (
            <EmptyState
              icon={Trophy}
              title="No upcoming games"
              description="Check back later for more sports events."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {events.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
