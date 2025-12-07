import { StockQuote, ChartPoint } from './mockApi';

const BASE_URL = '/api/finnhub';

export const checkFinnhubAvailable = async (): Promise<boolean> => {
  try {
    const response = await fetch('/api/status');
    if (!response.ok) return false;
    const data = await response.json();
    return data.finnhub === true;
  } catch (e) {
    return false;
  }
};

export const searchStocksFH = async (query: string): Promise<StockQuote[]> => {
  try {
    const response = await fetch(`${BASE_URL}/search?q=${encodeURIComponent(query)}`);
    if (!response.ok) {
      console.error("Finnhub Search Error: HTTP", response.status);
      return [];
    }
    
    const data = await response.json();
    
    if (data.error) {
      console.error("Finnhub Search Error:", data.error);
      return [];
    }
    
    if (data.result) {
      return data.result.slice(0, 10).map((match: any) => ({
        symbol: match.symbol,
        name: match.description,
        price: 0,
        change: 0,
        changePercent: 0,
        volume: 0,
        marketCap: '-',
      }));
    }
    return [];
  } catch (error) {
    console.error("Finnhub Search Error", error);
    return [];
  }
};

export const getQuoteFH = async (symbol: string): Promise<StockQuote> => {
  try {
    const [quoteRes, profileRes] = await Promise.all([
      fetch(`${BASE_URL}/quote/${encodeURIComponent(symbol)}`),
      fetch(`${BASE_URL}/profile/${encodeURIComponent(symbol)}`)
    ]);
    
    if (!quoteRes.ok) {
      throw new Error(`HTTP ${quoteRes.status}: ${quoteRes.statusText}`);
    }
    
    const quote = await quoteRes.json();
    const profile = profileRes.ok ? await profileRes.json() : {};
    
    if (quote.error) throw new Error(quote.error);

    const price = quote.c || 0;
    const change = quote.d || 0;
    const changePercent = quote.dp || 0;
    
    return {
      symbol: symbol,
      name: profile.name || symbol,
      price: price,
      change: change,
      changePercent: changePercent,
      volume: 0,
      marketCap: profile.marketCapitalization ? `$${(profile.marketCapitalization / 1000).toFixed(1)}B` : '-'
    };
  } catch (error) {
    console.error("Finnhub Quote Error", error);
    throw error;
  }
};

export const getChartDataFH = async (symbol: string, interval: string): Promise<ChartPoint[]> => {
  try {
    let resolution = 'D';
    let daysBack = 30;
    
    switch (interval) {
      case '1D':
        resolution = '5';
        daysBack = 1;
        break;
      case '1W':
        resolution = 'D';
        daysBack = 7;
        break;
      case '1M':
        resolution = 'D';
        daysBack = 30;
        break;
      case '1Y':
        resolution = 'W';
        daysBack = 365;
        break;
    }

    const now = Math.floor(Date.now() / 1000);
    const from = now - (daysBack * 24 * 60 * 60);

    const response = await fetch(
      `${BASE_URL}/candles/${encodeURIComponent(symbol)}?resolution=${resolution}&from=${from}&to=${now}`
    );
    
    if (!response.ok) {
      console.error("Finnhub Chart Error: HTTP", response.status);
      return [];
    }
    
    const data = await response.json();
    
    if (data.error || data.s === 'no_data' || !data.c) {
      return [];
    }

    const points: ChartPoint[] = data.t.map((timestamp: number, index: number) => ({
      date: new Date(timestamp * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      value: data.c[index]
    }));

    return points;
  } catch (error) {
    console.error("Finnhub Chart Error", error);
    return [];
  }
};

export const getMarketNews = async (): Promise<any[]> => {
  try {
    const response = await fetch(`${BASE_URL}/news?category=general`);
    if (!response.ok) {
      console.error("Finnhub News Error: HTTP", response.status);
      return [];
    }
    
    const data = await response.json();
    
    if (data.error) {
      console.error("Finnhub News Error:", data.error);
      return [];
    }
    
    return data.slice(0, 10);
  } catch (error) {
    console.error("Finnhub News Error", error);
    return [];
  }
};
