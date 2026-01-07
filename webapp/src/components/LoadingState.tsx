'use client';

import { Loader2 } from 'lucide-react';

interface LoadingStateProps {
  message?: string;
}

export function LoadingState({ message = 'Loading...' }: LoadingStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-20">
      <Loader2 className="w-10 h-10 text-[var(--primary)] animate-spin mb-4" />
      <p className="text-[var(--muted)]">{message}</p>
    </div>
  );
}

export function EventCardSkeleton() {
  return (
    <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl overflow-hidden">
      <div className="h-48 skeleton" />
      <div className="p-5 space-y-4">
        <div className="h-6 w-3/4 skeleton rounded" />
        <div className="space-y-2">
          <div className="h-4 w-1/2 skeleton rounded" />
          <div className="h-4 w-2/3 skeleton rounded" />
        </div>
        <div className="pt-4 border-t border-[var(--border)] flex justify-between items-center">
          <div className="h-8 w-24 skeleton rounded" />
          <div className="h-10 w-20 skeleton rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export function EventGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <EventCardSkeleton key={i} />
      ))}
    </div>
  );
}
