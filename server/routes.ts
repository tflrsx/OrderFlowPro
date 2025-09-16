import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { yahooFinanceService } from "./services/yahooFinance";

export async function registerRoutes(app: Express): Promise<Server> {
  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "OK" });
  });

  // Yahoo Finance endpoints
  app.get("/api/quote/:symbol", async (req, res) => {
    try {
      const { symbol } = req.params;
      
      if (!symbol) {
        return res.status(400).json({ error: "Symbol is required" });
      }

      const quote = await yahooFinanceService.getQuote(symbol);
      
      if (!quote) {
        return res.status(404).json({ error: `Quote not found for symbol: ${symbol}` });
      }

      res.json(quote);
    } catch (error) {
      console.error("Error fetching quote:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/api/search", async (req, res) => {
    try {
      const { q } = req.query;
      
      if (!q || typeof q !== 'string') {
        return res.status(400).json({ error: "Query parameter 'q' is required" });
      }

      const results = await yahooFinanceService.searchSymbols(q);
      res.json(results);
    } catch (error) {
      console.error("Error searching symbols:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/quotes", async (req, res) => {
    try {
      const { symbols } = req.body;
      
      if (!symbols || !Array.isArray(symbols)) {
        return res.status(400).json({ error: "Symbols array is required" });
      }

      if (symbols.length > 10) {
        return res.status(400).json({ error: "Maximum 10 symbols allowed per request" });
      }

      const quotes = await yahooFinanceService.getMultipleQuotes(symbols);
      res.json(quotes);
    } catch (error) {
      console.error("Error fetching multiple quotes:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Debug endpoint to check cache
  app.get("/api/cache-info", (req, res) => {
    const info = yahooFinanceService.getCacheInfo();
    res.json(info);
  });

  // use storage to perform CRUD operations on the storage interface
  // e.g. storage.insertUser(user) or storage.getUserByUsername(username)

  const httpServer = createServer(app);
  return httpServer;
}
