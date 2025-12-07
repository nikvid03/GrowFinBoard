import { StockQuote, ChartPoint } from './mockApi';

const BASE_URL = '/api/alphavantage';

export const checkApiAvailable = async (): Promise<boolean> => {
  try {
    const response = await fetch('/api/status');
    if (!response.ok) return false;
    const data = await response.json();
    return data.alphaVantage === true;
  } catch (e) {
    return false;
  }
};

export const searchStocksAV = async (query: string): Promise<StockQuote[]> => {
  try {
    const response = await fetch(`${BASE_URL}/search?keywords=${encodeURIComponent(query)}`);
    if (!response.ok) {
      console.error("AV Search Error: HTTP", response.status);
      return [];
    }
    
    const data = await response.json();
    
    if (data.error) {
      console.error("AV Search Error:", data.error);
      return [];
    }
    
    if (data['bestMatches']) {
      return data['bestMatches'].map((match: any) => ({
        symbol: match['1. symbol'],
        name: match['2. name'],
        price: 0,
        change: 0,
        changePercent: 0,
        volume: 0,
        marketCap: '-',
      }));
    }
    return [];
  } catch (error) {
    console.error("AV Search Error", error);
    return [];
  }
};

export const getQuoteAV = async (symbol: string): Promise<StockQuote> => {
  try {
    const response = await fetch(`${BASE_URL}/quote/${encodeURIComponent(symbol)}`);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    
    if (data.error) throw new Error(data.error);
    
    const quote = data['Global Quote'];
    if (!quote) throw new Error('No data returned');

    return {
      symbol: quote['01. symbol'],
      name: symbol,
      price: parseFloat(quote['05. price']),
      change: parseFloat(quote['09. change']),
      changePercent: parseFloat(quote['10. change percent'].replace('%', '')),
      volume: parseInt(quote['06. volume']),
      marketCap: '-'
    };
  } catch (error) {
    console.error("AV Quote Error", error);
    throw error;
  }
};

export const getChartDataAV = async (symbol: string, interval: string): Promise<ChartPoint[]> => {
  try {
    const response = await fetch(`${BASE_URL}/chart/${encodeURIComponent(symbol)}`);
    if (!response.ok) {
      console.error("AV Chart Error: HTTP", response.status);
      return [];
    }
    
    const data = await response.json();
    
    if (data.error) return [];
    
    const series = data['Time Series (Daily)'];
    if (!series) return [];

    const points: ChartPoint[] = Object.entries(series).map(([date, values]: [string, any]) => ({
      date: date.substring(5),
      value: parseFloat(values['4. close'])
    })).reverse();

    let days = 30;
    if (interval === '1W') days = 7;
    if (interval === '1M') days = 30;
    if (interval === '1Y') days = 365;

    return points.slice(-days);
  } catch (error) {
    console.error("AV Chart Error", error);
    return [];
  }
};
