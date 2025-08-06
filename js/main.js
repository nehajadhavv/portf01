// main JavaScript file for Portfolio Management

document.addEventListener('DOMContentLoaded', () => {
    // Add event listeners for section navigation
    const navLinks = document.querySelectorAll('.nav-link[data-section]');
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const sectionId = link.getAttribute('data-section') + '-section';
            showSection(sectionId);
        });
    });
    const portfolioTable = document.getElementById('portfolio-table');
    const noAssetsMessage = document.getElementById('no-assets');
    const totalPortfolioValueEl = document.getElementById('total-portfolio-value');
    const addAssetForm = document.getElementById('add-asset-form');

    let portfolio = [];

    // Load assets from localStorage
    function loadPortfolio() {
        const storedPortfolio = localStorage.getItem('portfolio');
        if (storedPortfolio) {
            portfolio = JSON.parse(storedPortfolio);
        }
    }

    // Save portfolio to localStorage
    function savePortfolio() {
        localStorage.setItem('portfolio', JSON.stringify(portfolio));
    }

    // Add asset to the portfolio
    function addAsset(asset) {
        portfolio.push(asset);
        savePortfolio();
        renderPortfolio();
    }

    // Remove asset
    window.removeAsset = function(index) {
        portfolio.splice(index, 1);
        savePortfolio();
        renderPortfolio();
    };

    // Render the portfolio table
    async function renderPortfolio() {
        // Clear existing table
        portfolioTable.innerHTML = '';

        let totalValue = 0;

        for (let index = 0; index < portfolio.length; index++) {
            const asset = portfolio[index];
            try {
                const realTimePrice = await window.priceService.fetchPrice(asset.symbol);
                const currentPrice = realTimePrice.current;
                const currentValue = currentPrice * asset.quantity;
                const gain = currentValue - (asset.purchasePrice * asset.quantity);
                const percentChange = ((currentPrice - asset.purchasePrice) / asset.purchasePrice) * 100;
                totalValue += currentValue;

                const row = `
                    <tr>
                        <td>${asset.symbol}</td>
                        <td>${asset.type}</td>
                        <td>${asset.quantity}</td>
                        <td>$${asset.purchasePrice.toFixed(2)}</td>
                        <td>$${currentPrice.toFixed(2)}</td>
                        <td>$${currentValue.toFixed(2)}</td>
                        <td class="${gain >= 0 ? 'gain-positive' : 'gain-negative'}">$${gain.toFixed(2)}</td>
                        <td class="${percentChange >= 0 ? 'gain-positive' : 'gain-negative'}">${percentChange.toFixed(2)}%</td>
                        <td><button class="btn btn-sm btn-danger" onclick="removeAsset(${index})">Remove</button></td>
                    </tr>
                `;
                portfolioTable.insertAdjacentHTML('beforeend', row);
            } catch (error) {
                console.error(`Error rendering asset ${asset.symbol}:`, error);
            }
        }

        totalPortfolioValueEl.textContent = totalValue.toFixed(2);
        noAssetsMessage.style.display = portfolio.length === 0 ? 'block' : 'none';
    }

    // Form submission
    addAssetForm.addEventListener('submit', function(event) {
        event.preventDefault();
        const asset = {
            symbol: document.getElementById('asset-symbol').value.trim().toUpperCase(),
            type: document.getElementById('asset-type').value,
            quantity: parseFloat(document.getElementById('asset-quantity').value),
            purchasePrice: parseFloat(document.getElementById('asset-purchase-price').value)
        };
        if (asset.symbol && !isNaN(asset.quantity) && !isNaN(asset.purchasePrice)) {
            addAsset(asset);
            addAssetForm.reset();
        }
    });

    // Initialize
    loadPortfolio();
    renderPortfolio();
});

// Chart management for portfolio and allocation chart
function showSection(sectionId) {
    // Hide all sections first
    const sections = document.querySelectorAll('.col-md-9');
    sections.forEach(section => {
        section.style.display = 'none';
    });
    // Show the dashboard section by default or the requested section
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.style.display = 'block';
    } else {
        // Default to dashboard if section not found
        const dashboardSection = document.querySelector('.col-md-9');
        if (dashboardSection) {
            dashboardSection.style.display = 'block';
        }
    }

    // Update navigation active state
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });

    const activeLink = document.querySelector(`[data-section="${sectionId.replace('-section', '')}"]`);
    if (activeLink) {
        activeLink.classList.add('active');
    }
}

function renderPortfolioChart() {
    const chartManager = new ChartManager();
    chartManager.initCharts();
}

