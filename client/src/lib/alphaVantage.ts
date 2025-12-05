import { StockQuote, ChartPoint } from './mockApi';

const BASE_URL = 'https://www.alphavantage.co/query';

export const checkApiKey = async (apiKey: string): Promise<boolean> => {
  if (!apiKey) return false;
  try {
    // Simple test call
    const response = await fetch(`${BASE_URL}?function=GLOBAL_QUOTE&symbol=IBM&apikey=${apiKey}`);
    const data = await response.json();
    if (data['Error Message'] || data['Note']) return false; // Note usually means limit reached, but key might be valid. For valid check, we assume success if no error.
    return true;
  } catch (e) {
    return false;
  }
};

export const searchStocksAV = async (query: string, apiKey: string): Promise<StockQuote[]> => {
  try {
    const response = await fetch(`${BASE_URL}?function=SYMBOL_SEARCH&keywords=${query}&apikey=${apiKey}`);
    const data = await response.json();
    
    if (data['bestMatches']) {
      return data['bestMatches'].map((match: any) => ({
        symbol: match['1. symbol'],
        name: match['2. name'],
        price: 0, // Search doesn't return price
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

export const getQuoteAV = async (symbol: string, apiKey: string): Promise<StockQuote> => {
  try {
    const response = await fetch(`${BASE_URL}?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${apiKey}`);
    const data = await response.json();
    const quote = data['Global Quote'];
    
    if (!quote) throw new Error('No data returned');

    return {
      symbol: quote['01. symbol'],
      name: symbol, // API doesn't return name in quote
      price: parseFloat(quote['05. price']),
      change: parseFloat(quote['09. change']),
      changePercent: parseFloat(quote['10. change percent'].replace('%', '')),
      volume: parseInt(quote['06. volume']),
      marketCap: '-' // Not available in this endpoint
    };
  } catch (error) {
    console.error("AV Quote Error", error);
    throw error;
  }
};

export const getChartDataAV = async (symbol: string, interval: string, apiKey: string): Promise<ChartPoint[]> => {
  // Alpha vantage daily is the standard free one
  // TIME_SERIES_DAILY
  try {
    const response = await fetch(`${BASE_URL}?function=TIME_SERIES_DAILY&symbol=${symbol}&apikey=${apiKey}`);
    const data = await response.json();
    const series = data['Time Series (Daily)'];

    if (!series) return [];

    const points: ChartPoint[] = Object.entries(series).map(([date, values]: [string, any]) => ({
      date: date.substring(5), // Remove year for display (MM-DD)
      value: parseFloat(values['4. close'])
    })).reverse(); // API returns newest first

    // Filter based on interval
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
