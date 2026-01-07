import { TicketmasterEvent, TicketmasterVenue, TicketmasterAttraction, SearchParams } from '@/types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

interface MCPRequest {
  jsonrpc: '2.0';
  id: number;
  method: string;
  params?: Record<string, unknown>;
}

interface MCPResponse<T> {
  jsonrpc: '2.0';
  id: number;
  result?: {
    content: Array<{
      type: string;
      text: string;
    }>;
  };
  error?: {
    code: number;
    message: string;
  };
}

class TicketmasterAPI {
  private sessionId: string | null = null;
  private requestId = 0;

  private async initializeSession(): Promise<string> {
    const response = await fetch(`${API_BASE}/mcp`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json, text/event-stream',
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: ++this.requestId,
        method: 'initialize',
        params: {
          protocolVersion: '2024-11-05',
          capabilities: {},
          clientInfo: {
            name: 'TicketPulse',
            version: '1.0.0',
          },
        },
      }),
    });

    const sessionId = response.headers.get('mcp-session-id');
    if (!sessionId) {
      throw new Error('Failed to get session ID');
    }

    this.sessionId = sessionId;
    return sessionId;
  }

  private async callTool<T>(name: string, args: Record<string, unknown>): Promise<T> {
    if (!this.sessionId) {
      await this.initializeSession();
    }

    const response = await fetch(`${API_BASE}/mcp`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Mcp-Session-Id': this.sessionId!,
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: ++this.requestId,
        method: 'tools/call',
        params: {
          name,
          arguments: args,
        },
      }),
    });

    const data: MCPResponse<T> = await response.json();

    if (data.error) {
      throw new Error(data.error.message);
    }

    if (data.result?.content?.[0]?.text) {
      return JSON.parse(data.result.content[0].text);
    }

    throw new Error('Invalid response format');
  }

  async searchEvents(params: Partial<SearchParams>): Promise<TicketmasterEvent[]> {
    const result = await this.callTool<{ events: TicketmasterEvent[] }>('search_ticketmaster', {
      type: 'event',
      format: 'json',
      ...params,
    });
    return result.events || [];
  }

  async searchVenues(params: Partial<SearchParams>): Promise<TicketmasterVenue[]> {
    const result = await this.callTool<{ venues: TicketmasterVenue[] }>('search_ticketmaster', {
      type: 'venue',
      format: 'json',
      ...params,
    });
    return result.venues || [];
  }

  async searchAttractions(params: Partial<SearchParams>): Promise<TicketmasterAttraction[]> {
    const result = await this.callTool<{ attractions: TicketmasterAttraction[] }>('search_ticketmaster', {
      type: 'attraction',
      format: 'json',
      ...params,
    });
    return result.attractions || [];
  }

  async getEventsForAttraction(attractionId: string): Promise<TicketmasterEvent[]> {
    return this.searchEvents({ attractionId });
  }

  async getEventsAtVenue(venueId: string): Promise<TicketmasterEvent[]> {
    return this.searchEvents({ venueId });
  }

  async getCheapestEvents(params: Partial<SearchParams>): Promise<TicketmasterEvent[]> {
    const events = await this.searchEvents(params);
    return events
      .filter(e => e.priceRanges && e.priceRanges.length > 0)
      .sort((a, b) => {
        const aMin = a.priceRanges?.[0]?.min ?? Infinity;
        const bMin = b.priceRanges?.[0]?.min ?? Infinity;
        return aMin - bMin;
      });
  }

  async getLastMinuteDeals(): Promise<TicketmasterEvent[]> {
    const today = new Date();
    const twoDaysFromNow = new Date(today);
    twoDaysFromNow.setDate(twoDaysFromNow.getDate() + 2);

    return this.searchEvents({
      startDate: today.toISOString().split('T')[0],
      endDate: twoDaysFromNow.toISOString().split('T')[0],
    });
  }

  async getEventsByCategory(category: string, city?: string): Promise<TicketmasterEvent[]> {
    return this.searchEvents({
      classificationName: category,
      city,
    });
  }
}

export const api = new TicketmasterAPI();

// Mock data for development when API is not available
export const mockEvents: TicketmasterEvent[] = [
  {
    id: '1',
    name: 'Taylor Swift - The Eras Tour',
    url: 'https://ticketmaster.com',
    locale: 'en-us',
    images: [{ ratio: '16_9', url: 'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?w=800', width: 800, height: 450 }],
    dates: { start: { localDate: '2025-03-15', localTime: '19:30' }, timezone: 'America/New_York' },
    priceRanges: [{ type: 'standard', currency: 'USD', min: 89, max: 450 }],
    classifications: [{ primary: true, segment: { id: '1', name: 'Music' }, genre: { id: '1', name: 'Pop' } }],
    _embedded: { venues: [{ id: 'v1', name: 'Madison Square Garden', city: { name: 'New York' }, state: { name: 'New York', stateCode: 'NY' } }] },
  },
  {
    id: '2',
    name: 'Lakers vs Celtics',
    url: 'https://ticketmaster.com',
    locale: 'en-us',
    images: [{ ratio: '16_9', url: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=800', width: 800, height: 450 }],
    dates: { start: { localDate: '2025-02-20', localTime: '20:00' }, timezone: 'America/Los_Angeles' },
    priceRanges: [{ type: 'standard', currency: 'USD', min: 150, max: 800 }],
    classifications: [{ primary: true, segment: { id: '2', name: 'Sports' }, genre: { id: '2', name: 'Basketball' } }],
    _embedded: { venues: [{ id: 'v2', name: 'Crypto.com Arena', city: { name: 'Los Angeles' }, state: { name: 'California', stateCode: 'CA' } }] },
  },
  {
    id: '3',
    name: 'Hamilton - Broadway',
    url: 'https://ticketmaster.com',
    locale: 'en-us',
    images: [{ ratio: '16_9', url: 'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=800', width: 800, height: 450 }],
    dates: { start: { localDate: '2025-02-14', localTime: '19:00' }, timezone: 'America/New_York' },
    priceRanges: [{ type: 'standard', currency: 'USD', min: 199, max: 599 }],
    classifications: [{ primary: true, segment: { id: '3', name: 'Arts & Theatre' }, genre: { id: '3', name: 'Musical' } }],
    _embedded: { venues: [{ id: 'v3', name: 'Richard Rodgers Theatre', city: { name: 'New York' }, state: { name: 'New York', stateCode: 'NY' } }] },
  },
  {
    id: '4',
    name: 'Ed Sheeran World Tour',
    url: 'https://ticketmaster.com',
    locale: 'en-us',
    images: [{ ratio: '16_9', url: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800', width: 800, height: 450 }],
    dates: { start: { localDate: '2025-04-10', localTime: '20:00' }, timezone: 'America/Chicago' },
    priceRanges: [{ type: 'standard', currency: 'USD', min: 65, max: 250 }],
    classifications: [{ primary: true, segment: { id: '1', name: 'Music' }, genre: { id: '1', name: 'Pop' } }],
    _embedded: { venues: [{ id: 'v4', name: 'United Center', city: { name: 'Chicago' }, state: { name: 'Illinois', stateCode: 'IL' } }] },
  },
  {
    id: '5',
    name: 'Dave Chappelle Live',
    url: 'https://ticketmaster.com',
    locale: 'en-us',
    images: [{ ratio: '16_9', url: 'https://images.unsplash.com/photo-1585699324551-f6c309eedeca?w=800', width: 800, height: 450 }],
    dates: { start: { localDate: '2025-02-28', localTime: '21:00' }, timezone: 'America/Los_Angeles' },
    priceRanges: [{ type: 'standard', currency: 'USD', min: 75, max: 200 }],
    classifications: [{ primary: true, segment: { id: '4', name: 'Arts & Theatre' }, genre: { id: '4', name: 'Comedy' } }],
    _embedded: { venues: [{ id: 'v5', name: 'The Hollywood Bowl', city: { name: 'Los Angeles' }, state: { name: 'California', stateCode: 'CA' } }] },
  },
  {
    id: '6',
    name: 'Super Bowl LIX',
    url: 'https://ticketmaster.com',
    locale: 'en-us',
    images: [{ ratio: '16_9', url: 'https://images.unsplash.com/photo-1566577739112-5180d4bf9390?w=800', width: 800, height: 450 }],
    dates: { start: { localDate: '2025-02-09', localTime: '18:30' }, timezone: 'America/New_York' },
    priceRanges: [{ type: 'standard', currency: 'USD', min: 5000, max: 25000 }],
    classifications: [{ primary: true, segment: { id: '2', name: 'Sports' }, genre: { id: '2', name: 'Football' } }],
    _embedded: { venues: [{ id: 'v6', name: 'Caesars Superdome', city: { name: 'New Orleans' }, state: { name: 'Louisiana', stateCode: 'LA' } }] },
  },
];

export const mockVenues: TicketmasterVenue[] = [
  { id: 'v1', name: 'Madison Square Garden', city: { name: 'New York' }, state: { name: 'New York', stateCode: 'NY' }, country: { name: 'United States', countryCode: 'US' }, location: { latitude: '40.7505', longitude: '-73.9934' } },
  { id: 'v2', name: 'Crypto.com Arena', city: { name: 'Los Angeles' }, state: { name: 'California', stateCode: 'CA' }, country: { name: 'United States', countryCode: 'US' }, location: { latitude: '34.0430', longitude: '-118.2673' } },
  { id: 'v3', name: 'United Center', city: { name: 'Chicago' }, state: { name: 'Illinois', stateCode: 'IL' }, country: { name: 'United States', countryCode: 'US' }, location: { latitude: '41.8807', longitude: '-87.6742' } },
  { id: 'v4', name: 'Chase Center', city: { name: 'San Francisco' }, state: { name: 'California', stateCode: 'CA' }, country: { name: 'United States', countryCode: 'US' }, location: { latitude: '37.7680', longitude: '-122.3877' } },
];
