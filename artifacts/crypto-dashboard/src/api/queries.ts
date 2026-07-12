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

export const useNews = () => {
  return useQuery({
    queryKey: ['news'],
    queryFn: async () => {
      const { data } = await axios.get('https://min-api.cryptocompare.com/data/v2/news/?lang=EN');
      return data.Data;
    },
    staleTime: 300000, // 5 min
  });
};
