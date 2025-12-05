import { subDays, format } from 'date-fns';

// Mock Data Generator
export interface StockQuote {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  marketCap: string;
  name: string;
}

export interface ChartPoint {
  date: string;
  value: number;
}

const STOCKS = [
  { symbol: 'AAPL', name: 'Apple Inc.', basePrice: 175 },
  { symbol: 'MSFT', name: 'Microsoft Corp.', basePrice: 400 },
  { symbol: 'GOOGL', name: 'Alphabet Inc.', basePrice: 140 },
  { symbol: 'AMZN', name: 'Amazon.com Inc.', basePrice: 170 },
  { symbol: 'TSLA', name: 'Tesla Inc.', basePrice: 200 },
  { symbol: 'NVDA', name: 'NVIDIA Corp.', basePrice: 900 },
  { symbol: 'META', name: 'Meta Platforms', basePrice: 480 },
  { symbol: 'SPY', name: 'SPDR S&P 500', basePrice: 510 },
  { symbol: 'BTC', name: 'Bitcoin', basePrice: 65000 },
  { symbol: 'ETH', name: 'Ethereum', basePrice: 3500 },
];

// Simulate random fluctuation
const fluctuate = (price: number, volatility: number = 0.02) => {
  const change = price * volatility * (Math.random() - 0.5);
  return price + change;
};

export const getQuote = async (symbol: string): Promise<StockQuote> => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 300));
  
  const stock = STOCKS.find(s => s.symbol === symbol) || { symbol, name: symbol, basePrice: 100 };
  const currentPrice = fluctuate(stock.basePrice);
  const change = currentPrice - stock.basePrice;
  
  return {
    symbol: stock.symbol,
    name: stock.name,
    price: parseFloat(currentPrice.toFixed(2)),
    change: parseFloat(change.toFixed(2)),
    changePercent: parseFloat(((change / stock.basePrice) * 100).toFixed(2)),
    volume: Math.floor(Math.random() * 10000000),
    marketCap: `${(Math.random() * 2 + 0.5).toFixed(1)}T`
  };
};

export const getMarketMovers = async (): Promise<StockQuote[]> => {
  await new Promise(resolve => setTimeout(resolve, 500));
  return Promise.all(STOCKS.map(s => getQuote(s.symbol)));
};

export const getChartData = async (symbol: string, interval: string): Promise<ChartPoint[]> => {
  await new Promise(resolve => setTimeout(resolve, 600));
  
  const days = interval === '1W' ? 7 : interval === '1M' ? 30 : interval === '1Y' ? 365 : 1;
  const points: ChartPoint[] = [];
  const stock = STOCKS.find(s => s.symbol === symbol) || { basePrice: 100 };
  
  let price = stock.basePrice * 0.8; // Start lower to show growth usually
  
  for (let i = days; i >= 0; i--) {
    price = fluctuate(price, 0.05);
    points.push({
      date: format(subDays(new Date(), i), 'MMM dd'),
      value: parseFloat(price.toFixed(2))
    });
  }
  
  return points;
};

export const searchStocks = async (query: string): Promise<StockQuote[]> => {
  await new Promise(resolve => setTimeout(resolve, 200));
  const matches = STOCKS.filter(s => 
    s.symbol.toLowerCase().includes(query.toLowerCase()) || 
    s.name.toLowerCase().includes(query.toLowerCase())
  );
  
  // Convert to full StockQuote objects
  return Promise.all(matches.map(s => getQuote(s.symbol)));
};
