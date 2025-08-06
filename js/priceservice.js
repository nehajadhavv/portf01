// Real-time price service for fetching stock prices
class PriceService {
    constructor() {
        this.cache = new Map();
        this.lastUpdateTime = new Map();
        this.updateInterval = 60000; // 1 minute
        this.maxRetries = 3;
        
        // Free APIs (no key required)
        this.apis = [
            {
                name: 'Yahoo Finance (via proxy)',
                url: 'https://query1.finance.yahoo.com/v8/finance/chart/',
                format: 'yahoo'
            },
            {
                name: 'Finnhub (free tier)',
                url: 'https://finnhub.io/api/v1/quote',
                format: 'finnhub',
                key: 'demo' // Use demo key for testing
            }
        ];
        
        this.currentApiIndex = 0;
        this.initializeAutoUpdate();
    }

    // Fetch real-time price for a symbol
    async fetchPrice(symbol) {
        try {
            // Check cache first (avoid API rate limits)
            const cachedPrice = this.getCachedPrice(symbol);
            if (cachedPrice) {
                return cachedPrice;
            }

            let price = null;
            let retries = 0;

            while (price === null && retries < this.maxRetries) {
                try {
                    const api = this.apis[this.currentApiIndex];
                    
                    if (api.format === 'yahoo') {
                        price = await this.fetchFromYahoo(symbol);
                    } else if (api.format === 'finnhub') {
                        price = await this.fetchFromFinnhub(symbol);
                    }

                    if (price !== null) {
                        this.cachePrice(symbol, price);
                        return price;
                    }
                } catch (error) {
                    console.warn(`Error fetching from ${this.apis[this.currentApiIndex].name}:`, error);
                }

                // Try next API
                this.currentApiIndex = (this.currentApiIndex + 1) % this.apis.length;
                retries++;
            }

            // If all APIs fail, return mock price with small random variation
            return this.generateMockPrice(symbol);

        } catch (error) {
            console.error('Error fetching price for', symbol, error);
            return this.generateMockPrice(symbol);
        }
    }

    // Fetch from Yahoo Finance
    async fetchFromYahoo(symbol) {
        try {
            const response = await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${symbol}`, {
                method: 'GET',
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
                }
            });

            if (!response.ok) throw new Error('Yahoo API request failed');

            const data = await response.json();
            const result = data.chart.result[0];
            
            if (result && result.meta && result.meta.regularMarketPrice) {
                return {
                    current: result.meta.regularMarketPrice,
                    change: result.meta.regularMarketPrice - result.meta.previousClose,
                    changePercent: ((result.meta.regularMarketPrice - result.meta.previousClose) / result.meta.previousClose) * 100,
                    timestamp: Date.now()
                };
            }
            return null;
        } catch (error) {
            console.error('Yahoo API error:', error);
            return null;
        }
    }

    // Fetch from Finnhub
    async fetchFromFinnhub(symbol) {
        try {
            const response = await fetch(`https://finnhub.io/api/v1/quote?symbol=${symbol}&token=demo`);
            
            if (!response.ok) throw new Error('Finnhub API request failed');

            const data = await response.json();
            
            if (data.c && data.pc) {
                return {
                    current: data.c,
                    change: data.d,
                    changePercent: data.dp,
                    timestamp: Date.now()
                };
            }
            return null;
        } catch (error) {
            console.error('Finnhub API error:', error);
            return null;
        }
    }

    // Generate mock price with realistic variations
    generateMockPrice(symbol) {
        const basePrice = this.getBasePriceForSymbol(symbol);
        const variation = (Math.random() - 0.5) * 0.1; // ±5% variation
        const currentPrice = basePrice * (1 + variation);
        const change = currentPrice - basePrice;
        const changePercent = (change / basePrice) * 100;

        return {
            current: currentPrice,
            change: change,
            changePercent: changePercent,
            timestamp: Date.now(),
            isMock: true
        };
    }

    // Get base price for mock data
    getBasePriceForSymbol(symbol) {
        const mockPrices = {
            'AAPL': 175.00,
            'MSFT': 340.00,
            'GOOGL': 140.00,
            'AMZN': 145.00,
            'TSLA': 250.00,
            'NVDA': 450.00,
            'META': 320.00,
            'BTC': 45000.00,
            'ETH': 2800.00
        };
        
        return mockPrices[symbol.toUpperCase()] || 100.00;
    }

    // Cache management
    getCachedPrice(symbol) {
        const cached = this.cache.get(symbol);
        const lastUpdate = this.lastUpdateTime.get(symbol);
        
        if (cached && lastUpdate && (Date.now() - lastUpdate < this.updateInterval)) {
            return cached;
        }
        
        return null;
    }

    cachePrice(symbol, price) {
        this.cache.set(symbol, price);
        this.lastUpdateTime.set(symbol, Date.now());
    }

    // Batch fetch prices for multiple symbols
    async fetchMultiplePrices(symbols) {
        const promises = symbols.map(symbol => this.fetchPrice(symbol));
        const results = await Promise.allSettled(promises);
        
        const prices = {};
        results.forEach((result, index) => {
            if (result.status === 'fulfilled') {
                prices[symbols[index]] = result.value;
            } else {
                prices[symbols[index]] = this.generateMockPrice(symbols[index]);
            }
        });
        
        return prices;
    }

    // Initialize auto-update functionality
    initializeAutoUpdate() {
        // Update prices every minute
        setInterval(() => {
            if (window.portfolioManager) {
                window.portfolioManager.updateAllPrices();
            }
        }, this.updateInterval);
    }

    // Clear cache
    clearCache() {
        this.cache.clear();
        this.lastUpdateTime.clear();
    }
}

// Initialize price service
window.priceService = new PriceService();
