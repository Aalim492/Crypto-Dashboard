import { Link } from "wouter";
import { Star, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useCurrency, formatCurrency } from "@/contexts/currency-context";
import { useTrending } from "@/api/queries";
import { Loader } from "./loader";
import { ErrorState } from "./error-state";
import { Button } from "@/components/ui/button";

export function TrendingWidget() {
  const { currency } = useCurrency();
  const { data: trending, isLoading, error } = useTrending();

  if (isLoading) {
    return (
      <Card className="h-full bg-card">
        <CardHeader>
          <CardTitle>Trending Now</CardTitle>
          <CardDescription>Top searched coins in 24h</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-full bg-muted animate-pulse"></div>
                <div className="h-4 bg-muted animate-pulse rounded w-24"></div>
                <div className="h-4 bg-muted animate-pulse rounded w-16 ml-auto"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error || !trending) {
    return (
      <Card className="h-full bg-card">
        <CardContent className="pt-6">
          <ErrorState message="Could not load trending coins." />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="h-full bg-card flex flex-col">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between">
          <span>Trending Now</span>
          <Star className="h-4 w-4 text-primary fill-primary/20" />
        </CardTitle>
        <CardDescription>Top searched coins in last 24h</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col">
        <div className="space-y-3 flex-1">
          {trending.slice(0, 5).map((item: any) => {
            const coin = item.item;
            const priceValue = Number(coin.data?.price ?? 0);
            const displayPrice = formatCurrency(
              Number.isFinite(priceValue) ? priceValue : 0,
              currency,
            );

            return (
              <Link key={coin.id} href={`/coins/${coin.id}`}>
                <div className="flex items-center gap-3 p-2 rounded-md hover:bg-muted/50 transition-colors cursor-pointer group">
                  <img src={coin.thumb} alt={coin.name} className="w-6 h-6 rounded-full" />
                  <div className="flex flex-col">
                    <span className="font-semibold text-sm group-hover:text-primary transition-colors line-clamp-1">{coin.name}</span>
                    <span className="text-xs text-muted-foreground uppercase">{coin.symbol}</span>
                  </div>
                  <div className="ml-auto text-right flex flex-col">
                    <span className="text-sm font-mono text-muted-foreground bg-muted px-2 py-0.5 rounded text-xs">#{coin.market_cap_rank || '-'}</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
        <div className="pt-4 mt-auto border-t border-border">
          <Link href="/markets">
            <Button variant="ghost" className="w-full text-sm h-8 gap-2">
              View All Markets <ArrowRight className="h-3 w-3" />
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
