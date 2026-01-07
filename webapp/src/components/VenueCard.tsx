'use client';

import { MapPin, ExternalLink, Calendar } from 'lucide-react';
import { TicketmasterVenue } from '@/types';

interface VenueCardProps {
  venue: TicketmasterVenue;
  eventCount?: number;
  onClick?: () => void;
}

export function VenueCard({ venue, eventCount, onClick }: VenueCardProps) {
  const location = [
    venue.city?.name,
    venue.state?.stateCode,
    venue.country?.countryCode,
  ].filter(Boolean).join(', ');

  return (
    <div
      onClick={onClick}
      className="p-5 bg-[var(--card)] border border-[var(--border)] rounded-2xl card-hover cursor-pointer"
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h3 className="font-bold text-lg mb-1">{venue.name}</h3>
          <p className="text-sm text-[var(--muted)] flex items-center gap-2">
            <MapPin className="w-4 h-4" />
            {location}
          </p>
          {venue.address?.line1 && (
            <p className="text-xs text-[var(--muted)] mt-1 ml-6">
              {venue.address.line1}
            </p>
          )}
        </div>

        <div className="flex flex-col items-end gap-2">
          {eventCount !== undefined && (
            <div className="flex items-center gap-1 text-sm text-[var(--primary)]">
              <Calendar className="w-4 h-4" />
              <span>{eventCount} events</span>
            </div>
          )}
          {venue.url && (
            <a
              href={venue.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="p-2 rounded-lg bg-[var(--card-hover)] hover:bg-[var(--primary)]/20 transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
