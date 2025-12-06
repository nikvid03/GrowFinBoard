import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

const ALPHA_VANTAGE_BASE = 'https://www.alphavantage.co/query';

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

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Proxy endpoint for stock quotes with caching
  app.get("/api/quote/:symbol", async (req, res) => {
    const { symbol } = req.params;
    const apiKey = req.query.apiKey as string;

    if (!apiKey) {
      return res.status(400).json({ error: "API key required" });
    }

    const cacheKey = `quote:${symbol}`;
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

  // Proxy endpoint for historical chart data
  app.get("/api/chart/:symbol", async (req, res) => {
    const { symbol } = req.params;
    const apiKey = req.query.apiKey as string;

    if (!apiKey) {
      return res.status(400).json({ error: "API key required" });
    }

    const cacheKey = `chart:${symbol}`;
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

  // Symbol search endpoint
  app.get("/api/search", async (req, res) => {
    const { keywords, apiKey } = req.query;

    if (!apiKey || !keywords) {
      return res.status(400).json({ error: "API key and keywords required" });
    }

    const cacheKey = `search:${keywords}`;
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
      cache: {
        size: cache.size,
        ttl_minutes: CACHE_TTL / 60000
      }
    });
  });

  return httpServer;
}
