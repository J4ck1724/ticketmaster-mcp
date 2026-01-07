'use client';

import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: {
    value: number;
    label: string;
    positive?: boolean;
  };
  variant?: 'default' | 'gradient';
}

export function StatsCard({ title, value, subtitle, icon: Icon, trend, variant = 'default' }: StatsCardProps) {
  return (
    <div
      className={cn(
        'p-6 rounded-2xl border transition-all',
        variant === 'gradient'
          ? 'bg-gradient-to-br from-[var(--primary)]/20 to-[var(--secondary)]/20 border-[var(--primary)]/30'
          : 'bg-[var(--card)] border-[var(--border)] hover:border-[var(--primary)]/30'
      )}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-[var(--muted)] mb-1">{title}</p>
          <p className="text-3xl font-bold">{value}</p>
          {subtitle && (
            <p className="text-sm text-[var(--muted)] mt-1">{subtitle}</p>
          )}
          {trend && (
            <p className={cn(
              'text-sm mt-2 flex items-center gap-1',
              trend.positive ? 'text-[var(--success)]' : 'text-[var(--accent)]'
            )}>
              <span>{trend.positive ? '↑' : '↓'} {Math.abs(trend.value)}%</span>
              <span className="text-[var(--muted)]">{trend.label}</span>
            </p>
          )}
        </div>
        <div className={cn(
          'p-3 rounded-xl',
          variant === 'gradient'
            ? 'bg-white/10'
            : 'bg-[var(--primary)]/10'
        )}>
          <Icon className={cn(
            'w-6 h-6',
            variant === 'gradient' ? 'text-white' : 'text-[var(--primary)]'
          )} />
        </div>
      </div>
    </div>
  );
}
