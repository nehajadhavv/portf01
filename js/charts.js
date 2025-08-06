// Handling charts for asset allocation and performance
class ChartManager {
    constructor() {
        this.portfolioChart = null;
        this.allocationChart = null;
        this.initCharts();
    }

    initCharts() {
        const portfolioChartCtx = document.getElementById('portfolio-chart').getContext('2d');
        const allocationChartCtx = document.getElementById('allocation-chart').getContext('2d');

        this.portfolioChart = new Chart(portfolioChartCtx, {
            type: 'line',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'],
                datasets: [{
                    label: 'Portfolio Value',
                    data: [15000, 15500, 16000, 15800, 16200, 16500, 17000],
                    borderColor: '#007bff',
                    backgroundColor: 'rgba(0, 123, 255, 0.1)',
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: {
                        display: true,
                        title: {
                            display: true,
                            text: 'Month'
                        }
                    },
                    y: {
                        display: true,
                        title: {
                            display: true,
                            text: 'Value ($)'
                        }
                    }
                }
            }
        });

        this.allocationChart = new Chart(allocationChartCtx, {
            type: 'pie',
            data: {
                labels: ['Stocks', 'Mutual Funds'], //'Bonds', 'Crypto',
                datasets: [{
                    data: [40, 20], //, 20, 20
                    backgroundColor: ['#007bff', '#28a745'], //'#6f42c1', '#fd7e14'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false
            }
        });
    }

    updateChartsTheme(theme) {
        Chart.defaults.color = theme === 'dark' ? '#e0e0e0' : '#333333';
        Chart.defaults.borderColor = theme === 'dark' ? '#404040' : '#dee2e6';

        if (this.portfolioChart && this.allocationChart) {
            this.portfolioChart.update();
            this.allocationChart.update();
        }
    }
}

// Initialize chart manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.chartManager = new ChartManager();
});

