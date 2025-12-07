import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { nanoid } from 'nanoid';

export type WidgetType = 'table' | 'card' | 'chart' | 'watchlist';
export type DataSource = 'mock' | 'alphavantage' | 'finnhub';

export interface WidgetConfig {
  symbol?: string;
  interval?: '1D' | '1W' | '1M' | '1Y';
  chartType?: 'line' | 'area' | 'candle';
  title?: string;
  fields?: string[];
}

export interface WidgetItem {
  id: string;
  type: WidgetType;
  config: WidgetConfig;
}

interface ApiStatus {
  alphaVantage: boolean;
  finnhub: boolean;
}

interface DashboardState {
  widgets: WidgetItem[];
  isEditMode: boolean;
  theme: 'light' | 'dark';
  dataSource: DataSource;
  apiStatus: ApiStatus;
  
  setEditMode: (isEdit: boolean) => void;
  toggleTheme: () => void;
  addWidget: (type: WidgetType, config?: WidgetConfig) => void;
  removeWidget: (id: string) => void;
  updateWidget: (id: string, config: Partial<WidgetConfig>) => void;
  reorderWidgets: (newWidgets: WidgetItem[]) => void;
  resetDashboard: () => void;
  setDataSource: (source: DataSource) => void;
  setApiStatus: (status: ApiStatus) => void;
}

const DEFAULT_WIDGETS: WidgetItem[] = [
  { id: 'w1', type: 'card', config: { symbol: 'IBM', title: 'IBM' } },
  { id: 'w2', type: 'card', config: { symbol: 'AAPL', title: 'Apple Inc.' } },
  { id: 'w3', type: 'chart', config: { symbol: 'IBM', interval: '1M', chartType: 'area', title: 'IBM History' } },
  { id: 'w5', type: 'table', config: { title: 'Market Movers' } },
];

export const useStore = create<DashboardState>()(
  persist(
    (set) => ({
      widgets: DEFAULT_WIDGETS,
      isEditMode: false,
      theme: 'dark',
      dataSource: 'alphavantage',
      apiStatus: { alphaVantage: false, finnhub: false },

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
            symbol: 'IBM',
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
      
      resetDashboard: () => set({ widgets: DEFAULT_WIDGETS }),
      
      setDataSource: (source) => set({ dataSource: source }),
      setApiStatus: (status) => set({ apiStatus: status }),
    }),
    {
      name: 'finboard-storage-v3',
    }
  )
);
