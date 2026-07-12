import { useState } from "react";
import { useRoute } from "wouter";
import { Layout } from "@/components/layout";
import { useCoinData, useCoinChart } from "@/api/queries";
import { useCurrency, formatCurrency, formatCompactNumber } from "@/contexts/currency-context";
import { useWatchlist } from "@/contexts/watchlist-context";
import { PriceChart } from "@/components/price-chart";
import { Loader } from "@/components/loader";
import { ErrorState } from "@/components/error-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star, ExternalLink, Github, Twitter, ArrowUpRight, ArrowDownRight, Globe } from "lucide-react";
import { SiGithub, SiX, SiReddit } from "react-icons/si";

export default function CoinDetails() {
  const [, params] = useRoute("/coins/:id");
  const coinId = params?.id || "";
  
  const { currency } = useCurrency();
  const { isInWatchlist, addToWatchlist, removeFromWatchlist } = useWatchlist();
  const isWatched = isInWatchlist(coinId);
  
  const [days, setDays] = useState("7");
  
  const { data: coin, isLoading: coinLoading, error: coinError } = useCoinData(coinId);
  const { data: chartData, isLoading: chartLoading } = useCoinChart(coinId, currency, days);

  if (coinLoading) {
    return (
      <Layout>
        <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center">
          <Loader text="Loading coin details..." />
        </div>
      </Layout>
    );
  }

  if (coinError || !coin) {
    return (
      <Layout>
        <div className="pt-12">
          <ErrorState message="Failed to load coin details. The asset might not exist or the API rate limit was reached." />
        </div>
      </Layout>
    );
  }

  const currentPrice = coin.market_data?.current_price?.[currency] || 0;
  const change24h = coin.market_data?.price_change_percentage_24h || 0;
  const isPositive = change24h >= 0;

  return (
    <Layout>
      <div className="space-y-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div className="flex items-start gap-4">
            <img src={coin.image?.large} alt={coin.name} className="w-16 h-16 rounded-full" />
            <div className="flex flex-col">
              <div className="flex items-center gap-3">
                <h1 className="text-3xl font-bold tracking-tight">{coin.name}</h1>
                <Badge variant="secondary" className="uppercase text-sm">{coin.symbol}</Badge>
                <Badge variant="outline" className="text-xs">Rank #{coin.market_cap_rank}</Badge>
              </div>
              
              <div className="mt-2 flex items-end gap-3">
                <span className="text-4xl font-bold font-mono tracking-tight">
                  {formatCurrency(currentPrice, currency)}
                </span>
                <div className={`flex items-center text-lg font-medium ${isPositive ? 'text-success' : 'text-danger'} pb-1`}>
                  {isPositive ? <ArrowUpRight className="h-5 w-5 mr-1" /> : <ArrowDownRight className="h-5 w-5 mr-1" />}
                  {Math.abs(change24h).toFixed(2)}%
                </div>
              </div>
            </div>
          </div>
          
          <div className="flex gap-2">
            <Button 
              variant={isWatched ? "default" : "outline"} 
              className="gap-2"
              onClick={() => isWatched ? removeFromWatchlist(coinId) : addToWatchlist(coinId)}
            >
              <Star className={`h-4 w-4 ${isWatched ? "fill-primary-foreground" : ""}`} />
              {isWatched ? "In Watchlist" : "Add to Watchlist"}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Chart Area */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle>Price Chart</CardTitle>
                <div className="flex bg-muted p-1 rounded-md">
                  {["1", "7", "30", "90", "365"].map(d => (
                    <button
                      key={d}
                      onClick={() => setDays(d)}
                      className={`px-3 py-1 text-xs font-medium rounded-sm transition-colors ${
                        days === d ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {d === "1" ? "24H" : d === "365" ? "1Y" : `${d}D`}
                    </button>
                  ))}
                </div>
              </CardHeader>
              <CardContent>
                <div className="h-[400px] w-full pt-4">
                  {chartLoading ? (
                    <div className="h-full flex items-center justify-center"><Loader /></div>
                  ) : chartData?.prices ? (
                    <PriceChart 
                      data={chartData.prices} 
                      color={isPositive ? "hsl(var(--success))" : "hsl(var(--danger))"} 
                      height={400}
                    />
                  ) : (
                    <div className="h-full flex items-center justify-center text-muted-foreground">Chart data unavailable</div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>About {coin.name}</CardTitle>
              </CardHeader>
              <CardContent>
                {coin.description?.en ? (
                  <div 
                    className="prose prose-sm dark:prose-invert max-w-none text-muted-foreground
                      prose-a:text-primary hover:prose-a:underline prose-p:leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: coin.description.en }}
                  />
                ) : (
                  <p className="text-muted-foreground">No description available.</p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar Stats */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Market Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center py-2 border-b border-border">
                  <span className="text-sm text-muted-foreground">Market Cap</span>
                  <span className="font-mono font-medium">{formatCurrency(coin.market_data?.market_cap?.[currency] || 0, currency, 0)}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-border">
                  <span className="text-sm text-muted-foreground">Fully Diluted Val</span>
                  <span className="font-mono font-medium">{formatCurrency(coin.market_data?.fully_diluted_valuation?.[currency] || 0, currency, 0)}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-border">
                  <span className="text-sm text-muted-foreground">24h Volume</span>
                  <span className="font-mono font-medium">{formatCurrency(coin.market_data?.total_volume?.[currency] || 0, currency, 0)}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-border">
                  <span className="text-sm text-muted-foreground">Circulating Supply</span>
                  <span className="font-mono font-medium">{formatCompactNumber(coin.market_data?.circulating_supply || 0)}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-border">
                  <span className="text-sm text-muted-foreground">Total Supply</span>
                  <span className="font-mono font-medium">{coin.market_data?.total_supply ? formatCompactNumber(coin.market_data.total_supply) : '∞'}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-border">
                  <span className="text-sm text-muted-foreground">Max Supply</span>
                  <span className="font-mono font-medium">{coin.market_data?.max_supply ? formatCompactNumber(coin.market_data.max_supply) : '∞'}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Historical Info</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center py-2 border-b border-border">
                  <div className="flex flex-col">
                    <span className="text-sm text-muted-foreground">All Time High</span>
                    <span className="text-xs text-muted-foreground">{new Date(coin.market_data?.ath_date?.[currency] || '').toLocaleDateString()}</span>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="font-mono font-medium">{formatCurrency(coin.market_data?.ath?.[currency] || 0, currency)}</span>
                    <span className="text-xs text-danger">{coin.market_data?.ath_change_percentage?.[currency]?.toFixed(2)}%</span>
                  </div>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-border">
                  <div className="flex flex-col">
                    <span className="text-sm text-muted-foreground">All Time Low</span>
                    <span className="text-xs text-muted-foreground">{new Date(coin.market_data?.atl_date?.[currency] || '').toLocaleDateString()}</span>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="font-mono font-medium">{formatCurrency(coin.market_data?.atl?.[currency] || 0, currency)}</span>
                    <span className="text-xs text-success">+{coin.market_data?.atl_change_percentage?.[currency]?.toFixed(2)}%</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Links</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {coin.links?.homepage?.[0] && (
                  <a href={coin.links.homepage[0]} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-2 rounded-md hover:bg-muted transition-colors">
                    <Globe className="h-5 w-5 text-muted-foreground" />
                    <span className="font-medium">Website</span>
                    <ExternalLink className="h-3 w-3 ml-auto text-muted-foreground" />
                  </a>
                )}
                {coin.links?.repos_url?.github?.[0] && (
                  <a href={coin.links.repos_url.github[0]} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-2 rounded-md hover:bg-muted transition-colors">
                    <SiGithub className="h-5 w-5 text-muted-foreground" />
                    <span className="font-medium">Source Code</span>
                    <ExternalLink className="h-3 w-3 ml-auto text-muted-foreground" />
                  </a>
                )}
                {coin.links?.twitter_screen_name && (
                  <a href={`https://twitter.com/${coin.links.twitter_screen_name}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-2 rounded-md hover:bg-muted transition-colors">
                    <SiX className="h-5 w-5 text-muted-foreground" />
                    <span className="font-medium">Twitter</span>
                    <ExternalLink className="h-3 w-3 ml-auto text-muted-foreground" />
                  </a>
                )}
                {coin.links?.subreddit_url && (
                  <a href={coin.links.subreddit_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-2 rounded-md hover:bg-muted transition-colors">
                    <SiReddit className="h-5 w-5 text-muted-foreground" />
                    <span className="font-medium">Reddit</span>
                    <ExternalLink className="h-3 w-3 ml-auto text-muted-foreground" />
                  </a>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}
