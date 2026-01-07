import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { TicketmasterEvent, BudgetItem, SavedEvent, CalendarEvent } from '@/types';

interface AppState {
  // User preferences
  city: string;
  stateCode: string;
  budget: number;

  // Saved items
  savedEvents: SavedEvent[];
  budgetItems: BudgetItem[];
  calendarEvents: CalendarEvent[];

  // Actions
  setLocation: (city: string, stateCode: string) => void;
  setBudget: (budget: number) => void;

  // Saved events
  saveEvent: (event: TicketmasterEvent) => void;
  removeEvent: (eventId: string) => void;
  isEventSaved: (eventId: string) => boolean;

  // Budget
  addToBudget: (item: Omit<BudgetItem, 'id'>) => void;
  removeFromBudget: (id: string) => void;
  getTotalSpent: () => number;
  getRemainingBudget: () => number;

  // Calendar
  addToCalendar: (event: CalendarEvent) => void;
  removeFromCalendar: (id: string) => void;
  getCalendarEvents: (date?: string) => CalendarEvent[];
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Initial state
      city: 'New York',
      stateCode: 'NY',
      budget: 500,
      savedEvents: [],
      budgetItems: [],
      calendarEvents: [],

      // Location
      setLocation: (city, stateCode) => set({ city, stateCode }),

      // Budget amount
      setBudget: (budget) => set({ budget }),

      // Saved events
      saveEvent: (event) => set((state) => ({
        savedEvents: [
          ...state.savedEvents,
          {
            id: event.id,
            event,
            savedAt: new Date().toISOString(),
          },
        ],
      })),

      removeEvent: (eventId) => set((state) => ({
        savedEvents: state.savedEvents.filter((e) => e.id !== eventId),
      })),

      isEventSaved: (eventId) => {
        return get().savedEvents.some((e) => e.id === eventId);
      },

      // Budget items
      addToBudget: (item) => set((state) => ({
        budgetItems: [
          ...state.budgetItems,
          { ...item, id: `budget-${Date.now()}` },
        ],
      })),

      removeFromBudget: (id) => set((state) => ({
        budgetItems: state.budgetItems.filter((item) => item.id !== id),
      })),

      getTotalSpent: () => {
        return get().budgetItems.reduce((sum, item) => sum + item.price, 0);
      },

      getRemainingBudget: () => {
        const state = get();
        return state.budget - state.budgetItems.reduce((sum, item) => sum + item.price, 0);
      },

      // Calendar
      addToCalendar: (event) => set((state) => ({
        calendarEvents: [...state.calendarEvents, event],
      })),

      removeFromCalendar: (id) => set((state) => ({
        calendarEvents: state.calendarEvents.filter((e) => e.id !== id),
      })),

      getCalendarEvents: (date) => {
        const events = get().calendarEvents;
        if (!date) return events;
        return events.filter((e) => e.date === date);
      },
    }),
    {
      name: 'ticketpulse-storage',
    }
  )
);
