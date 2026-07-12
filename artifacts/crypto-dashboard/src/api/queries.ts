import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { coingecko } from './coingecko-client';

export const useMarketData = (currency: string, page = 1, perPage = 100, category = '') => {
  return useQuery({
    queryKey: ['markets', currency, page, perPage, category],
    queryFn: async () => {
      let url = `/coins/markets?vs_currency=${currency}&order=market_cap_desc&per_page=${perPage}&page=${page}&sparkline=false&price_change_percentage=24h,7d`;
      if (category) {
        url += `&category=${category}`;
      }
      const { data } = await coingecko.get(url);
      return data;
    },
    staleTime: 60000,
  });
};

export const useTrending = () => {
  return useQuery({
    queryKey: ['trending'],
    queryFn: async () => {
      const { data } = await coingecko.get('/search/trending');
      return data.coins;
    },
    staleTime: 300000,
  });
};

export const useGlobalStats = () => {
  return useQuery({
    queryKey: ['global'],
    queryFn: async () => {
      const { data } = await coingecko.get('/global');
      return data.data;
    },
    staleTime: 300000,
  });
};

export const useCoinData = (id: string) => {
  return useQuery({
    queryKey: ['coin', id],
    queryFn: async () => {
      const { data } = await coingecko.get(`/coins/${id}?localization=false&tickers=false&community_data=true&developer_data=true&sparkline=false`);
      return data;
    },
    enabled: !!id,
    staleTime: 60000,
  });
};

export const useCoinChart = (id: string, currency: string, days: string) => {
  return useQuery({
    queryKey: ['coin-chart', id, currency, days],
    queryFn: async () => {
      const { data } = await coingecko.get(`/coins/${id}/market_chart?vs_currency=${currency}&days=${days}`);
      return data;
    },
    enabled: !!id,
    staleTime: 60000,
  });
};

export const useSearchCoins = (query: string) => {
  return useQuery({
    queryKey: ['search', query],
    queryFn: async () => {
      if (!query) return { coins: [] };
      const { data } = await coingecko.get(`/search?query=${query}`);
      return data;
    },
    enabled: query.length > 1,
    staleTime: 300000,
  });
};

export const useFearGreed = () => {
  return useQuery({
    queryKey: ['fear-greed'],
    queryFn: async () => {
      const { data } = await axios.get('https://api.alternative.me/fng/?limit=1');
      return data.data[0];
    },
    staleTime: 3600000, // 1 hour
  });
};

// CryptoCompare's news endpoint now requires a paid API key, so we source
// headlines from public RSS feeds via rss2json's free, keyless, CORS-open
// proxy instead.
const NEWS_FEEDS = [
  { url: 'https://www.coindesk.com/arc/outboundfeeds/rss/', name: 'CoinDesk' },
  { url: 'https://cointelegraph.com/rss', name: 'Cointelegraph' },
];

function extractImage(item: any): string {
  if (item.thumbnail) return item.thumbnail;
  if (item.enclosure?.link) return item.enclosure.link;
  const match = /<img[^>]+src="([^">]+)"/i.exec(item.description || '');
  return match?.[1] || '';
}

export const useNews = () => {
  return useQuery({
    queryKey: ['news'],
    queryFn: async () => {
      const results = await Promise.allSettled(
        NEWS_FEEDS.map(async (feed) => {
          const { data } = await axios.get('https://api.rss2json.com/v1/api.json', {
            params: { rss_url: feed.url },
          });
          return (data.items || []).map((item: any) => ({
            id: item.guid || item.link,
            imageurl: extractImage(item),
            title: item.title,
            url: item.link,
            source_info: { name: feed.name },
            published_on: Math.floor(new Date(item.pubDate).getTime() / 1000) || Math.floor(Date.now() / 1000),
            categories: (item.categories || []).join('|'),
          }));
        })
      );

      const articles = results
        .filter((r): r is PromiseFulfilledResult<any[]> => r.status === 'fulfilled')
        .flatMap((r) => r.value);

      if (articles.length === 0) {
        throw new Error('All news feeds failed to load');
      }

      return articles.sort((a, b) => b.published_on - a.published_on);
    },
    staleTime: 300000, // 5 min
  });
};
