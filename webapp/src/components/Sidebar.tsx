'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  Search,
  TrendingDown,
  Music,
  Trophy,
  MapPin,
  Clock,
  Wallet,
  Calendar,
  Settings,
  Sparkles,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const navigation = [
  { name: 'Dashboard', href: '/', icon: Home },
  { name: 'Discover', href: '/discover', icon: Search },
  { name: 'Cheap Tickets', href: '/cheap-tickets', icon: TrendingDown },
  { name: 'Tour Tracker', href: '/tour-tracker', icon: Music },
  { name: 'Sports', href: '/sports', icon: Trophy },
  { name: 'Venues', href: '/venues', icon: MapPin },
  { name: 'Last Minute', href: '/deals', icon: Clock },
  { name: 'Budget', href: '/budget', icon: Wallet },
  { name: 'Calendar', href: '/calendar', icon: Calendar },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-[var(--card)] border-r border-[var(--border)] flex flex-col z-50">
      {/* Logo */}
      <div className="p-6 border-b border-[var(--border)]">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--primary)] to-[var(--secondary)] flex items-center justify-center">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold gradient-text">TicketPulse</h1>
            <p className="text-xs text-[var(--muted)]">Find your next event</p>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navigation.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200',
                isActive
                  ? 'bg-gradient-to-r from-[var(--primary)]/20 to-[var(--secondary)]/20 text-white border border-[var(--primary)]/30'
                  : 'text-[var(--muted)] hover:text-white hover:bg-[var(--card-hover)]'
              )}
            >
              <item.icon className={cn('w-5 h-5', isActive && 'text-[var(--primary)]')} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* Settings */}
      <div className="p-3 border-t border-[var(--border)]">
        <Link
          href="/settings"
          className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-[var(--muted)] hover:text-white hover:bg-[var(--card-hover)] transition-all duration-200"
        >
          <Settings className="w-5 h-5" />
          Settings
        </Link>
      </div>
    </aside>
  );
}
