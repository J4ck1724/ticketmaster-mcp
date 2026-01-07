export interface TicketmasterEvent {
  id: string;
  name: string;
  url: string;
  locale: string;
  images: EventImage[];
  dates: {
    start: {
      localDate: string;
      localTime?: string;
      dateTime?: string;
    };
    timezone?: string;
    status?: {
      code: string;
    };
  };
  priceRanges?: PriceRange[];
  _embedded?: {
    venues?: TicketmasterVenue[];
    attractions?: TicketmasterAttraction[];
  };
  classifications?: Classification[];
}

export interface EventImage {
  ratio: string;
  url: string;
  width: number;
  height: number;
}

export interface PriceRange {
  type: string;
  currency: string;
  min: number;
  max: number;
}

export interface TicketmasterVenue {
  id: string;
  name: string;
  url?: string;
  locale?: string;
  city?: {
    name: string;
  };
  state?: {
    name: string;
    stateCode: string;
  };
  country?: {
    name: string;
    countryCode: string;
  };
  address?: {
    line1: string;
  };
  location?: {
    longitude: string;
    latitude: string;
  };
  timezone?: string;
}

export interface TicketmasterAttraction {
  id: string;
  name: string;
  url?: string;
  locale?: string;
  images?: EventImage[];
  classifications?: Classification[];
}

export interface Classification {
  primary?: boolean;
  segment?: {
    id: string;
    name: string;
  };
  genre?: {
    id: string;
    name: string;
  };
  subGenre?: {
    id: string;
    name: string;
  };
}

export interface SearchParams {
  type: 'event' | 'venue' | 'attraction';
  keyword?: string;
  startDate?: string;
  endDate?: string;
  city?: string;
  stateCode?: string;
  countryCode?: string;
  venueId?: string;
  attractionId?: string;
  classificationName?: string;
}

export interface BudgetItem {
  id: string;
  eventId: string;
  eventName: string;
  price: number;
  date: string;
  venue?: string;
  image?: string;
}

export interface SavedEvent {
  id: string;
  event: TicketmasterEvent;
  savedAt: string;
  notes?: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  time?: string;
  venue?: string;
  url?: string;
  price?: PriceRange;
}
