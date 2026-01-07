'use client';

import { useState } from 'react';
import { Search, Bell, MapPin, ChevronDown } from 'lucide-react';
import { useAppStore } from '@/store';

const cities = [
  { city: 'New York', stateCode: 'NY' },
  { city: 'Los Angeles', stateCode: 'CA' },
  { city: 'Chicago', stateCode: 'IL' },
  { city: 'San Francisco', stateCode: 'CA' },
  { city: 'Miami', stateCode: 'FL' },
  { city: 'Austin', stateCode: 'TX' },
  { city: 'Seattle', stateCode: 'WA' },
  { city: 'Boston', stateCode: 'MA' },
];

export function Header() {
  const [searchQuery, setSearchQuery] = useState('');
  const [showLocationPicker, setShowLocationPicker] = useState(false);
  const { city, stateCode, setLocation } = useAppStore();

  return (
    <header className="h-16 bg-[var(--card)] border-b border-[var(--border)] flex items-center justify-between px-6 sticky top-0 z-40">
      {/* Search Bar */}
      <div className="flex-1 max-w-xl">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--muted)]" />
          <input
            type="text"
            placeholder="Search events, artists, venues..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input pl-12 w-full"
          />
        </div>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-4 ml-6">
        {/* Location Picker */}
        <div className="relative">
          <button
            onClick={() => setShowLocationPicker(!showLocationPicker)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--card-hover)] border border-[var(--border)] hover:border-[var(--primary)] transition-all"
          >
            <MapPin className="w-4 h-4 text-[var(--primary)]" />
            <span className="text-sm font-medium">{city}, {stateCode}</span>
            <ChevronDown className="w-4 h-4 text-[var(--muted)]" />
          </button>

          {showLocationPicker && (
            <div className="absolute right-0 top-full mt-2 w-56 bg-[var(--card)] border border-[var(--border)] rounded-xl shadow-xl overflow-hidden z-50">
              {cities.map((loc) => (
                <button
                  key={`${loc.city}-${loc.stateCode}`}
                  onClick={() => {
                    setLocation(loc.city, loc.stateCode);
                    setShowLocationPicker(false);
                  }}
                  className={`w-full px-4 py-3 text-left text-sm hover:bg-[var(--card-hover)] transition-colors ${
                    city === loc.city ? 'text-[var(--primary)]' : 'text-white'
                  }`}
                >
                  {loc.city}, {loc.stateCode}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Notifications */}
        <button className="relative p-2 rounded-xl bg-[var(--card-hover)] border border-[var(--border)] hover:border-[var(--primary)] transition-all">
          <Bell className="w-5 h-5" />
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-[var(--accent)] rounded-full text-xs flex items-center justify-center">
            3
          </span>
        </button>

        {/* User Avatar */}
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--primary)] to-[var(--accent)] flex items-center justify-center text-white font-bold cursor-pointer">
          U
        </div>
      </div>
    </header>
  );
}
