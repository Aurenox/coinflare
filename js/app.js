import { getTopCoins } from './api.js';
import {
  renderCoins, renderOverview, setLoading, showInitialFailure, showError,
  clearError, renderUpdated, renderRefreshStatus,
} from './ui.js';

const REFRESH_INTERVAL = 60_000;
const state = {
  coins: [],
  query: '',
  isLoading: false,
  lastUpdated: null,
  intervalId: null,
};

const refs = {
  search: document.getElementById('coin-search'),
  refresh: document.getElementById('refresh-button'),
  refreshLabel: document.getElementById('refresh-label'),
  refreshStatus: document.getElementById('refresh-status'),
  grid: document.getElementById('coin-grid'),
  results: document.getElementById('results-count'),
  loading: document.getElementById('loading-status'),
  empty: document.getElementById('empty-state'),
  emptyTitle: document.getElementById('empty-title'),
  emptyDescription: document.getElementById('empty-description'),
  errorMessage: document.getElementById('error-message'),
  dismissError: document.getElementById('dismiss-error'),
  updated: document.getElementById('last-updated'),
  summaryCap: document.getElementById('summary-cap'),
  summaryVolume: document.getElementById('summary-volume'),
  summaryBreadth: document.getElementById('summary-breadth'),
  summaryBreadthDetail: document.getElementById('summary-breadth-detail'),
};

function renderFilteredCoins() {
  const matches = state.coins.filter((coin) =>
    coin.name.toLowerCase().includes(state.query) || coin.symbol.toLowerCase().includes(state.query));
  renderCoins(refs, matches, state.coins.length, state.query);
}

async function refreshCoins() {
  if (state.isLoading) return;
  state.isLoading = true;
  setLoading(refs, true, state.lastUpdated !== null);

  try {
    const coins = await getTopCoins();
    state.coins = coins;
    state.lastUpdated = new Date();
    renderFilteredCoins();
    renderOverview(refs, state.coins);
    renderUpdated(refs, state.lastUpdated);
    // Avoid hiding the focused dismiss button underneath a keyboard user.
    if (document.activeElement === refs.dismissError) refs.search.focus();
    clearError(refs);
  } catch (error) {
    console.error('Coinflare market request failed:', error);
    showError(refs, error.type, state.lastUpdated !== null);
    if (state.lastUpdated === null) showInitialFailure(refs);
  } finally {
    state.isLoading = false;
    setLoading(refs, false, state.lastUpdated !== null);
  }
}

function stopAutoRefresh() {
  if (state.intervalId !== null) clearInterval(state.intervalId);
  state.intervalId = null;
}

function syncAutoRefresh() {
  stopAutoRefresh();
  const hidden = document.visibilityState !== 'visible';
  renderRefreshStatus(refs, hidden);
  if (hidden) return;
  state.intervalId = setInterval(() => {
    if (document.visibilityState === 'visible') void refreshCoins();
  }, REFRESH_INTERVAL);
}

refs.search.addEventListener('input', () => {
  state.query = refs.search.value.trim().toLowerCase();
  if (state.lastUpdated !== null) renderFilteredCoins();
});
refs.refresh.addEventListener('click', () => { void refreshCoins(); });
refs.dismissError.addEventListener('click', () => {
  clearError(refs);
  refs.search.focus();
});
document.addEventListener('visibilitychange', syncAutoRefresh);
window.addEventListener('pagehide', stopAutoRefresh);
window.addEventListener('pageshow', syncAutoRefresh);

void refreshCoins();
syncAutoRefresh();
