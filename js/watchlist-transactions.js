// Watchlist and Transactions Manager
class WatchlistTransactionsManager {
    constructor() {
        this.watchlist = [];
        this.transactions = [];
        this.init();
    }

    init() {
        this.loadData();
        this.setupEventListeners();
        this.renderWatchlist();
        this.renderTransactions();
    }

    setupEventListeners() {
        // Watchlist symbol input enter key
        const watchlistSymbol = document.getElementById('watchlist-symbol');
        if (watchlistSymbol) {
            watchlistSymbol.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.addToWatchlist();
                }
            });
        }

        // Transaction filter
        const transactionFilter = document.getElementById('transaction-filter');
        if (transactionFilter) {
            transactionFilter.addEventListener('change', (e) => {
                this.filterTransactions(e.target.value);
            });
        }
    }

    loadData() {
        const storedWatchlist = localStorage.getItem('watchlist');
        if (storedWatchlist) {
            this.watchlist = JSON.parse(storedWatchlist);
        }

        const storedTransactions = localStorage.getItem('transactions');
        if (storedTransactions) {
            this.transactions = JSON.parse(storedTransactions);
        }
    }

    saveData() {
        localStorage.setItem('watchlist', JSON.stringify(this.watchlist));
        localStorage.setItem('transactions', JSON.stringify(this.transactions));
    }

    async addToWatchlist() {
        const symbolInput = document.getElementById('watchlist-symbol');
        const symbol = symbolInput.value.trim().toUpperCase();
        
        if (!symbol) {
            alert('Please enter a valid symbol');
            return;
        }

        // Check if already in watchlist
        if (this.watchlist.find(item => item.symbol === symbol)) {
            alert('Symbol already in watchlist');
            symbolInput.value = '';
            return;
        }

        const watchlistItem = {
            id: Date.now(),
            symbol: symbol,
            dateAdded: new Date().toISOString()
        };

        this.watchlist.push(watchlistItem);
        this.saveData();
        symbolInput.value = '';
        this.renderWatchlist();
    }

    removeFromWatchlist(id) {
        this.watchlist = this.watchlist.filter(item => item.id !== id);
        this.saveData();
        this.renderWatchlist();
    }

    async renderWatchlist() {
        const watchlistTable = document.getElementById('watchlist-table');
        const noWatchlist = document.getElementById('no-watchlist');
        
        if (!watchlistTable) return;

        watchlistTable.innerHTML = '';

        if (this.watchlist.length === 0) {
            noWatchlist.style.display = 'block';
            return;
        }

        noWatchlist.style.display = 'none';

        for (const item of this.watchlist) {
            try {
                const priceData = await window.priceService.fetchPrice(item.symbol);
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>
                        <strong>${item.symbol}</strong>
                        ${priceData.isMock ? '<small class="text-muted">(Demo)</small>' : ''}
                    </td>
                    <td>$${priceData.current.toFixed(2)}</td>
                    <td class="${priceData.change >= 0 ? 'text-success' : 'text-danger'}">
                        ${priceData.change >= 0 ? '+' : ''}$${priceData.change.toFixed(2)}
                    </td>
                    <td class="${priceData.changePercent >= 0 ? 'text-success' : 'text-danger'}">
                        ${priceData.changePercent >= 0 ? '+' : ''}${priceData.changePercent.toFixed(2)}%
                    </td>
                    <td>1.2M</td>
                    <td>
                        <button class="btn btn-sm btn-outline-primary me-1" onclick="window.watchlistTransactionsManager.addToPortfolioFromWatchlist('${item.symbol}')">
                            <i class="fas fa-plus"></i> Add
                        </button>
                        <button class="btn btn-sm btn-outline-danger" onclick="window.watchlistTransactionsManager.removeFromWatchlist(${item.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                `;
                watchlistTable.appendChild(row);
            } catch (error) {
                console.error('Error rendering watchlist item:', item.symbol, error);
            }
        }
    }

    addToPortfolioFromWatchlist(symbol) {
        // Pre-fill the add asset form
        document.getElementById('asset-symbol').value = symbol;
        document.getElementById('asset-type').value = 'stock';
        
        // Show dashboard section
        showSection('dashboard-section');
        
        // Focus on quantity field
        document.getElementById('asset-quantity').focus();
        
        alert(`${symbol} symbol added to the form. Please enter quantity and purchase price.`);
    }

    addTransaction(type, symbol, quantity, price) {
        const transaction = {
            id: Date.now(),
            date: new Date().toISOString(),
            type: type,
            symbol: symbol,
            quantity: quantity,
            price: price,
            totalValue: quantity * price
        };

        this.transactions.push(transaction);
        this.saveData();
        this.renderTransactions();
    }

    renderTransactions() {
        const transactionsTable = document.getElementById('transactions-table');
        const noTransactions = document.getElementById('no-transactions');
        
        if (!transactionsTable) return;

        transactionsTable.innerHTML = '';

        if (this.transactions.length === 0) {
            noTransactions.style.display = 'block';
            return;
        }

        noTransactions.style.display = 'none';

        // Sort transactions by date (newest first)
        const sortedTransactions = [...this.transactions].sort((a, b) => new Date(b.date) - new Date(a.date));

        sortedTransactions.forEach(transaction => {
            const row = document.createElement('tr');
            const date = new Date(transaction.date);
            const formattedDate = date.toLocaleDateString();
            
            row.innerHTML = `
                <td>${formattedDate}</td>
                <td>
                    <span class="badge ${transaction.type === 'buy' ? 'bg-success' : 'bg-danger'}">
                        ${transaction.type.toUpperCase()}
                    </span>
                </td>
                <td><strong>${transaction.symbol}</strong></td>
                <td>${transaction.quantity}</td>
                <td>$${transaction.price.toFixed(2)}</td>
                <td>$${transaction.totalValue.toFixed(2)}</td>
            `;
            transactionsTable.appendChild(row);
        });
    }

    filterTransactions(filter) {
        const transactionsTable = document.getElementById('transactions-table');
        if (!transactionsTable) return;

        transactionsTable.innerHTML = '';

        let filteredTransactions = [...this.transactions];

        if (filter !== 'all') {
            filteredTransactions = this.transactions.filter(t => t.type === filter);
        }

        if (filteredTransactions.length === 0) {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td colspan="6" class="text-center text-muted">
                    No ${filter === 'all' ? '' : filter} transactions found
                </td>
            `;
            transactionsTable.appendChild(row);
            return;
        }

        // Sort transactions by date (newest first)
        const sortedTransactions = filteredTransactions.sort((a, b) => new Date(b.date) - new Date(a.date));

        sortedTransactions.forEach(transaction => {
            const row = document.createElement('tr');
            const date = new Date(transaction.date);
            const formattedDate = date.toLocaleDateString();
            
            row.innerHTML = `
                <td>${formattedDate}</td>
                <td>
                    <span class="badge ${transaction.type === 'buy' ? 'bg-success' : 'bg-danger'}">
                        ${transaction.type.toUpperCase()}
                    </span>
                </td>
                <td><strong>${transaction.symbol}</strong></td>
                <td>${transaction.quantity}</td>
                <td>$${transaction.price.toFixed(2)}</td>
                <td>$${transaction.totalValue.toFixed(2)}</td>
            `;
            transactionsTable.appendChild(row);
        });
    }

    // Auto-refresh watchlist prices
    async updateWatchlistPrices() {
        if (this.watchlist.length === 0) return;
        
        try {
            const symbols = this.watchlist.map(item => item.symbol);
            const prices = await window.priceService.fetchMultiplePrices(symbols);
            
            // Update watchlist display
            this.renderWatchlist();
        } catch (error) {
            console.error('Error updating watchlist prices:', error);
        }
    }
}

// Global functions for HTML onclick events
window.addToWatchlist = function() {
    if (window.watchlistTransactionsManager) {
        window.watchlistTransactionsManager.addToWatchlist();
    }
};

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.watchlistTransactionsManager = new WatchlistTransactionsManager();
    
    // Auto-refresh watchlist every 30 seconds
    setInterval(() => {
        if (window.watchlistTransactionsManager) {
            window.watchlistTransactionsManager.updateWatchlistPrices();
        }
    }, 30000);
});
