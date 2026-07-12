import { useState } from "react";
import { Layout } from "@/components/layout";
import { MarketTable } from "@/components/market-table";
import { useMarketData } from "@/api/queries";
import { useCurrency } from "@/contexts/currency-context";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ChevronLeft, ChevronRight, SlidersHorizontal } from "lucide-react";
import { ErrorState } from "@/components/error-state";

export default function Markets() {
  const { currency } = useCurrency();
  const [page, setPage] = useState(1);
  const [category, setCategory] = useState("");
  
  const { data, isLoading, error, refetch } = useMarketData(currency, page, 50, category);

  return (
    <Layout>
      <div className="space-y-6 flex flex-col min-h-[calc(100vh-8rem)]">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <h1 className="text-2xl font-bold tracking-tight">Cryptocurrency Markets</h1>
          
          <div className="flex items-center gap-2">
            <Select value={category} onValueChange={(val) => { setCategory(val === "all" ? "" : val); setPage(1); }}>
              <SelectTrigger className="w-[180px]">
                <SlidersHorizontal className="h-4 w-4 mr-2" />
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="decentralized-finance-defi">DeFi</SelectItem>
                <SelectItem value="smart-contract-platform">Smart Contracts</SelectItem>
                <SelectItem value="stablecoins">Stablecoins</SelectItem>
                <SelectItem value="meme-token">Meme</SelectItem>
                <SelectItem value="gaming">Gaming</SelectItem>
                <SelectItem value="layer-1">Layer 1</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {error ? (
          <div className="flex-1">
            <ErrorState message="Failed to load markets. CoinGecko API limit may be reached." onRetry={() => refetch()} />
          </div>
        ) : (
          <div className="flex-1 flex flex-col space-y-4">
            <MarketTable coins={data || []} isLoading={isLoading} />
            
            <div className="flex items-center justify-between pt-4 pb-8">
              <span className="text-sm text-muted-foreground">
                Showing page {page}
              </span>
              <div className="flex items-center gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1 || isLoading}
                >
                  <ChevronLeft className="h-4 w-4 mr-1" /> Prev
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setPage(p => p + 1)}
                  disabled={!data || data.length < 50 || isLoading}
                >
                  Next <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
