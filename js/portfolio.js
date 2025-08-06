// Enhanced PortfolioManager JavaScript Class
class PortfolioManager {
    constructor() {
        this.portfolio = [];
        this.elements = {
            portfolioTable: document.getElementById('portfolio-table'),
            noAssetsMessage: document.getElementById('no-assets'),
            totalPortfolioValue: document.getElementById('total-portfolio-value'),
            totalGain: document.getElementById('total-gain'),
            totalInvested: document.getElementById('total-invested'),
            dayChange: document.getElementById('day-change'),
            addAssetForm: document.getElementById('add-asset-form'),
            refreshButton: document.getElementById('refresh-prices')
        };

        this.init();
    }

    init() {
        this.loadPortfolio();
        this.setupEventListeners();
        this.renderPortfolio();

        // Initial price update
        setTimeout(() => this.updateAllPrices(), 1000);
        
        // Auto-refresh every 30 seconds
        setInterval(() => this.updateAllPrices(), 30000);
    }

    setupEventListeners() {
        this.elements.addAssetForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.addAsset();
        });

        this.elements.refreshButton.addEventListener('click', () => {
            this.updateAllPrices(true);
        });

        // Theme toggle
        const themeToggle = document.getElementById('theme-toggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', () => {
                document.body.classList.toggle('dark-mode');
                document.body.classList.toggle('light-mode');
                const icon = document.getElementById('theme-icon');
                icon.classList.toggle('fa-moon');
                icon.classList.toggle('fa-sun');
            });
        }
    }

    loadPortfolio() {
        const stored = localStorage.getItem('portfolio');
        if (stored) {
            this.portfolio = JSON.parse(stored);
        }
    }

    savePortfolio() {
        localStorage.setItem('portfolio', JSON.stringify(this.portfolio));
    }

    addAsset() {
        const asset = {
            id: Date.now(),
            symbol: document.getElementById('asset-symbol').value.toUpperCase(),
            type: document.getElementById('asset-type').value,
            quantity: parseFloat(document.getElementById('asset-quantity').value),
            purchasePrice: parseFloat(document.getElementById('asset-purchase-price').value),
            dateAdded: new Date().toISOString()
        };

        if (!asset.symbol || !asset.type || isNaN(asset.quantity) || isNaN(asset.purchasePrice)) {
            alert('Please fill in all fields correctly.');
            return;
        }

        this.portfolio.push(asset);
        this.savePortfolio();
        this.renderPortfolio();
        this.elements.addAssetForm.reset();

        // Add transaction record
        if (window.watchlistTransactionsManager) {
            window.watchlistTransactionsManager.addTransaction('buy', asset.symbol, asset.quantity, asset.purchasePrice);
        }

        this.updateAssetPrice(asset);
    }

    removeAsset(id) {
        const asset = this.portfolio.find(a => a.id === id);
        if (asset && window.watchlistTransactionsManager) {
            // Add sell transaction record
            window.watchlistTransactionsManager.addTransaction('sell', asset.symbol, asset.quantity, asset.purchasePrice);
        }
        
        this.portfolio = this.portfolio.filter(asset => asset.id !== id);
        this.savePortfolio();
        this.renderPortfolio();
    }

    async renderPortfolio() {
        this.elements.portfolioTable.innerHTML = '';

        if (this.portfolio.length === 0) {
            this.elements.noAssetsMessage.style.display = 'block';
            this.updateSummary(0, 0, 0);
            return;
        }

        this.elements.noAssetsMessage.style.display = 'none';
        this.showLoadingState();

        for (const asset of this.portfolio) {
            await this.renderAssetRow(asset);
        }

        this.updateSummary();
    }

    async renderAssetRow(asset) {
        try {
            const priceData = await window.priceService.fetchPrice(asset.symbol);
            const currentPrice = priceData.current;
            const currentValue = currentPrice * asset.quantity;
            const investedValue = asset.purchasePrice * asset.quantity;
            const gain = currentValue - investedValue;
            const percentChange = ((currentPrice - asset.purchasePrice) / asset.purchasePrice) * 100;

            const row = document.createElement('tr');
            row.innerHTML = `
                <td>
                    <strong>${asset.symbol}</strong>
                    ${priceData.isMock ? '<small class="text-muted">(Demo)</small>' : ''}
                </td>
                <td>
                    <span class="badge asset-type-${asset.type}">${this.formatAssetType(asset.type)}</span>
                </td>
                <td>${asset.quantity}</td>
                <td>$${asset.purchasePrice.toFixed(2)}</td>
                <td class="current-price" data-symbol="${asset.symbol}">
                    $${currentPrice.toFixed(2)}
                    <small class="d-block ${priceData.changePercent >= 0 ? 'text-success' : 'text-danger'}">
                        ${priceData.changePercent >= 0 ? '+' : ''}${priceData.changePercent.toFixed(2)}%
                    </small>
                </td>
                <td>$${currentValue.toFixed(2)}</td>
                <td class="${gain >= 0 ? 'gain-positive' : 'gain-negative'}">
                    ${gain >= 0 ? '+' : ''}$${gain.toFixed(2)}
                </td>
                <td class="${percentChange >= 0 ? 'gain-positive' : 'gain-negative'}">
                    ${percentChange >= 0 ? '+' : ''}${percentChange.toFixed(2)}%
                </td>
                <td>
                    <button class="btn btn-sm btn-danger" onclick="window.portfolioManager.removeAsset(${asset.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;

            this.elements.portfolioTable.appendChild(row);
        } catch (error) {
            console.error('Error rendering asset row:', error);
        }
    }

    showLoadingState() {
        const loadingRow = document.createElement('tr');
        loadingRow.innerHTML = `
            <td colspan="9" class="text-center py-4">
                <div class="loading-spinner me-2"></div>
                Loading real-time prices...
            </td>
        `;
        this.elements.portfolioTable.appendChild(loadingRow);
    }

    async updateAllPrices(showNotification = false) {
        if (this.portfolio.length === 0) return;

        if (showNotification) {
            this.showRefreshNotification();
            window.priceService.clearCache();
        }

        const symbols = this.portfolio.map(asset => asset.symbol);

        try {
            const prices = await window.priceService.fetchMultiplePrices(symbols);
            for (const [symbol, priceData] of Object.entries(prices)) {
                this.updatePriceDisplay(symbol, priceData);
            }
            this.updateSummary();
        } catch (error) {
            console.error('Error updating prices:', error);
        }
    }

    updatePriceDisplay(symbol, priceData) {
        const priceCell = document.querySelector(`[data-symbol="${symbol}"]`);
        if (priceCell) {
            const oldPrice = parseFloat(priceCell.textContent.replace('$', ''));
            const newPrice = priceData.current;

            priceCell.innerHTML = `
                $${newPrice.toFixed(2)}
                <small class="d-block ${priceData.changePercent >= 0 ? 'text-success' : 'text-danger'}">
                    ${priceData.changePercent >= 0 ? '+' : ''}${priceData.changePercent.toFixed(2)}%
                </small>
            `;

            if (newPrice > oldPrice) {
                priceCell.classList.add('price-up');
            } else if (newPrice < oldPrice) {
                priceCell.classList.add('price-down');
            }

            setTimeout(() => {
                priceCell.classList.remove('price-up', 'price-down');
            }, 1000);
        }
    }

    async updateAssetPrice(asset) {
        try {
            const priceData = await window.priceService.fetchPrice(asset.symbol);
            this.updatePriceDisplay(asset.symbol, priceData);
            this.updateSummary();
        } catch (error) {
            console.error('Error updating asset price:', error);
        }
    }

    async updateSummary() {
        let totalValue = 0;
        let totalInvested = 0;
        let totalGain = 0;

        for (const asset of this.portfolio) {
            try {
                const priceData = await window.priceService.fetchPrice(asset.symbol);
                const currentValue = priceData.current * asset.quantity;
                const investedValue = asset.purchasePrice * asset.quantity;

                totalValue += currentValue;
                totalInvested += investedValue;
                totalGain += (currentValue - investedValue);
            } catch (error) {
                console.error('Error calculating summary for asset:', asset.symbol, error);
            }
        }

        this.elements.totalPortfolioValue.textContent = totalValue.toFixed(2);
        this.elements.totalInvested.textContent = totalInvested.toFixed(2);
        this.elements.totalGain.textContent = `${totalGain >= 0 ? '+' : ''}$${totalGain.toFixed(2)}`;
        this.elements.totalGain.className = `summary-value ${totalGain >= 0 ? 'text-success' : 'text-danger'}`;

        const dayChange = totalGain * 0.1; // Mock day change
        this.elements.dayChange.textContent = `${dayChange >= 0 ? '+' : ''}$${dayChange.toFixed(2)}`;
        this.elements.dayChange.className = `summary-value ${dayChange >= 0 ? 'text-success' : 'text-danger'}`;
    }

    showRefreshNotification() {
        const button = this.elements.refreshButton;
        const originalText = button.innerHTML;

        button.innerHTML = '<i class="fas fa-spinner fa-spin me-1"></i>Refreshing...';
        button.disabled = true;

        setTimeout(() => {
            button.innerHTML = originalText;
            button.disabled = false;
        }, 2000);
    }

    formatAssetType(type) {
        const types = {
            'stock': 'Stock',
            'mutual-fund': 'Mutual Fund',
            'crypto': 'Crypto',
            'bond': 'Bond'
        };
        return types[type] || type;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.portfolioManager = new PortfolioManager();
});
