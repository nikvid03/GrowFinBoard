import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { nanoid } from 'nanoid';

export type WidgetType = 'table' | 'card' | 'chart' | 'watchlist';
export type DataSource = 'mock' | 'alphavantage';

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

interface DashboardState {
  widgets: WidgetItem[];
  isEditMode: boolean;
  theme: 'light' | 'dark';
  dataSource: DataSource;
  apiKey: string;
  
  setEditMode: (isEdit: boolean) => void;
  toggleTheme: () => void;
  addWidget: (type: WidgetType, config?: WidgetConfig) => void;
  removeWidget: (id: string) => void;
  updateWidget: (id: string, config: Partial<WidgetConfig>) => void;
  reorderWidgets: (newWidgets: WidgetItem[]) => void;
  resetDashboard: () => void;
  setDataSource: (source: DataSource) => void;
  setApiKey: (key: string) => void;
}

const DEFAULT_WIDGETS: WidgetItem[] = [
  { id: 'w1', type: 'card', config: { symbol: 'IBM', title: 'IBM' } }, // Changed to IBM as it's the standard AV demo
  { id: 'w2', type: 'card', config: { symbol: 'TSCO.LON', title: 'Tesco' } },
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
      apiKey: 'AFH34K3WY68Y9SI8',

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
      setApiKey: (key) => set({ apiKey: key }),
    }),
    {
      name: 'finboard-storage-v2',
    }
  )
);
