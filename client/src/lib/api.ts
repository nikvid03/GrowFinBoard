import { getQuote as getQuoteMock, getMarketMovers as getMarketMoversMock, getChartData as getChartDataMock, searchStocks as searchStocksMock, StockQuote, ChartPoint } from './mockApi';
import { getQuoteAV, getChartDataAV, searchStocksAV } from './alphaVantage';
import { getQuoteFH, getChartDataFH, searchStocksFH } from './finnhub';
import { useStore } from '@/store/useStore';

export type { StockQuote, ChartPoint };

export const fetchApiStatus = async (): Promise<{ alphaVantage: boolean; finnhub: boolean }> => {
  try {
    const response = await fetch('/api/status');
    if (!response.ok) {
      console.error("API status check failed:", response.status);
      return { alphaVantage: false, finnhub: false };
    }
    const data = await response.json();
    return {
      alphaVantage: data.alphaVantage || false,
      finnhub: data.finnhub || false
    };
  } catch (error) {
    console.error("Failed to fetch API status:", error);
    return { alphaVantage: false, finnhub: false };
  }
};

export const getQuote = async (symbol: string): Promise<StockQuote> => {
  const { dataSource } = useStore.getState();
  
  if (dataSource === 'alphavantage') {
    try {
      return await getQuoteAV(symbol);
    } catch (error) {
      console.warn("Alpha Vantage failed, falling back to mock:", error);
      return getQuoteMock(symbol);
    }
  }
  
  if (dataSource === 'finnhub') {
    try {
      return await getQuoteFH(symbol);
    } catch (error) {
      console.warn("Finnhub failed, falling back to mock:", error);
      return getQuoteMock(symbol);
    }
  }
  
  return getQuoteMock(symbol);
};

export const getMarketMovers = async (): Promise<StockQuote[]> => {
  const { dataSource } = useStore.getState();

  if (dataSource === 'finnhub') {
    try {
      const symbols = ['AAPL', 'GOOGL', 'MSFT', 'AMZN', 'TSLA', 'META', 'NVDA', 'JPM'];
      const quotes = await Promise.allSettled(
        symbols.map(symbol => getQuoteFH(symbol))
      );
      const results = quotes
        .filter((result): result is PromiseFulfilledResult<StockQuote> => result.status === 'fulfilled')
        .map(result => result.value);
      
      if (results.length > 0) return results;
      return getMarketMoversMock();
    } catch (error) {
      console.warn("Finnhub market movers failed, using mock:", error);
      return getMarketMoversMock();
    }
  }

  if (dataSource === 'alphavantage') {
    try {
      const symbols = ['IBM', 'AAPL', 'MSFT', 'GOOGL'];
      const quotes = await Promise.allSettled(
        symbols.map(symbol => getQuoteAV(symbol))
      );
      const results = quotes
        .filter((result): result is PromiseFulfilledResult<StockQuote> => result.status === 'fulfilled')
        .map(result => result.value);
      
      if (results.length > 0) return results;
      return getMarketMoversMock();
    } catch (error) {
      console.warn("Alpha Vantage market movers failed, using mock:", error);
      return getMarketMoversMock();
    }
  }

  return getMarketMoversMock();
};

export const getChartData = async (symbol: string, interval: string): Promise<ChartPoint[]> => {
  const { dataSource } = useStore.getState();
  
  if (dataSource === 'alphavantage') {
    try {
      const data = await getChartDataAV(symbol, interval);
      if (data.length > 0) return data;
      return getChartDataMock(symbol, interval);
    } catch (error) {
      console.warn("Alpha Vantage chart failed, using mock:", error);
      return getChartDataMock(symbol, interval);
    }
  }
  
  if (dataSource === 'finnhub') {
    try {
      const data = await getChartDataFH(symbol, interval);
      if (data.length > 0) return data;
      return getChartDataMock(symbol, interval);
    } catch (error) {
      console.warn("Finnhub chart failed, using mock:", error);
      return getChartDataMock(symbol, interval);
    }
  }
  
  return getChartDataMock(symbol, interval);
};

export const searchStocks = async (query: string): Promise<StockQuote[]> => {
  const { dataSource } = useStore.getState();
  
  if (dataSource === 'alphavantage') {
    try {
      return await searchStocksAV(query);
    } catch (error) {
      console.warn("Alpha Vantage search failed, using mock:", error);
      return searchStocksMock(query);
    }
  }
  
  if (dataSource === 'finnhub') {
    try {
      return await searchStocksFH(query);
    } catch (error) {
      console.warn("Finnhub search failed, using mock:", error);
      return searchStocksMock(query);
    }
  }
  
  return searchStocksMock(query);
};
