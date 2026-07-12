import { Layout } from "@/components/layout";
import { MarketTable } from "@/components/market-table";
import { useWatchlist } from "@/contexts/watchlist-context";
import { useCurrency } from "@/contexts/currency-context";
import { useQuery } from "@tanstack/react-query";
import { coingecko } from "@/api/coingecko-client";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Star, Search } from "lucide-react";
import { Loader } from "@/components/loader";
import { ErrorState } from "@/components/error-state";

export default function Watchlist() {
  const { watchlist } = useWatchlist();
  const { currency } = useCurrency();

  const { data, isLoading, error } = useQuery({
    queryKey: ['watchlist-data', watchlist.join(','), currency],
    queryFn: async () => {
      if (watchlist.length === 0) return [];
      const ids = watchlist.join(',');
      const { data } = await coingecko.get(`/coins/markets?vs_currency=${currency}&ids=${ids}&order=market_cap_desc&sparkline=true&price_change_percentage=24h,7d`);
      return data;
    },
    enabled: watchlist.length > 0,
    staleTime: 60000,
  });

  return (
    <Layout>
      <div className="space-y-6 max-w-7xl mx-auto">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-md">
              <Star className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Your Watchlist</h1>
              <p className="text-sm text-muted-foreground">{watchlist.length} assets tracked</p>
            </div>
          </div>
        </div>

        {watchlist.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center bg-card rounded-lg border border-border min-h-[400px]">
            <Star className="h-16 w-16 text-muted-foreground mb-4 opacity-50" />
            <h3 className="text-xl font-semibold mb-2">Your watchlist is empty</h3>
            <p className="text-muted-foreground max-w-md mb-6">
              Keep track of your favorite cryptocurrencies by adding them to your watchlist.
            </p>
            <Link href="/markets">
              <Button className="gap-2">
                <Search className="h-4 w-4" />
                Explore Markets
              </Button>
            </Link>
          </div>
        ) : error ? (
          <ErrorState message="Could not load your watchlist data." />
        ) : (
          <MarketTable coins={data || []} isLoading={isLoading} />
        )}
      </div>
    </Layout>
  );
}
