import { useState } from "react";
import { Link } from "wouter";
import { formatCurrency, formatCompactNumber, useCurrency } from "@/contexts/currency-context";
import { useWatchlist } from "@/contexts/watchlist-context";
import { Star, TrendingDown, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { Sparklines, SparklinesLine } from "react-sparklines";

export interface CoinData {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number;
  total_volume: number;
  price_change_percentage_24h: number;
  price_change_percentage_7d_in_currency?: number;
  sparkline_in_7d?: { price: number[] };
}

interface MarketTableProps {
  coins: CoinData[];
  isLoading?: boolean;
}

export function MarketTable({ coins, isLoading }: MarketTableProps) {
  const { currency, currencySymbol } = useCurrency();
  const { isInWatchlist, addToWatchlist, removeFromWatchlist } = useWatchlist();

  if (isLoading) {
    return (
      <div className="w-full overflow-hidden rounded-md border border-border bg-card">
        <div className="p-4 flex flex-col space-y-4">
          {[...Array(10)].map((_, i) => (
            <div key={i} className="h-12 bg-muted animate-pulse rounded-md w-full"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto rounded-md border border-border bg-card">
      <table className="w-full text-sm text-left">
        <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b border-border">
          <tr>
            <th className="px-4 py-3 w-10"></th>
            <th className="px-4 py-3">Asset</th>
            <th className="px-4 py-3 text-right">Price</th>
            <th className="px-4 py-3 text-right">24h Change</th>
            <th className="px-4 py-3 text-right hidden md:table-cell">Market Cap</th>
            <th className="px-4 py-3 text-right hidden lg:table-cell">Volume (24h)</th>
            <th className="px-4 py-3 w-32 hidden xl:table-cell">7d Trend</th>
          </tr>
        </thead>
        <tbody>
          {coins.map((coin) => {
            const isWatched = isInWatchlist(coin.id);
            const isPositive = coin.price_change_percentage_24h >= 0;
            
            return (
              <tr key={coin.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors data-table-row">
                <td className="px-4 py-4 text-center">
                  <button 
                    onClick={(e) => {
                      e.preventDefault();
                      isWatched ? removeFromWatchlist(coin.id) : addToWatchlist(coin.id);
                    }}
                    className="text-muted-foreground hover:text-primary transition-colors focus:outline-none"
                  >
                    <Star className={cn("h-4 w-4", isWatched && "fill-primary text-primary")} />
                  </button>
                </td>
                <td className="px-4 py-4 font-medium text-foreground whitespace-nowrap">
                  <Link href={`/coins/${coin.id}`} className="flex items-center gap-3 w-fit">
                    <span className="text-xs text-muted-foreground w-4">{coin.market_cap_rank}</span>
                    <img src={coin.image} alt={coin.name} className="w-6 h-6 rounded-full" />
                    <div className="flex flex-col">
                      <span className="font-bold hover:text-primary transition-colors">{coin.name}</span>
                      <span className="text-xs text-muted-foreground uppercase">{coin.symbol}</span>
                    </div>
                  </Link>
                </td>
                <td className="px-4 py-4 text-right font-mono font-medium">
                  {formatCurrency(coin.current_price, currency)}
                </td>
                <td className="px-4 py-4 text-right">
                  <div className={cn(
                    "flex items-center justify-end font-medium",
                    isPositive ? "text-success" : "text-danger"
                  )}>
                    {isPositive ? <TrendingUp className="h-3 w-3 mr-1" /> : <TrendingDown className="h-3 w-3 mr-1" />}
                    {Math.abs(coin.price_change_percentage_24h).toFixed(2)}%
                  </div>
                </td>
                <td className="px-4 py-4 text-right font-mono text-muted-foreground hidden md:table-cell">
                  {currencySymbol}{formatCompactNumber(coin.market_cap)}
                </td>
                <td className="px-4 py-4 text-right font-mono text-muted-foreground hidden lg:table-cell">
                  {currencySymbol}{formatCompactNumber(coin.total_volume)}
                </td>
                <td className="px-4 py-4 hidden xl:table-cell">
                  {coin.sparkline_in_7d && coin.sparkline_in_7d.price && (
                    <div className="w-24 h-10 ml-auto">
                      <Sparklines data={coin.sparkline_in_7d.price} svgWidth={96} svgHeight={40}>
                        <SparklinesLine 
                          color={isPositive ? "hsl(var(--success))" : "hsl(var(--danger))"} 
                          style={{ strokeWidth: 2, fill: "none" }} 
                        />
                      </Sparklines>
                    </div>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {coins.length === 0 && (
        <div className="p-8 text-center text-muted-foreground">
          No coins found.
        </div>
      )}
    </div>
  );
}
