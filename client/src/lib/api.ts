import { getQuote as getQuoteMock, getMarketMovers as getMarketMoversMock, getChartData as getChartDataMock, searchStocks as searchStocksMock, StockQuote, ChartPoint } from './mockApi';
import { getQuoteAV, getChartDataAV, searchStocksAV } from './alphaVantage';
import { useStore } from '@/store/useStore';

// Re-export types
export type { StockQuote, ChartPoint };

// We can't use hooks here directly if this is called outside a component, 
// but for the purpose of this app, we can access the store directly via getState()
// or we can make these functions use the store state.

export const getQuote = async (symbol: string): Promise<StockQuote> => {
  const { dataSource, apiKey } = useStore.getState();
  
  if (dataSource === 'alphavantage' && apiKey) {
    return getQuoteAV(symbol, apiKey);
  }
  
  return getQuoteMock(symbol);
};

export const getMarketMovers = async (): Promise<StockQuote[]> => {
  // AV doesn't have a simple "market movers" endpoint on free tier easily, 
  // so we'll fallback to mock or just fetch a few specific stocks if we wanted to be real.
  // For now, let's keep Market Movers as Mock data or fetch a fixed list.
  const { dataSource, apiKey } = useStore.getState();

  if (dataSource === 'alphavantage' && apiKey) {
    // Return a few popular ones
    const symbols = ['IBM', 'TSCO.LON', 'DAI.DEX']; // AV demo symbols
    // Note: Promise.all might hit rate limits (5 calls/min). 
    // So we should be careful. Let's just return Mock for the table to avoid rate limiting user immediately.
    // Or we can try fetching one.
    return getMarketMoversMock();
  }

  return getMarketMoversMock();
};

export const getChartData = async (symbol: string, interval: string): Promise<ChartPoint[]> => {
  const { dataSource, apiKey } = useStore.getState();
  
  if (dataSource === 'alphavantage' && apiKey) {
    return getChartDataAV(symbol, interval, apiKey);
  }
  
  return getChartDataMock(symbol, interval);
};

export const searchStocks = async (query: string): Promise<StockQuote[]> => {
  const { dataSource, apiKey } = useStore.getState();
  
  if (dataSource === 'alphavantage' && apiKey) {
    return searchStocksAV(query, apiKey);
  }
  
  return searchStocksMock(query);
};
