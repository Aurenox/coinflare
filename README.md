# Coinflare

A responsive cryptocurrency dashboard built with vanilla HTML, CSS, and JavaScript. Track the top 20 coins by market capitalization with live USD prices, daily changes, and a clear market overview.

**Live demo:** _Add your deployed Coinflare URL here._

## Run locally

No framework, packages, build step, environment variables, or API key are required. Use a local HTTP server because browsers restrict ES modules opened directly through `file://`.

From the folder containing `coinflare`, run:

```powershell
cd coinflare
python -m http.server 8085 --bind 127.0.0.1
```

Open **http://127.0.0.1:8085/**. Stop the server with **Ctrl+C**. If Windows recognizes `py` instead of `python`, use `py -m http.server 8085 --bind 127.0.0.1`.

Alternatively, open `index.html` with VS Code's Live Server extension.

## Features

- Top 20 coin cards with logo, name, uppercase symbol, market cap rank, price, market cap, 24-hour volume, and signed 24-hour percentage change.
- Instant, case-insensitive search by name or symbol. Search filters the downloaded list without sending requests.
- Automatic refresh every 60 seconds while the tab is visible. The interval stops when hidden and restarts when visible; the next scheduled refresh is 60 seconds later.
- Manual Refresh button with a shared in-flight guard. A pending request times out after 15 seconds.
- Loading skeletons, empty search results, dismissible errors, and last-successful-update time in your local timezone.
- Failed refreshes preserve previous data and the previous timestamp.
- Combined market cap, volume, and rising/falling counts for the fetched coins only, independent of search. These are not global market totals.
- Responsive one-, two-, three-, and four-column layouts, automatic light/dark themes, keyboard focus styles, and reduced-motion support.
- Small prices retain meaningful decimals; unavailable numeric fields display an em dash rather than a misleading zero.

## Project structure

```text
coinflare/
├── index.html
├── css/
│   └── styles.css
├── js/
│   ├── app.js
│   ├── api.js
│   └── ui.js
├── .gitignore
└── README.md
```

`app.js` owns the single state object, listeners, search, and refresh scheduling. `api.js` contains only the API request and error handling. `ui.js` builds DOM elements and handles presentation and number formatting. API and search text are never inserted as HTML.

## API

Data is [powered by CoinGecko API](https://www.coingecko.com/en/api). This project intentionally uses the public, keyless endpoint:

```text
https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=20&page=1&sparkline=false&price_change_percentage=24h
```

The only API export is the async `getTopCoins()` function. It resolves to parsed coin data and throws a `MarketDataError` with a `type` property:

| Type | Meaning |
| --- | --- |
| `RATE_LIMIT` | HTTP 429; wait before trying again |
| `HTTP` | Another unsuccessful HTTP response; `status` holds the code |
| `NETWORK` | Network failure, browser CORS rejection, or request timeout |
| `INVALID_RESPONSE` | Invalid JSON or an unexpected response structure |

Technical errors are logged to the console; the interface shows friendly messages. There are no immediate retry loops.

### Free rate limits

CoinGecko's keyless public API uses IP-based limits shared by clients on the same IP. Its [public API support article](https://support.coingecko.com/articles/5125303456-what-is-the-rate-limit-for-coingecko-api-public-plan) currently describes approximately **5–15 calls per minute**, depending on worldwide usage. Limits can change. See the [official errors and rate limits documentation](https://docs.coingecko.com/docs/errors-and-rate-limits) for current details. Failed requests also count toward the per-minute limit.

Coinflare normally makes one automatic request per visible minute plus its initial load. Manual refreshes and multiple tabs add requests. After a rate-limit banner, wait at least a minute before refreshing manually. Upstream caching means a successful fetch does not guarantee a different price each minute.

## Host the website

All asset paths are relative, so this site works at a domain root or a GitHub Pages repository subpath. Upload the contents of `coinflare` with `index.html` at the selected publish root. No server function, secret, or rewrite rule is needed.

| Host | Configuration |
| --- | --- |
| Vercel | Import the Git repository. Choose the **Other** framework preset. Enable the Build Command override and leave it empty. Publish the project root (`.`). If the repository contains a parent folder, set Root Directory to `coinflare`. |
| Netlify | Import the repository with no build command and publish directory `.`. Set Base Directory to `coinflare` only if it is inside a parent repository. You can also drag the `coinflare` folder into Netlify's manual deploy area. |
| GitHub Pages | Push the contents as the repository root. In **Settings → Pages**, choose **Deploy from a branch**, then `main` and `/ (root)`. |

The local `coinflare` folder is its own Git repository with descriptive commits. To publish it, create an empty remote repository and connect it from this folder:

```powershell
git remote add origin https://github.com/YOUR_USERNAME/coinflare.git
git push -u origin main
```

Replace `YOUR_USERNAME` with your GitHub username. After deployment, replace the live demo placeholder above.

Hosting references: [Vercel static builds](https://vercel.com/docs/builds/configure-a-build#skip-build-step), [Netlify build settings](https://docs.netlify.com/build/configure-builds/overview/), and [GitHub Pages publishing](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

Browsers call CoinGecko directly over HTTPS. Hosting does not remove upstream limits or service outages. If CoinGecko rejects requests or omits CORS headers, the app displays its error state and retains any previously fetched data. There is no bundled sample data or offline price fallback.

## Quick verification

1. Open the local or hosted site: skeletons should appear, followed by coin cards and an updated timestamp.
2. Search ` btc ` or `BITCOIN`: only matching fetched coins remain. Check the browser Network panel: typing makes no market-data request.
3. Search a nonexistent name: the no-match message appears. Clear search to restore all cards.
4. Click Refresh: the button disables during the request. Previous cards remain visible.
5. Set the browser Network panel to Offline, then refresh: an error banner appears, preserving the previous cards and timestamp. Restore connectivity and refresh to recover.
6. Observe a visible tab for 60 seconds, then hide it: automatic requests occur only while visible. Returning starts a fresh interval.
7. Check narrow and wide screens, operating-system light/dark themes, keyboard navigation, and reduced-motion settings.
