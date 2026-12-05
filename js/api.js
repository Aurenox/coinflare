const ENDPOINT = 'https://api.coingecko.com/api/v3/coins/markets';

class MarketDataError extends Error {
  constructor(type, message, { status = null, cause } = {}) {
    super(message, { cause });
    this.name = 'MarketDataError';
    this.type = type;
    this.status = status;
  }
}

export async function getTopCoins() {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  try {
    const params = new URLSearchParams({
      vs_currency: 'usd',
      order: 'market_cap_desc',
      per_page: '20',
      page: '1',
      sparkline: 'false',
      price_change_percentage: '24h',
    });
    const response = await fetch(`${ENDPOINT}?${params}`, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
      throw new MarketDataError(
        response.status === 429 ? 'RATE_LIMIT' : 'HTTP',
        `CoinGecko returned HTTP ${response.status}`,
        { status: response.status },
      );
    }

    const coins = await response.json();
    if (!Array.isArray(coins) || coins.some((coin) =>
      !coin || typeof coin.name !== 'string' || typeof coin.symbol !== 'string')) {
      throw new MarketDataError('INVALID_RESPONSE', 'Unexpected market data structure');
    }
    return coins;
  } catch (error) {
    if (error instanceof MarketDataError) throw error;
    throw new MarketDataError(
      error instanceof SyntaxError ? 'INVALID_RESPONSE' : 'NETWORK',
      'Unable to retrieve market data',
      { cause: error },
    );
  } finally {
    clearTimeout(timeout);
  }
}
