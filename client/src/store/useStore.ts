import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { nanoid } from 'nanoid';

export type WidgetType = 'table' | 'card' | 'chart' | 'watchlist' | 'gainers' | 'performance';
export type DataSource = 'mock' | 'alphavantage' | 'finnhub';
export type RefreshInterval = 15 | 30 | 60 | 300;

export interface WidgetConfig {
  symbol?: string;
  interval?: '1D' | '1W' | '1M' | '1Y';
  chartType?: 'line' | 'area' | 'candle';
  title?: string;
  fields?: string[];
  refreshInterval?: RefreshInterval;
  showVolume?: boolean;
  showMarketCap?: boolean;
  formatCurrency?: boolean;
  formatPercent?: boolean;
}

export interface WidgetItem {
  id: string;
  type: WidgetType;
  config: WidgetConfig;
}

export interface WatchlistItem {
  symbol: string;
  name: string;
  addedAt: number;
}

export interface DashboardTemplate {
  id: string;
  name: string;
  description: string;
  widgets: WidgetItem[];
}

interface ApiStatus {
  alphaVantage: boolean;
  finnhub: boolean;
}

interface DashboardState {
  widgets: WidgetItem[];
  watchlist: WatchlistItem[];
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
  addToWatchlist: (symbol: string, name: string) => void;
  removeFromWatchlist: (symbol: string) => void;
  isInWatchlist: (symbol: string) => boolean;
  exportDashboard: () => string;
  importDashboard: (json: string) => boolean;
  loadTemplate: (template: DashboardTemplate) => void;
}

const DEFAULT_WIDGETS: WidgetItem[] = [
  { id: 'w1', type: 'card', config: { symbol: 'IBM', title: 'IBM', refreshInterval: 30 } },
  { id: 'w2', type: 'card', config: { symbol: 'AAPL', title: 'Apple Inc.', refreshInterval: 30 } },
  { id: 'w3', type: 'chart', config: { symbol: 'IBM', interval: '1M', chartType: 'area', title: 'IBM History' } },
  { id: 'w4', type: 'watchlist', config: { title: 'My Watchlist' } },
  { id: 'w5', type: 'gainers', config: { title: 'Top Gainers' } },
  { id: 'w6', type: 'table', config: { title: 'Market Movers' } },
];

const DEFAULT_WATCHLIST: WatchlistItem[] = [
  { symbol: 'AAPL', name: 'Apple Inc.', addedAt: Date.now() },
  { symbol: 'GOOGL', name: 'Alphabet Inc.', addedAt: Date.now() },
  { symbol: 'MSFT', name: 'Microsoft Corp.', addedAt: Date.now() },
];

export const DASHBOARD_TEMPLATES: DashboardTemplate[] = [
  {
    id: 'default',
    name: 'Default Dashboard',
    description: 'A balanced view with price cards, charts, and market data',
    widgets: DEFAULT_WIDGETS,
  },
  {
    id: 'trader',
    name: 'Day Trader',
    description: 'Focus on charts and real-time price movements',
    widgets: [
      { id: 't1', type: 'chart', config: { symbol: 'AAPL', interval: '1D', chartType: 'candle', title: 'Apple Intraday' } },
      { id: 't2', type: 'chart', config: { symbol: 'TSLA', interval: '1D', chartType: 'candle', title: 'Tesla Intraday' } },
      { id: 't3', type: 'gainers', config: { title: 'Top Movers' } },
      { id: 't4', type: 'watchlist', config: { title: 'Quick Watch' } },
    ],
  },
  {
    id: 'investor',
    name: 'Long-term Investor',
    description: 'Focus on portfolio tracking and performance',
    widgets: [
      { id: 'i1', type: 'watchlist', config: { title: 'My Portfolio' } },
      { id: 'i2', type: 'performance', config: { title: 'Performance Overview' } },
      { id: 'i3', type: 'chart', config: { symbol: 'SPY', interval: '1Y', chartType: 'area', title: 'S&P 500' } },
      { id: 'i4', type: 'table', config: { title: 'Market Overview' } },
    ],
  },
  {
    id: 'minimal',
    name: 'Minimal',
    description: 'Clean and simple view with essential data',
    widgets: [
      { id: 'm1', type: 'card', config: { symbol: 'AAPL', title: 'Apple', refreshInterval: 30 } },
      { id: 'm2', type: 'card', config: { symbol: 'GOOGL', title: 'Google', refreshInterval: 30 } },
      { id: 'm3', type: 'chart', config: { symbol: 'AAPL', interval: '1M', chartType: 'line', title: 'Apple Trend' } },
    ],
  },
];

export const useStore = create<DashboardState>()(
  persist(
    (set, get) => ({
      widgets: DEFAULT_WIDGETS,
      watchlist: DEFAULT_WATCHLIST,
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
            title: type === 'card' ? 'New Stock' : 
                   type === 'chart' ? 'New Chart' : 
                   type === 'watchlist' ? 'My Watchlist' :
                   type === 'gainers' ? 'Top Gainers' :
                   type === 'performance' ? 'Performance' : 'Data Table',
            symbol: type === 'card' || type === 'chart' ? 'IBM' : undefined,
            refreshInterval: 30,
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
      
      resetDashboard: () => set({ widgets: DEFAULT_WIDGETS, watchlist: DEFAULT_WATCHLIST }),
      
      setDataSource: (source) => set({ dataSource: source }),
      setApiStatus: (status) => set({ apiStatus: status }),

      addToWatchlist: (symbol, name) => set((state) => {
        if (state.watchlist.some(w => w.symbol === symbol)) return state;
        return {
          watchlist: [...state.watchlist, { symbol, name, addedAt: Date.now() }]
        };
      }),

      removeFromWatchlist: (symbol) => set((state) => ({
        watchlist: state.watchlist.filter(w => w.symbol !== symbol)
      })),

      isInWatchlist: (symbol) => {
        return get().watchlist.some(w => w.symbol === symbol);
      },

      exportDashboard: () => {
        const { widgets, watchlist, theme, dataSource } = get();
        return JSON.stringify({ widgets, watchlist, theme, dataSource, version: 1 }, null, 2);
      },

      importDashboard: (json: string) => {
        try {
          const data = JSON.parse(json);
          if (data.widgets && Array.isArray(data.widgets)) {
            set({
              widgets: data.widgets,
              watchlist: data.watchlist || DEFAULT_WATCHLIST,
              theme: data.theme || 'dark',
              dataSource: data.dataSource || 'mock',
            });
            return true;
          }
          return false;
        } catch {
          return false;
        }
      },

      loadTemplate: (template) => set({
        widgets: template.widgets.map(w => ({ ...w, id: nanoid() }))
      }),
    }),
    {
      name: 'finboard-storage-v4',
    }
  )
);
