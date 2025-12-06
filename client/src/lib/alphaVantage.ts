import { StockQuote, ChartPoint } from './mockApi';

const USE_PROXY = true; // Toggle to use backend proxy
const BASE_URL = USE_PROXY ? '/api' : 'https://www.alphavantage.co/query';

export const checkApiKey = async (apiKey: string): Promise<boolean> => {
  if (!apiKey) return false;
  try {
    const url = USE_PROXY 
      ? `${BASE_URL}/quote/IBM?apiKey=${apiKey}`
      : `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=IBM&apikey=${apiKey}`;
    
    const response = await fetch(url);
    const data = await response.json();
    if (data['Error Message'] || data['Note'] || data.error) return false;
    return true;
  } catch (e) {
    return false;
  }
};

export const searchStocksAV = async (query: string, apiKey: string): Promise<StockQuote[]> => {
  try {
    const url = USE_PROXY
      ? `${BASE_URL}/search?keywords=${query}&apiKey=${apiKey}`
      : `https://www.alphavantage.co/query?function=SYMBOL_SEARCH&keywords=${query}&apikey=${apiKey}`;
    
    const response = await fetch(url);
    const data = await response.json();
    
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

export const getQuoteAV = async (symbol: string, apiKey: string): Promise<StockQuote> => {
  try {
    const url = USE_PROXY
      ? `${BASE_URL}/quote/${symbol}?apiKey=${apiKey}`
      : `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${apiKey}`;
    
    const response = await fetch(url);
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

export const getChartDataAV = async (symbol: string, interval: string, apiKey: string): Promise<ChartPoint[]> => {
  try {
    const url = USE_PROXY
      ? `${BASE_URL}/chart/${symbol}?apiKey=${apiKey}`
      : `https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol=${symbol}&apikey=${apiKey}`;
    
    const response = await fetch(url);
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
