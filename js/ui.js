const compactUSD = new Intl.NumberFormat('en-US', {
  style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 1,
});
const standardUSD = new Intl.NumberFormat('en-US', {
  style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2,
});
const smallUSD = new Intl.NumberFormat('en-US', {
  style: 'currency', currency: 'USD', minimumSignificantDigits: 2, maximumSignificantDigits: 6,
});
const percent = new Intl.NumberFormat('en-US', {
  style: 'percent', minimumFractionDigits: 2, maximumFractionDigits: 2, signDisplay: 'exceptZero',
});

export function formatPrice(value) {
  if (!Number.isFinite(value)) return '—';
  return (value !== 0 && Math.abs(value) < 1 ? smallUSD : standardUSD).format(value);
}

export function formatCompact(value) {
  return Number.isFinite(value) ? compactUSD.format(value) : '—';
}

export function formatChange(value) {
  if (!Number.isFinite(value)) return '—';
  // Keep the direction even when a tiny change rounds to zero.
  if (value !== 0 && Math.abs(value) < 0.005) return `${value < 0 ? '-' : '+'}0.00%`;
  return percent.format(value / 100);
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function createCoinCard(coin) {
  const card = element('li', 'coin-card');
  const heading = element('div', 'coin-heading');
  const logo = element('img', 'coin-logo');
  logo.setAttribute('alt', `${coin.name} logo`);
  // Only remote HTTPS images are allowed; API strings never become markup.
  if (typeof coin.image === 'string' && /^https:\/\//i.test(coin.image)) {
    logo.setAttribute('src', coin.image);
  }
  logo.setAttribute('width', '40');
  logo.setAttribute('height', '40');
  logo.setAttribute('loading', 'lazy');
  logo.setAttribute('referrerpolicy', 'no-referrer');
  const identity = element('div', 'coin-identity');
  identity.append(element('h3', 'coin-name', coin.name), element('p', 'coin-symbol', coin.symbol.toUpperCase()));
  const rank = element('span', 'coin-rank', `#${Number.isFinite(coin.market_cap_rank) ? coin.market_cap_rank : '—'}`);
  rank.setAttribute('aria-label', `Market cap rank ${Number.isFinite(coin.market_cap_rank) ? coin.market_cap_rank : 'unavailable'}`);
  heading.append(logo, identity, rank);

  const priceRow = element('div', 'price-row');
  const price = element('p', 'coin-price', formatPrice(coin.current_price));
  const changeBlock = element('div', 'change-block');
  const change = coin.price_change_percentage_24h;
  const tone = Number.isFinite(change) && change !== 0 ? (change > 0 ? ' positive' : ' negative') : '';
  changeBlock.append(element('span', `price-change${tone}`, formatChange(change)), element('span', 'change-period', '24h'));
  priceRow.append(price, changeBlock);

  const stats = element('dl', 'coin-stats');
  for (const [label, value] of [['Market cap', coin.market_cap], ['Volume (24h)', coin.total_volume]]) {
    const pair = element('div');
    pair.append(element('dt', '', label), element('dd', '', formatCompact(value)));
    stats.append(pair);
  }
  card.append(heading, priceRow, stats);
  return card;
}

export function renderCoins(refs, coins, total, query) {
  refs.grid.replaceChildren(...coins.map(createCoinCard));
  refs.results.textContent = query
    ? `${coins.length} of ${total} coins match your search`
    : `Showing ${coins.length} coins`;
  refs.empty.hidden = coins.length > 0;
  refs.emptyTitle.textContent = query ? 'No coins match your search' : 'No market data available';
  refs.emptyDescription.textContent = query
    ? 'Try another name or symbol from the top 20.'
    : 'Use Refresh to check again in a minute.';
}

export function renderOverview(refs, coins) {
  const sumField = (field) => {
    const values = coins.map((coin) => coin[field]);
    return values.length && values.every(Number.isFinite)
      ? values.reduce((sum, value) => sum + value, 0) : null;
  };
  const rising = coins.filter((coin) => Number.isFinite(coin.price_change_percentage_24h) && coin.price_change_percentage_24h > 0).length;
  const falling = coins.filter((coin) => Number.isFinite(coin.price_change_percentage_24h) && coin.price_change_percentage_24h < 0).length;
  const flat = coins.filter((coin) => coin.price_change_percentage_24h === 0).length;
  const unavailable = coins.length - rising - falling - flat;
  refs.summaryCap.textContent = formatCompact(sumField('market_cap'));
  refs.summaryVolume.textContent = formatCompact(sumField('total_volume'));
  refs.summaryBreadth.textContent = `${rising} up / ${falling} down`;
  refs.summaryBreadthDetail.textContent = `${coins.length} coins tracked · ${flat} unchanged${unavailable ? ` · ${unavailable} unavailable` : ''}`;
}

export function setLoading(refs, loading, hasData) {
  refs.refresh.disabled = loading;
  refs.refreshLabel.textContent = loading ? 'Updating…' : 'Refresh';
  refs.grid.setAttribute('aria-busy', String(loading));
  refs.loading.hidden = !loading;
  if (loading && !hasData) {
    refs.empty.hidden = true;
    refs.results.textContent = 'Loading top 20 coins…';
    const skeletons = Array.from({ length: 8 }, () => {
      const card = element('li', 'coin-card skeleton');
      card.setAttribute('aria-hidden', 'true');
      card.append(...Array.from({ length: 3 }, () => element('div', 'skeleton-line')));
      return card;
    });
    refs.grid.replaceChildren(...skeletons);
  }
}

export function showInitialFailure(refs) {
  refs.grid.replaceChildren();
  refs.results.textContent = 'Market data unavailable';
  refs.emptyTitle.textContent = 'The market will be right back';
  refs.emptyDescription.textContent = 'We couldn’t load prices. Try Refresh in a minute.';
  refs.empty.hidden = false;
}

export function showError(refs, type, hasData) {
  const messages = {
    RATE_LIMIT: 'CoinGecko is receiving too many requests. Please try again in a minute.',
    NETWORK: 'We couldn’t reach CoinGecko. Check your connection and try again in a minute.',
  };
  const message = messages[type] || 'We couldn’t load market data right now. Please try again in a minute.';
  refs.errorMessage.textContent = message + (hasData ? ' Showing the last successful update.' : '');
  refs.dismissError.hidden = false;
}

export function clearError(refs) {
  refs.errorMessage.textContent = '';
  refs.dismissError.hidden = true;
}

export function renderUpdated(refs, date) {
  const time = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(date);
  refs.updated.textContent = `Last updated: ${time}`;
  refs.updated.setAttribute('title', date.toLocaleString());
}

export function renderRefreshStatus(refs, paused) {
  refs.refreshStatus.textContent = paused ? 'Auto-refresh paused while hidden' : 'Refreshes every 60 seconds';
}
