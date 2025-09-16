import yahooFinance from 'yahoo-finance2';

export interface StockQuote {
  symbol: string;
  regularMarketPrice?: number;
  regularMarketChangePercent?: number;
  currency?: string;
  marketState?: string;
  longName?: string;
  shortName?: string;
  regularMarketTime?: Date;
  regularMarketDayHigh?: number;
  regularMarketDayLow?: number;
  regularMarketVolume?: number;
  averageDailyVolume3Month?: number;
  marketCap?: number;
  fiftyTwoWeekHigh?: number;
  fiftyTwoWeekLow?: number;
  trailingPE?: number;
}

export interface SearchResult {
  symbol: string;
  name: string;
  exch: string;
  type: string;
  exchDisp: string;
  typeDisp: string;
}

class YahooFinanceService {
  private cache = new Map<string, { data: StockQuote; timestamp: number }>();
  private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

  async getQuote(symbol: string): Promise<StockQuote | null> {
    try {
      // Check cache first
      const cached = this.cache.get(symbol.toUpperCase());
      if (cached && Date.now() - cached.timestamp < this.CACHE_DURATION) {
        return cached.data;
      }

      const result = await yahooFinance.quote(symbol.toUpperCase());
      
      if (!result) {
        return null;
      }

      const quote: StockQuote = {
        symbol: result.symbol || symbol.toUpperCase(),
        regularMarketPrice: result.regularMarketPrice,
        regularMarketChangePercent: result.regularMarketChangePercent,
        currency: result.currency,
        marketState: result.marketState,
        longName: result.longName,
        shortName: result.shortName,
        regularMarketTime: result.regularMarketTime,
        regularMarketDayHigh: result.regularMarketDayHigh,
        regularMarketDayLow: result.regularMarketDayLow,
        regularMarketVolume: result.regularMarketVolume,
        averageDailyVolume3Month: result.averageDailyVolume3Month,
        marketCap: result.marketCap,
        fiftyTwoWeekHigh: result.fiftyTwoWeekHigh,
        fiftyTwoWeekLow: result.fiftyTwoWeekLow,
        trailingPE: result.trailingPE,
      };

      // Cache the result
      this.cache.set(symbol.toUpperCase(), { data: quote, timestamp: Date.now() });

      return quote;
    } catch (error) {
      console.error(`Error fetching quote for ${symbol}:`, error);
      return null;
    }
  }

  async searchSymbols(query: string): Promise<SearchResult[]> {
    try {
      if (!query || query.length < 1) {
        return [];
      }

      const results = await yahooFinance.search(query, {
        quotesCount: 8,
        enableFuzzyQuery: false
      });

      if (!results?.quotes) {
        return [];
      }

      return results.quotes
        .filter((quote: any) => quote.typeDisp === 'Equity' || quote.quoteType === 'EQUITY') // Only return stocks
        .map((quote: any) => ({
          symbol: quote.symbol || '',
          name: quote.longname || quote.shortname || quote.name || quote.symbol || '',
          exch: quote.exchange || quote.exchDisp || '',
          type: quote.quoteType || 'EQUITY',
          exchDisp: quote.exchDisp || quote.exchange || '',
          typeDisp: quote.typeDisp || 'Equity'
        }))
        .slice(0, 5); // Limit to 5 results
    } catch (error) {
      console.error('Error searching symbols:', error);
      return [];
    }
  }

  async getMultipleQuotes(symbols: string[]): Promise<Record<string, StockQuote | null>> {
    const results: Record<string, StockQuote | null> = {};
    
    // Process symbols in parallel but with some delay to avoid rate limiting
    const promises = symbols.map((symbol, index) => 
      new Promise<void>(resolve => 
        setTimeout(async () => {
          results[symbol] = await this.getQuote(symbol);
          resolve();
        }, index * 100) // 100ms delay between requests
      )
    );

    await Promise.all(promises);
    return results;
  }

  clearCache(): void {
    this.cache.clear();
  }

  getCacheInfo(): { size: number; entries: string[] } {
    return {
      size: this.cache.size,
      entries: Array.from(this.cache.keys())
    };
  }
}

export const yahooFinanceService = new YahooFinanceService();