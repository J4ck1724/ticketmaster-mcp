'use client';

import { useState } from 'react';
import { Wallet, Plus, Trash2, TrendingDown, Calendar, DollarSign, PieChart } from 'lucide-react';
import Image from 'next/image';
import { StatsCard, EmptyState } from '@/components';
import { useAppStore } from '@/store';
import { formatCurrency, formatEventDate } from '@/lib/utils';

export default function BudgetPage() {
  const {
    budget,
    setBudget,
    budgetItems,
    removeFromBudget,
    getTotalSpent,
    getRemainingBudget,
  } = useAppStore();

  const [isEditingBudget, setIsEditingBudget] = useState(false);
  const [newBudget, setNewBudget] = useState(budget.toString());

  const totalSpent = getTotalSpent();
  const remaining = getRemainingBudget();
  const percentUsed = budget > 0 ? (totalSpent / budget) * 100 : 0;

  const handleSaveBudget = () => {
    const parsed = parseInt(newBudget);
    if (!isNaN(parsed) && parsed > 0) {
      setBudget(parsed);
    }
    setIsEditingBudget(false);
  };

  // Group items by month
  const itemsByMonth = budgetItems.reduce((acc, item) => {
    const month = new Date(item.date).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    if (!acc[month]) acc[month] = [];
    acc[month].push(item);
    return acc;
  }, {} as Record<string, typeof budgetItems>);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
          <Wallet className="w-8 h-8 text-[var(--primary)]" />
          Budget Planner
        </h1>
        <p className="text-[var(--muted)]">
          Track your entertainment spending and plan events within your budget.
        </p>
      </div>

      {/* Budget Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-6 bg-gradient-to-br from-[var(--primary)]/20 to-[var(--secondary)]/20 border border-[var(--primary)]/30 rounded-2xl">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-[var(--muted)]">Monthly Budget</p>
            <button
              onClick={() => setIsEditingBudget(!isEditingBudget)}
              className="text-xs text-[var(--primary)] hover:underline"
            >
              {isEditingBudget ? 'Cancel' : 'Edit'}
            </button>
          </div>
          {isEditingBudget ? (
            <div className="flex gap-2">
              <input
                type="number"
                value={newBudget}
                onChange={(e) => setNewBudget(e.target.value)}
                className="input flex-1"
                placeholder="Enter budget"
              />
              <button onClick={handleSaveBudget} className="btn-primary py-2 px-4">
                Save
              </button>
            </div>
          ) : (
            <p className="text-4xl font-bold">{formatCurrency(budget)}</p>
          )}
        </div>

        <StatsCard
          title="Total Spent"
          value={formatCurrency(totalSpent)}
          subtitle={`${percentUsed.toFixed(0)}% of budget`}
          icon={TrendingDown}
        />

        <StatsCard
          title="Remaining"
          value={formatCurrency(remaining)}
          subtitle={remaining < 0 ? 'Over budget!' : 'Available to spend'}
          icon={DollarSign}
          variant={remaining < 0 ? 'default' : 'gradient'}
        />
      </div>

      {/* Progress Bar */}
      <div className="p-4 bg-[var(--card)] border border-[var(--border)] rounded-xl">
        <div className="flex justify-between text-sm mb-2">
          <span>Budget Usage</span>
          <span className={percentUsed > 100 ? 'text-[var(--accent)]' : 'text-[var(--success)]'}>
            {percentUsed.toFixed(0)}%
          </span>
        </div>
        <div className="h-4 bg-[var(--card-hover)] rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              percentUsed > 100
                ? 'bg-[var(--accent)]'
                : percentUsed > 75
                ? 'bg-[var(--warning)]'
                : 'bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)]'
            }`}
            style={{ width: `${Math.min(percentUsed, 100)}%` }}
          />
        </div>
        {percentUsed > 100 && (
          <p className="text-xs text-[var(--accent)] mt-2">
            You&apos;ve exceeded your budget by {formatCurrency(Math.abs(remaining))}
          </p>
        )}
      </div>

      {/* Budget Items */}
      <div>
        <h2 className="text-xl font-bold mb-4">Planned Events</h2>

        {budgetItems.length === 0 ? (
          <EmptyState
            icon={Calendar}
            title="No events planned"
            description="Add events from the discover page to track your spending."
            action={{
              label: 'Browse Events',
              onClick: () => window.location.href = '/discover',
            }}
          />
        ) : (
          <div className="space-y-6">
            {Object.entries(itemsByMonth).map(([month, items]) => (
              <div key={month}>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-[var(--muted)]">{month}</h3>
                  <span className="text-sm text-[var(--primary)]">
                    {formatCurrency(items.reduce((sum, i) => sum + i.price, 0))}
                  </span>
                </div>
                <div className="space-y-3">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-4 p-4 bg-[var(--card)] border border-[var(--border)] rounded-xl"
                    >
                      {item.image ? (
                        <div className="relative w-16 h-16 rounded-lg overflow-hidden">
                          <Image
                            src={item.image}
                            alt={item.eventName}
                            fill
                            className="object-cover"
                          />
                        </div>
                      ) : (
                        <div className="w-16 h-16 rounded-lg bg-[var(--card-hover)] flex items-center justify-center">
                          <Calendar className="w-6 h-6 text-[var(--muted)]" />
                        </div>
                      )}

                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold truncate">{item.eventName}</h4>
                        <p className="text-sm text-[var(--muted)]">
                          {formatEventDate(item.date)}
                          {item.venue && ` • ${item.venue}`}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="font-bold text-[var(--success)]">
                          {formatCurrency(item.price)}
                        </p>
                      </div>

                      <button
                        onClick={() => removeFromBudget(item.id)}
                        className="p-2 rounded-lg hover:bg-[var(--accent)]/20 text-[var(--muted)] hover:text-[var(--accent)] transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Budget Tips */}
      {budgetItems.length > 0 && (
        <div className="p-6 bg-[var(--card)] border border-[var(--border)] rounded-xl">
          <div className="flex items-center gap-3 mb-4">
            <PieChart className="w-5 h-5 text-[var(--primary)]" />
            <h3 className="font-bold">Budget Insights</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="p-4 bg-[var(--card-hover)] rounded-lg">
              <p className="text-[var(--muted)] mb-1">Average Event Cost</p>
              <p className="text-xl font-bold">
                {formatCurrency(totalSpent / budgetItems.length)}
              </p>
            </div>
            <div className="p-4 bg-[var(--card-hover)] rounded-lg">
              <p className="text-[var(--muted)] mb-1">Events Planned</p>
              <p className="text-xl font-bold">{budgetItems.length}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
