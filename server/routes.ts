import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

const ALPHA_VANTAGE_BASE = 'https://www.alphavantage.co/query';
const FINNHUB_BASE = 'https://finnhub.io/api/v1';

// In-memory cache to reduce API calls and improve performance
const cache = new Map<string, { data: any; timestamp: number }>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes cache

function getCached(key: string) {
  const cached = cache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data;
  }
  return null;
}

function setCache(key: string, data: any) {
  cache.set(key, { data, timestamp: Date.now() });
}

function getAlphaVantageApiKey(): string | undefined {
  return process.env.ALPHA_VANTAGE_API_KEY;
}

function getFinnhubApiKey(): string | undefined {
  return process.env.FINNHUB_API_KEY;
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // API status endpoint - tells frontend which APIs are available
  app.get("/api/status", (req, res) => {
    res.json({
      alphaVantage: !!getAlphaVantageApiKey(),
      finnhub: !!getFinnhubApiKey(),
      timestamp: new Date().toISOString()
    });
  });

  // Alpha Vantage: Proxy endpoint for stock quotes with caching
  app.get("/api/alphavantage/quote/:symbol", async (req, res) => {
    const { symbol } = req.params;
    const apiKey = getAlphaVantageApiKey();

    if (!apiKey) {
      return res.status(503).json({ error: "Alpha Vantage API key not configured" });
    }

    const cacheKey = `av:quote:${symbol}`;
    const cached = getCached(cacheKey);
    if (cached) {
      return res.json({ ...cached, cached: true });
    }

    try {
      const response = await fetch(
        `${ALPHA_VANTAGE_BASE}?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${apiKey}`
      );
      const data = await response.json();
      
      if (data['Error Message'] || data['Note']) {
        return res.status(429).json({ 
          error: data['Note'] || data['Error Message'] || 'API Error' 
        });
      }

      setCache(cacheKey, data);
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch quote" });
    }
  });

  // Alpha Vantage: Proxy endpoint for historical chart data
  app.get("/api/alphavantage/chart/:symbol", async (req, res) => {
    const { symbol } = req.params;
    const apiKey = getAlphaVantageApiKey();

    if (!apiKey) {
      return res.status(503).json({ error: "Alpha Vantage API key not configured" });
    }

    const cacheKey = `av:chart:${symbol}`;
    const cached = getCached(cacheKey);
    if (cached) {
      return res.json({ ...cached, cached: true });
    }

    try {
      const response = await fetch(
        `${ALPHA_VANTAGE_BASE}?function=TIME_SERIES_DAILY&symbol=${symbol}&apikey=${apiKey}`
      );
      const data = await response.json();

      if (data['Error Message'] || data['Note']) {
        return res.status(429).json({ 
          error: data['Note'] || data['Error Message'] || 'API Error' 
        });
      }

      setCache(cacheKey, data);
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch chart data" });
    }
  });

  // Alpha Vantage: Symbol search endpoint
  app.get("/api/alphavantage/search", async (req, res) => {
    const { keywords } = req.query;
    const apiKey = getAlphaVantageApiKey();

    if (!apiKey) {
      return res.status(503).json({ error: "Alpha Vantage API key not configured" });
    }

    if (!keywords) {
      return res.status(400).json({ error: "Keywords required" });
    }

    const cacheKey = `av:search:${keywords}`;
    const cached = getCached(cacheKey);
    if (cached) {
      return res.json({ ...cached, cached: true });
    }

    try {
      const response = await fetch(
        `${ALPHA_VANTAGE_BASE}?function=SYMBOL_SEARCH&keywords=${keywords}&apikey=${apiKey}`
      );
      const data = await response.json();

      setCache(cacheKey, data);
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to search symbols" });
    }
  });

  // Finnhub: Stock quote endpoint
  app.get("/api/finnhub/quote/:symbol", async (req, res) => {
    const { symbol } = req.params;
    const apiKey = getFinnhubApiKey();

    if (!apiKey) {
      return res.status(503).json({ error: "Finnhub API key not configured" });
    }

    const cacheKey = `fh:quote:${symbol}`;
    const cached = getCached(cacheKey);
    if (cached) {
      return res.json({ ...cached, cached: true });
    }

    try {
      const response = await fetch(
        `${FINNHUB_BASE}/quote?symbol=${symbol}&token=${apiKey}`
      );
      const data = await response.json();
      
      if (data.error) {
        return res.status(400).json({ error: data.error });
      }

      setCache(cacheKey, data);
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch quote from Finnhub" });
    }
  });

  // Finnhub: Company profile endpoint
  app.get("/api/finnhub/profile/:symbol", async (req, res) => {
    const { symbol } = req.params;
    const apiKey = getFinnhubApiKey();

    if (!apiKey) {
      return res.status(503).json({ error: "Finnhub API key not configured" });
    }

    const cacheKey = `fh:profile:${symbol}`;
    const cached = getCached(cacheKey);
    if (cached) {
      return res.json({ ...cached, cached: true });
    }

    try {
      const response = await fetch(
        `${FINNHUB_BASE}/stock/profile2?symbol=${symbol}&token=${apiKey}`
      );
      const data = await response.json();

      setCache(cacheKey, data);
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch company profile" });
    }
  });

  // Finnhub: Stock candles (chart data)
  app.get("/api/finnhub/candles/:symbol", async (req, res) => {
    const { symbol } = req.params;
    const { resolution = 'D', from, to } = req.query;
    const apiKey = getFinnhubApiKey();

    if (!apiKey) {
      return res.status(503).json({ error: "Finnhub API key not configured" });
    }

    const now = Math.floor(Date.now() / 1000);
    const fromTime = from || (now - 30 * 24 * 60 * 60); // Default: 30 days ago
    const toTime = to || now;

    const cacheKey = `fh:candles:${symbol}:${resolution}:${fromTime}:${toTime}`;
    const cached = getCached(cacheKey);
    if (cached) {
      return res.json({ ...cached, cached: true });
    }

    try {
      const response = await fetch(
        `${FINNHUB_BASE}/stock/candle?symbol=${symbol}&resolution=${resolution}&from=${fromTime}&to=${toTime}&token=${apiKey}`
      );
      const data = await response.json();

      if (data.s === 'no_data') {
        return res.json({ data: [], message: 'No data available' });
      }

      setCache(cacheKey, data);
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch candle data" });
    }
  });

  // Finnhub: Symbol search
  app.get("/api/finnhub/search", async (req, res) => {
    const { q } = req.query;
    const apiKey = getFinnhubApiKey();

    if (!apiKey) {
      return res.status(503).json({ error: "Finnhub API key not configured" });
    }

    if (!q) {
      return res.status(400).json({ error: "Query parameter 'q' required" });
    }

    const cacheKey = `fh:search:${q}`;
    const cached = getCached(cacheKey);
    if (cached) {
      return res.json({ ...cached, cached: true });
    }

    try {
      const response = await fetch(
        `${FINNHUB_BASE}/search?q=${q}&token=${apiKey}`
      );
      const data = await response.json();

      setCache(cacheKey, data);
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to search symbols" });
    }
  });

  // Finnhub: Market news
  app.get("/api/finnhub/news", async (req, res) => {
    const { category = 'general' } = req.query;
    const apiKey = getFinnhubApiKey();

    if (!apiKey) {
      return res.status(503).json({ error: "Finnhub API key not configured" });
    }

    const cacheKey = `fh:news:${category}`;
    const cached = getCached(cacheKey);
    if (cached) {
      return res.json({ ...cached, cached: true });
    }

    try {
      const response = await fetch(
        `${FINNHUB_BASE}/news?category=${category}&token=${apiKey}`
      );
      const data = await response.json();

      setCache(cacheKey, data);
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch news" });
    }
  });

  // Legacy endpoints for backward compatibility (redirect to Alpha Vantage)
  app.get("/api/quote/:symbol", async (req, res) => {
    const { symbol } = req.params;
    const apiKey = getAlphaVantageApiKey();

    if (!apiKey) {
      return res.status(503).json({ error: "Alpha Vantage API key not configured" });
    }

    const cacheKey = `av:quote:${symbol}`;
    const cached = getCached(cacheKey);
    if (cached) {
      return res.json({ ...cached, cached: true });
    }

    try {
      const response = await fetch(
        `${ALPHA_VANTAGE_BASE}?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${apiKey}`
      );
      const data = await response.json();
      
      if (data['Error Message'] || data['Note']) {
        return res.status(429).json({ 
          error: data['Note'] || data['Error Message'] || 'API Error' 
        });
      }

      setCache(cacheKey, data);
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch quote" });
    }
  });

  app.get("/api/chart/:symbol", async (req, res) => {
    const { symbol } = req.params;
    const apiKey = getAlphaVantageApiKey();

    if (!apiKey) {
      return res.status(503).json({ error: "Alpha Vantage API key not configured" });
    }

    const cacheKey = `av:chart:${symbol}`;
    const cached = getCached(cacheKey);
    if (cached) {
      return res.json({ ...cached, cached: true });
    }

    try {
      const response = await fetch(
        `${ALPHA_VANTAGE_BASE}?function=TIME_SERIES_DAILY&symbol=${symbol}&apikey=${apiKey}`
      );
      const data = await response.json();

      if (data['Error Message'] || data['Note']) {
        return res.status(429).json({ 
          error: data['Note'] || data['Error Message'] || 'API Error' 
        });
      }

      setCache(cacheKey, data);
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch chart data" });
    }
  });

  app.get("/api/search", async (req, res) => {
    const { keywords } = req.query;
    const apiKey = getAlphaVantageApiKey();

    if (!apiKey) {
      return res.status(503).json({ error: "Alpha Vantage API key not configured" });
    }

    if (!keywords) {
      return res.status(400).json({ error: "Keywords required" });
    }

    const cacheKey = `av:search:${keywords}`;
    const cached = getCached(cacheKey);
    if (cached) {
      return res.json({ ...cached, cached: true });
    }

    try {
      const response = await fetch(
        `${ALPHA_VANTAGE_BASE}?function=SYMBOL_SEARCH&keywords=${keywords}&apikey=${apiKey}`
      );
      const data = await response.json();

      setCache(cacheKey, data);
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to search symbols" });
    }
  });

  // Health check and cache stats
  app.get("/api/health", (req, res) => {
    res.json({ 
      status: "ok", 
      timestamp: new Date().toISOString(),
      apis: {
        alphaVantage: !!getAlphaVantageApiKey(),
        finnhub: !!getFinnhubApiKey()
      },
      cache: {
        size: cache.size,
        ttl_minutes: CACHE_TTL / 60000
      }
    });
  });

  return httpServer;
}
