import { useState, useMemo } from "react";
import { useGlobalStats, useMarketData, useFearGreed } from "@/api/queries";
import { useCurrency, formatCurrency, formatCompactNumber } from "@/contexts/currency-context";
import { Layout } from "@/components/layout";
import { StatisticCard } from "@/components/statistic-card";
import { MarketTable } from "@/components/market-table";
import { PortfolioCard } from "@/components/portfolio-card";
import { TrendingWidget } from "@/components/trending-widget";
import { Loader } from "@/components/loader";
import { ErrorState } from "@/components/error-state";
import { Globe, BarChart2, Activity, ArrowRight, Gauge } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function Dashboard() {
  const { currency, currencySymbol } = useCurrency();
  const { data: globalStats, isLoading: globalLoading } = useGlobalStats();
  const { data: fearGreed } = useFearGreed();
  const { data: marketData, isLoading: marketLoading, error: marketError } = useMarketData(currency, 1, 10);

  const getFearGreedColor = (value: number) => {
    if (value >= 75) return "text-success";
    if (value >= 55) return "text-success/70";
    if (value >= 45) return "text-muted-foreground";
    if (value >= 25) return "text-danger/70";
    return "text-danger";
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold tracking-tight">Market Overview</h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatisticCard
            title="Global Market Cap"
            value={globalLoading ? "..." : `${currencySymbol}${formatCompactNumber(globalStats?.total_market_cap?.[currency] || 0)}`}
            subtitle="Total value of all crypto"
            trend={globalStats?.market_cap_change_percentage_24h_usd}
            icon={<Globe className="h-5 w-5 text-primary" />}
          />
          <StatisticCard
            title="24h Trading Volume"
            value={globalLoading ? "..." : `${currencySymbol}${formatCompactNumber(globalStats?.total_volume?.[currency] || 0)}`}
            subtitle="Total volume across exchanges"
            icon={<BarChart2 className="h-5 w-5 text-primary" />}
          />
          <StatisticCard
            title="BTC Dominance"
            value={globalLoading ? "..." : `${(globalStats?.market_cap_percentage?.btc || 0).toFixed(2)}%`}
            subtitle="Bitcoin's share of market cap"
            icon={<Activity className="h-5 w-5 text-primary" />}
          />
          <StatisticCard
            title="Fear & Greed Index"
            value={
              fearGreed ? (
                <div className="flex items-center gap-2">
                  <span className={getFearGreedColor(Number(fearGreed.value))}>{fearGreed.value}</span>
                </div>
              ) : "..."
            }
            subtitle={fearGreed?.value_classification || "Market sentiment"}
            icon={<Gauge className="h-5 w-5 text-primary" />}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold tracking-tight">Top Assets</h2>
              <Link href="/markets">
                <Button variant="ghost" size="sm" className="gap-2">
                  View All <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
            
            {marketError ? (
              <ErrorState message="Failed to load market data. Rate limit exceeded or API error." />
            ) : (
              <MarketTable coins={marketData || []} isLoading={marketLoading} />
            )}
          </div>
          
          <div className="space-y-6">
            <div className="h-[400px]">
              <PortfolioCard />
            </div>
            <div className="h-[400px]">
              <TrendingWidget />
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
