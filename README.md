# Coinflare

A responsive cryptocurrency dashboard for tracking the top 20 coins by market capitalization. Coinflare brings current prices, market activity, and daily price changes into one clear view using data from CoinGecko.

**Live demo:** _Coming soon._

## Features

- View USD prices, market rankings, market caps, 24-hour trading volumes, and percentage changes.
- Search instantly by coin name or symbol.
- Refresh manually or receive automatic updates every 60 seconds while the tab is visible.
- See combined market cap, trading volume, and rising/falling counts for the tracked coins.
- Use a responsive layout with automatic light and dark themes.
- Keep the last successful data visible if a refresh fails.

## Tech Stack

| Technology | Purpose |
| --- | --- |
| HTML5 | Semantic page structure |
| CSS3 | Responsive layouts and themes |
| JavaScript | ES modules, search, and interface updates |
| Fetch API | Asynchronous data requests |
| CoinGecko API | Cryptocurrency market data |

No framework, package installation, or build step is required.

## Run Locally

**Requirements:** Python 3, a modern web browser, and an internet connection.

1. Open a terminal in the folder containing `coinflare`.
2. Start the local server:

   ```powershell
   cd coinflare
   python -m http.server 8085 --bind 127.0.0.1
   ```

3. Open [http://127.0.0.1:8085](http://127.0.0.1:8085) in your browser.

Stop the server with **Ctrl+C**. On Windows, use `py` instead of `python` if needed.

Alternatively, open the project in VS Code and launch `index.html` with the **Live Server** extension. Serve the project over HTTP instead of opening the HTML file directly, because it uses JavaScript modules.

## Project Files

| File | Purpose |
| --- | --- |
| `index.html` | Dashboard layout |
| `css/styles.css` | Styling, themes, and responsive design |
| `js/app.js` | State, search, events, and refresh scheduling |
| `js/api.js` | CoinGecko requests and error handling |
| `js/ui.js` | Card rendering, number formatting, and interface states |

## Data Source

Market data is provided by the [CoinGecko API](https://www.coingecko.com/en/api). This project uses its public endpoint without an API key or environment variables.

The public API is rate-limited. If a request limit is reached, wait a minute before refreshing again. Search filters the loaded coins without making additional API requests.
