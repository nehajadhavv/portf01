// sellAsset.js - Handles selling assets from the portfolio

// Global variables for tracking the sell transaction
let currentSellAsset = null;

/**
 * Opens the sell modal for a specific asset
 * @param {string} symbol - The asset symbol
 * @param {number} availableQuantity - Available quantity to sell
 * @param {number} currentPrice - Current market price
 */
function openSellModal(symbol, availableQuantity, currentPrice) {
    currentSellAsset = {
        symbol: symbol,
        availableQuantity: availableQuantity,
        currentPrice: currentPrice
    };

    // Populate modal fields
    document.getElementById('sell-symbol').value = symbol;
    document.getElementById('available-quantity').value = availableQuantity;
    document.getElementById('sell-price').value = currentPrice.toFixed(2);
    document.getElementById('sell-quantity').value = '';
    
    // Reset summary
    updateSellSummary();
    
    // Show modal
    const modal = new bootstrap.Modal(document.getElementById('sellAssetModal'));
    modal.show();
}

/**
 * Updates the sell transaction summary
 */
function updateSellSummary() {
    const quantity = parseFloat(document.getElementById('sell-quantity').value) || 0;
    const price = parseFloat(document.getElementById('sell-price').value) || 0;
    const totalValue = quantity * price;
    
    // Get original purchase price for P&L calculation
    const originalPurchasePrice = getAssetPurchasePrice(currentSellAsset.symbol);
    const pnl = (price - originalPurchasePrice) * quantity;
    
    // Update summary display
    document.getElementById('summary-quantity').textContent = quantity;
    document.getElementById('summary-price').textContent = price.toFixed(2);
    document.getElementById('summary-total').textContent = totalValue.toFixed(2);
    
    const pnlElement = document.getElementById('summary-pnl');
    pnlElement.textContent = (pnl >= 0 ? '+$' : '-$') + Math.abs(pnl).toFixed(2);
    pnlElement.className = pnl >= 0 ? 'text-success' : 'text-danger';
}

/**
 * Gets the average purchase price for an asset
 * @param {string} symbol - Asset symbol
 * @returns {number} Average purchase price
 */
function getAssetPurchasePrice(symbol) {
    const portfolio = JSON.parse(localStorage.getItem('portfolio') || '[]');
    const asset = portfolio.find(a => a.symbol === symbol);
    return asset ? asset.purchasePrice : 0;
}

/**
 * Validates the sell transaction
 * @returns {boolean} True if valid, false otherwise
 */
function validateSellTransaction() {
    const quantity = parseFloat(document.getElementById('sell-quantity').value);
    const price = parseFloat(document.getElementById('sell-price').value);
    
    if (!quantity || quantity <= 0) {
        alert('Please enter a valid quantity to sell.');
        return false;
    }
    
    if (quantity > currentSellAsset.availableQuantity) {
        alert(`You can only sell up to ${currentSellAsset.availableQuantity} shares.`);
        return false;
    }
    
    if (!price || price <= 0) {
        alert('Please enter a valid sell price.');
        return false;
    }
    
    if (!confirm(`Are you sure you want to sell ${quantity} shares of ${currentSellAsset.symbol} at $${price.toFixed(2)} per share?`)) {
        return false;
    }
    
    return true;
}

/**
 * Executes the sell transaction
 */
function executeSellTransaction() {
    if (!validateSellTransaction()) {
        return;
    }
    
    const quantity = parseFloat(document.getElementById('sell-quantity').value);
    const price = parseFloat(document.getElementById('sell-price').value);
    
    try {
        // Update portfolio
        updatePortfolioAfterSell(currentSellAsset.symbol, quantity);
        
        // Record transaction
        recordSellTransaction(currentSellAsset.symbol, quantity, price);
        
        // Close modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('sellAssetModal'));
        modal.hide();
        
        // Refresh portfolio display
        if (window.portfolioManager && typeof window.portfolioManager.reloadPortfolio === 'function') {
            window.portfolioManager.reloadPortfolio();
        }
        
        // Show success message
        showNotification(`Successfully sold ${quantity} shares of ${currentSellAsset.symbol}`, 'success');
        
    } catch (error) {
        console.error('Error executing sell transaction:', error);
        alert('An error occurred while selling the asset. Please try again.');
    }
}

/**
 * Updates the portfolio after a sell transaction
 * @param {string} symbol - Asset symbol
 * @param {number} quantityToSell - Quantity being sold
 */
function updatePortfolioAfterSell(symbol, quantityToSell) {
    let portfolio = JSON.parse(localStorage.getItem('portfolio') || '[]');
    
    const assetIndex = portfolio.findIndex(asset => asset.symbol === symbol);
    if (assetIndex === -1) {
        throw new Error('Asset not found in portfolio');
    }
    
    const asset = portfolio[assetIndex];
    
    if (quantityToSell >= asset.quantity) {
        // Remove asset completely if selling all shares
        portfolio.splice(assetIndex, 1);
    } else {
        // Reduce quantity
        portfolio[assetIndex].quantity -= quantityToSell;
    }
    
    localStorage.setItem('portfolio', JSON.stringify(portfolio));
}

/**
 * Records the sell transaction in transaction history
 * @param {string} symbol - Asset symbol
 * @param {number} quantity - Quantity sold
 * @param {number} price - Sell price
 */
function recordSellTransaction(symbol, quantity, price) {
    let transactions = JSON.parse(localStorage.getItem('transactions') || '[]');
    
    const transaction = {
        id: Date.now(),
        date: new Date().toISOString(),
        type: 'sell',
        symbol: symbol,
        quantity: quantity,
        price: price,
        totalValue: quantity * price
    };
    
    transactions.unshift(transaction); // Add to beginning of array
    localStorage.setItem('transactions', JSON.stringify(transactions));
}

/**
 * Shows a notification message
 * @param {string} message - Message to display
 * @param {string} type - Type of notification (success, error, info)
 */
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `alert alert-${type === 'success' ? 'success' : type === 'error' ? 'danger' : 'info'} alert-dismissible fade show position-fixed`;
    notification.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
    notification.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    `;
    
    document.body.appendChild(notification);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, 5000);
}

// Event listeners
document.addEventListener('DOMContentLoaded', function() {
    // Update summary when quantity or price changes
    document.getElementById('sell-quantity').addEventListener('input', updateSellSummary);
    document.getElementById('sell-price').addEventListener('input', updateSellSummary);
    
    // Handle sell confirmation
    document.getElementById('confirm-sell-btn').addEventListener('click', executeSellTransaction);
    
    // Handle form submission
    document.getElementById('sell-asset-form').addEventListener('submit', function(e) {
        e.preventDefault();
        executeSellTransaction();
    });
});

