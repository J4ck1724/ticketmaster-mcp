import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, formatDistanceToNow, isToday, isTomorrow, isThisWeek } from 'date-fns';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currency: string = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatPriceRange(min: number, max: number, currency: string = 'USD'): string {
  if (min === max) {
    return formatCurrency(min, currency);
  }
  return `${formatCurrency(min, currency)} - ${formatCurrency(max, currency)}`;
}

export function formatEventDate(dateString: string, timeString?: string): string {
  const date = new Date(dateString);

  if (isToday(date)) {
    return timeString ? `Today at ${formatTime(timeString)}` : 'Today';
  }

  if (isTomorrow(date)) {
    return timeString ? `Tomorrow at ${formatTime(timeString)}` : 'Tomorrow';
  }

  if (isThisWeek(date)) {
    return format(date, 'EEEE') + (timeString ? ` at ${formatTime(timeString)}` : '');
  }

  return format(date, 'MMM d, yyyy') + (timeString ? ` at ${formatTime(timeString)}` : '');
}

export function formatTime(timeString: string): string {
  const [hours, minutes] = timeString.split(':');
  const hour = parseInt(hours, 10);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 || 12;
  return `${hour12}:${minutes} ${ampm}`;
}

export function getRelativeTime(dateString: string): string {
  return formatDistanceToNow(new Date(dateString), { addSuffix: true });
}

export function getEventImage(images: { url: string; width: number; ratio: string }[], preferredRatio: string = '16_9'): string {
  const preferred = images.find(img => img.ratio === preferredRatio && img.width >= 500);
  if (preferred) return preferred.url;

  const largest = images.reduce((prev, current) =>
    (prev.width > current.width) ? prev : current
  );
  return largest?.url || '/placeholder-event.jpg';
}

export function getMinPrice(priceRanges?: { min: number; currency: string }[]): { min: number; currency: string } | null {
  if (!priceRanges || priceRanges.length === 0) return null;

  const minRange = priceRanges.reduce((prev, current) =>
    prev.min < current.min ? prev : current
  );

  return { min: minRange.min, currency: minRange.currency };
}

export function sortByPrice(events: { priceRanges?: { min: number }[] }[], ascending: boolean = true): typeof events {
  return [...events].sort((a, b) => {
    const aMin = a.priceRanges?.[0]?.min ?? Infinity;
    const bMin = b.priceRanges?.[0]?.min ?? Infinity;
    return ascending ? aMin - bMin : bMin - aMin;
  });
}

export function filterByPriceRange(
  events: { priceRanges?: { min: number; max: number }[] }[],
  minPrice: number,
  maxPrice: number
): typeof events {
  return events.filter(event => {
    if (!event.priceRanges || event.priceRanges.length === 0) return false;
    const eventMin = event.priceRanges[0].min;
    return eventMin >= minPrice && eventMin <= maxPrice;
  });
}

export function getDateRange(type: 'today' | 'tomorrow' | 'weekend' | 'week' | 'month'): { start: string; end: string } {
  const today = new Date();
  let start = new Date(today);
  let end = new Date(today);

  switch (type) {
    case 'today':
      break;
    case 'tomorrow':
      start.setDate(start.getDate() + 1);
      end.setDate(end.getDate() + 1);
      break;
    case 'weekend':
      const dayOfWeek = today.getDay();
      const daysUntilSaturday = (6 - dayOfWeek + 7) % 7;
      start.setDate(start.getDate() + daysUntilSaturday);
      end.setDate(start.getDate() + 1);
      break;
    case 'week':
      end.setDate(end.getDate() + 7);
      break;
    case 'month':
      end.setMonth(end.getMonth() + 1);
      break;
  }

  return {
    start: format(start, 'yyyy-MM-dd'),
    end: format(end, 'yyyy-MM-dd'),
  };
}

export function groupEventsByDate(events: { dates: { start: { localDate: string } } }[]): Record<string, typeof events> {
  return events.reduce((groups, event) => {
    const date = event.dates.start.localDate;
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(event);
    return groups;
  }, {} as Record<string, typeof events>);
}

export function getCategoryColor(category: string): string {
  const colors: Record<string, string> = {
    'Music': 'badge-primary',
    'Sports': 'badge-success',
    'Arts & Theatre': 'badge-accent',
    'Film': 'badge-warning',
    'Miscellaneous': 'badge-secondary',
  };
  return colors[category] || 'badge-secondary';
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.slice(0, length) + '...';
}
