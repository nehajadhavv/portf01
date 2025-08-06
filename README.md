# Portfolio Management System

A complete, real-time portfolio management system built with HTML, CSS, and JavaScript.

## Features

- **Real-time Price Updates**: Fetches live stock prices using multiple APIs (Yahoo Finance, Finnhub)
- **Asset Management**: Add, remove, and track various asset types (stocks, mutual funds, crypto, bonds)
- **Portfolio Analytics**: View gains/losses, percentage changes, and total portfolio value
- **Interactive Charts**: Visual representation of portfolio performance and asset allocation
- **Dark/Light Theme**: Toggle between dark and light modes
- **Local Storage**: Automatically saves your portfolio data locally
- **Responsive Design**: Works on desktop and mobile devices
- **Auto-refresh**: Automatically updates prices every 30 seconds

## How to Use

1. **Getting Started**:
   - Open `index.html` in any modern web browser
   - No installation or server setup required

2. **Adding Assets**:
   - Use the "Add New Asset" form in the left sidebar
   - Enter the stock symbol (e.g., AAPL, MSFT, GOOGL)
   - Select the asset type
   - Enter quantity and purchase price
   - Click "Add Asset"

3. **Viewing Your Portfolio**:
   - The main dashboard shows your portfolio table with real-time prices
   - View charts showing portfolio performance and asset allocation
   - Check the summary panel for total gains/losses and portfolio value

4. **Managing Assets**:
   - Click the red trash icon to remove assets
   - Use the "Refresh Prices" button to manually update all prices
   - Prices automatically update every 30 seconds

5. **Theme Toggle**:
   - Click the moon/sun icon in the navigation bar to switch themes

## Supported Assets

The system supports tracking:
- **Stocks**: Major US stocks (AAPL, MSFT, GOOGL, AMZN, TSLA, NVDA, META, etc.)
- **Cryptocurrencies**: Bitcoin (BTC), Ethereum (ETH)
- **Mutual Funds**: Various mutual fund symbols
- **Bonds**: Government and corporate bonds

## Technical Details

- **Frontend**: Pure HTML5, CSS3, JavaScript (ES6+)
- **Charts**: Chart.js library for interactive charts
- **Styling**: Bootstrap 5 for responsive design
- **Icons**: Font Awesome for icons
- **Data Storage**: Browser localStorage for persistence
- **APIs**: Yahoo Finance and Finnhub for real-time prices

## File Structure

```
PortfolioManager/
├── index.html          # Main HTML file
├── css/
│   └── styles.css      # Custom CSS styles
├── js/
│   ├── main.js         # Main application logic
│   ├── portfolio.js    # Portfolio management class
│   ├── priceservice.js # Real-time price fetching
│   └── charts.js       # Chart management
└── README.md           # This file
```

## Browser Compatibility

- Chrome (recommended)
- Firefox
- Safari
- Microsoft Edge

## Notes

- The system uses free APIs for price data, which may have rate limits
- If real-time data is unavailable, the system falls back to mock data for demonstration
- All portfolio data is stored locally in your browser
- No personal data is transmitted to external servers

## Demo Data

For testing purposes, you can add these popular stocks:
- AAPL (Apple Inc.)
- MSFT (Microsoft Corporation)
- GOOGL (Alphabet Inc.)
- AMZN (Amazon.com Inc.)
- TSLA (Tesla Inc.)

## Troubleshooting

1. **Prices not updating**: Check your internet connection and try refreshing
2. **Charts not displaying**: Ensure JavaScript is enabled in your browser
3. **Data not saving**: Make sure localStorage is enabled in browser settings
4. **Theme not changing**: Clear browser cache and reload the page

---

Created with ❤️ for portfolio management enthusiasts!
