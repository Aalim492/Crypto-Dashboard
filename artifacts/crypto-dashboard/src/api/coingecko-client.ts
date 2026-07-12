import axios from 'axios';

// Shared axios instance for all CoinGecko calls. CoinGecko's free public API
// enforces a fairly aggressive rate limit, so we retry 429 responses with
// exponential backoff instead of surfacing an error on the first hiccup.
export const coingecko = axios.create({
  baseURL: 'https://api.coingecko.com/api/v3',
});

const MAX_RETRIES = 3;
const BASE_DELAY_MS = 1500;

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// CoinGecko's free tier sometimes drops CORS headers on its 429 responses,
// which makes the browser report a CORS/network error instead of a readable
// 429 status. Treat "no response at all" the same as an explicit 429 and
// retry with backoff -- a real outage will simply exhaust the retries.
coingecko.interceptors.response.use(undefined, async (error) => {
  const config = error?.config;
  const status = error?.response?.status;
  const isRateLimitLike = status === 429 || !error?.response;
  if (!config || !isRateLimitLike) {
    return Promise.reject(error);
  }

  config.__retryCount = config.__retryCount || 0;
  if (config.__retryCount >= MAX_RETRIES) {
    return Promise.reject(error);
  }

  config.__retryCount += 1;
  const delay = BASE_DELAY_MS * 2 ** (config.__retryCount - 1);
  await wait(delay);
  return coingecko(config);
});
