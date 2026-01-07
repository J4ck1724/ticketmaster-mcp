'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Heart, Calendar, MapPin, ExternalLink, Plus, Check } from 'lucide-react';
import { TicketmasterEvent } from '@/types';
import { formatEventDate, formatPriceRange, getEventImage, getCategoryColor, cn } from '@/lib/utils';
import { useAppStore } from '@/store';

interface EventCardProps {
  event: TicketmasterEvent;
  variant?: 'default' | 'compact' | 'featured';
  showPrice?: boolean;
  showActions?: boolean;
}

export function EventCard({ event, variant = 'default', showPrice = true, showActions = true }: EventCardProps) {
  const { saveEvent, removeEvent, isEventSaved, addToBudget, addToCalendar } = useAppStore();
  const [imageError, setImageError] = useState(false);

  const isSaved = isEventSaved(event.id);
  const venue = event._embedded?.venues?.[0];
  const category = event.classifications?.[0]?.segment?.name || 'Event';
  const imageUrl = getEventImage(event.images);
  const minPrice = event.priceRanges?.[0]?.min;
  const maxPrice = event.priceRanges?.[0]?.max;
  const currency = event.priceRanges?.[0]?.currency || 'USD';

  const handleSave = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isSaved) {
      removeEvent(event.id);
    } else {
      saveEvent(event);
    }
  };

  const handleAddToBudget = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (minPrice) {
      addToBudget({
        eventId: event.id,
        eventName: event.name,
        price: minPrice,
        date: event.dates.start.localDate,
        venue: venue?.name,
        image: imageUrl,
      });
    }
  };

  const handleAddToCalendar = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCalendar({
      id: event.id,
      title: event.name,
      date: event.dates.start.localDate,
      time: event.dates.start.localTime,
      venue: venue?.name,
      url: event.url,
      price: event.priceRanges?.[0],
    });
  };

  if (variant === 'compact') {
    return (
      <div className="flex items-center gap-4 p-4 bg-[var(--card)] border border-[var(--border)] rounded-xl card-hover">
        <div className="relative w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
          {!imageError ? (
            <Image
              src={imageUrl}
              alt={event.name}
              fill
              className="object-cover"
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="w-full h-full bg-[var(--card-hover)] flex items-center justify-center">
              <Calendar className="w-6 h-6 text-[var(--muted)]" />
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-sm truncate">{event.name}</h3>
          <p className="text-xs text-[var(--muted)] mt-1">
            {formatEventDate(event.dates.start.localDate, event.dates.start.localTime)}
          </p>
        </div>

        {showPrice && minPrice && (
          <div className="text-right">
            <span className="text-[var(--success)] font-bold">${minPrice}</span>
          </div>
        )}
      </div>
    );
  }

  if (variant === 'featured') {
    return (
      <Link href={event.url} target="_blank" className="block">
        <div className="relative h-80 rounded-2xl overflow-hidden group card-hover">
          {!imageError ? (
            <Image
              src={imageUrl}
              alt={event.name}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-110"
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="w-full h-full bg-[var(--card-hover)]" />
          )}

          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />

          {/* Content */}
          <div className="absolute inset-0 p-6 flex flex-col justify-end">
            <span className={`badge ${getCategoryColor(category)} w-fit mb-3`}>
              {category}
            </span>
            <h2 className="text-2xl font-bold mb-2">{event.name}</h2>
            <div className="flex items-center gap-4 text-sm text-white/80">
              <span className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                {formatEventDate(event.dates.start.localDate)}
              </span>
              {venue && (
                <span className="flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  {venue.name}
                </span>
              )}
            </div>
            {showPrice && minPrice && (
              <p className="mt-3 text-lg font-bold text-[var(--success)]">
                From {formatPriceRange(minPrice, maxPrice!, currency)}
              </p>
            )}
          </div>

          {/* Actions */}
          {showActions && (
            <div className="absolute top-4 right-4 flex gap-2">
              <button
                onClick={handleSave}
                className={cn(
                  'p-2 rounded-full backdrop-blur-sm transition-all',
                  isSaved ? 'bg-[var(--accent)]' : 'bg-black/40 hover:bg-black/60'
                )}
              >
                <Heart className={cn('w-5 h-5', isSaved && 'fill-current')} />
              </button>
            </div>
          )}
        </div>
      </Link>
    );
  }

  // Default variant
  return (
    <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl overflow-hidden card-hover">
      {/* Image */}
      <div className="relative h-48 overflow-hidden">
        {!imageError ? (
          <Image
            src={imageUrl}
            alt={event.name}
            fill
            className="object-cover"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="w-full h-full bg-[var(--card-hover)] flex items-center justify-center">
            <Calendar className="w-12 h-12 text-[var(--muted)]" />
          </div>
        )}

        {/* Category Badge */}
        <div className="absolute top-3 left-3">
          <span className={`badge ${getCategoryColor(category)}`}>
            {category}
          </span>
        </div>

        {/* Save Button */}
        {showActions && (
          <button
            onClick={handleSave}
            className={cn(
              'absolute top-3 right-3 p-2 rounded-full backdrop-blur-sm transition-all',
              isSaved ? 'bg-[var(--accent)]' : 'bg-black/40 hover:bg-black/60'
            )}
          >
            <Heart className={cn('w-5 h-5', isSaved && 'fill-current')} />
          </button>
        )}
      </div>

      {/* Content */}
      <div className="p-5">
        <h3 className="font-bold text-lg mb-2 line-clamp-2">{event.name}</h3>

        <div className="space-y-2 text-sm text-[var(--muted)]">
          <p className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[var(--primary)]" />
            {formatEventDate(event.dates.start.localDate, event.dates.start.localTime)}
          </p>
          {venue && (
            <p className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[var(--secondary)]" />
              {venue.name}, {venue.city?.name}
            </p>
          )}
        </div>

        {/* Price & Actions */}
        <div className="mt-4 pt-4 border-t border-[var(--border)] flex items-center justify-between">
          {showPrice && minPrice ? (
            <div>
              <p className="text-xs text-[var(--muted)]">From</p>
              <p className="text-xl font-bold text-[var(--success)]">
                {formatPriceRange(minPrice, maxPrice!, currency)}
              </p>
            </div>
          ) : (
            <div>
              <p className="text-sm text-[var(--muted)]">Price TBA</p>
            </div>
          )}

          <div className="flex gap-2">
            {showActions && (
              <>
                <button
                  onClick={handleAddToBudget}
                  className="p-2 rounded-lg bg-[var(--card-hover)] hover:bg-[var(--primary)]/20 transition-colors"
                  title="Add to budget"
                >
                  <Plus className="w-4 h-4" />
                </button>
                <button
                  onClick={handleAddToCalendar}
                  className="p-2 rounded-lg bg-[var(--card-hover)] hover:bg-[var(--primary)]/20 transition-colors"
                  title="Add to calendar"
                >
                  <Calendar className="w-4 h-4" />
                </button>
              </>
            )}
            <Link
              href={event.url}
              target="_blank"
              className="btn-primary flex items-center gap-2 py-2 px-4 text-sm"
            >
              <ExternalLink className="w-4 h-4" />
              Buy
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
