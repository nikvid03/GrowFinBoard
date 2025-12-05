import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { nanoid } from 'nanoid';

export type WidgetType = 'table' | 'card' | 'chart' | 'watchlist';

export interface WidgetConfig {
  symbol?: string;
  interval?: '1D' | '1W' | '1M' | '1Y';
  chartType?: 'line' | 'area' | 'candle';
  title?: string;
  fields?: string[]; // For table customization
}

export interface WidgetItem {
  id: string;
  type: WidgetType;
  config: WidgetConfig;
}

interface DashboardState {
  widgets: WidgetItem[];
  isEditMode: boolean;
  theme: 'light' | 'dark';
  
  setEditMode: (isEdit: boolean) => void;
  toggleTheme: () => void;
  addWidget: (type: WidgetType, config?: WidgetConfig) => void;
  removeWidget: (id: string) => void;
  updateWidget: (id: string, config: Partial<WidgetConfig>) => void;
  reorderWidgets: (newWidgets: WidgetItem[]) => void;
  resetDashboard: () => void;
}

const DEFAULT_WIDGETS: WidgetItem[] = [
  { id: 'w1', type: 'card', config: { symbol: 'AAPL', title: 'Apple Inc.' } },
  { id: 'w2', type: 'card', config: { symbol: 'MSFT', title: 'Microsoft' } },
  { id: 'w3', type: 'card', config: { symbol: 'GOOGL', title: 'Alphabet' } },
  { id: 'w4', type: 'chart', config: { symbol: 'SPY', interval: '1M', chartType: 'area', title: 'S&P 500' } },
  { id: 'w5', type: 'table', config: { title: 'Market Movers' } },
];

export const useStore = create<DashboardState>()(
  persist(
    (set) => ({
      widgets: DEFAULT_WIDGETS,
      isEditMode: false,
      theme: 'dark', // Default to dark for "pro" feel

      setEditMode: (isEdit) => set({ isEditMode: isEdit }),
      
      toggleTheme: () => set((state) => {
        const newTheme = state.theme === 'light' ? 'dark' : 'light';
        if (typeof window !== 'undefined') {
          document.documentElement.classList.toggle('dark', newTheme === 'dark');
        }
        return { theme: newTheme };
      }),

      addWidget: (type, config = {}) => set((state) => ({
        widgets: [...state.widgets, { 
          id: nanoid(), 
          type, 
          config: { 
            title: type === 'card' ? 'New Stock' : type === 'chart' ? 'New Chart' : 'Data Table',
            symbol: 'AAPL',
            ...config 
          } 
        }]
      })),

      removeWidget: (id) => set((state) => ({
        widgets: state.widgets.filter((w) => w.id !== id)
      })),

      updateWidget: (id, config) => set((state) => ({
        widgets: state.widgets.map((w) => 
          w.id === id ? { ...w, config: { ...w.config, ...config } } : w
        )
      })),

      reorderWidgets: (newWidgets) => set({ widgets: newWidgets }),
      
      resetDashboard: () => set({ widgets: DEFAULT_WIDGETS })
    }),
    {
      name: 'finboard-storage',
    }
  )
);
