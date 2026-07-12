import { useState, useMemo } from "react";
import { Layout } from "@/components/layout";
import { usePortfolio } from "@/contexts/portfolio-context";
import { useCurrency, formatCurrency } from "@/contexts/currency-context";
import { useQuery } from "@tanstack/react-query";
import { coingecko } from "@/api/coingecko-client";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Wallet, Plus, Trash2, ArrowUpRight, ArrowDownRight, Search } from "lucide-react";
import { useSearchCoins } from "@/api/queries";
import { useDebounce } from "@/hooks/use-debounce";
import { Loader } from "@/components/loader";

const COLORS = [
  'hsl(var(--chart-1))',
  'hsl(var(--chart-2))',
  'hsl(var(--chart-3))',
  'hsl(var(--chart-4))',
  'hsl(var(--chart-5))',
];

export default function Portfolio() {
  const { holdings, addHolding, removeHolding } = usePortfolio();
  const { currency, currencySymbol } = useCurrency();
  
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebounce(searchQuery, 500);
  const [selectedCoin, setSelectedCoin] = useState<any>(null);
  const [quantity, setQuantity] = useState("");
  const [buyPrice, setBuyPrice] = useState("");

  const { data: searchResults, isLoading: isSearchLoading } = useSearchCoins(debouncedSearch);

  // Fetch current prices
  const coinIds = [...new Set(holdings.map(h => h.coinId))].join(',');
  const { data: prices, isLoading: isPricesLoading } = useQuery({
    queryKey: ['portfolio-prices-full', coinIds, currency],
    queryFn: async () => {
      if (!coinIds) return {};
      const { data } = await coingecko.get(
        `/simple/price?ids=${coinIds}&vs_currencies=${currency}&include_24hr_change=true`
      );
      return data;
    },
    enabled: holdings.length > 0,
    staleTime: 60000,
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCoin || !quantity || !buyPrice) return;
    
    addHolding({
      coinId: selectedCoin.id,
      symbol: selectedCoin.symbol,
      name: selectedCoin.name,
      quantity: Number(quantity),
      buyPrice: Number(buyPrice)
    });
    
    setIsAddOpen(false);
    setSelectedCoin(null);
    setSearchQuery("");
    setQuantity("");
    setBuyPrice("");
  };

  const stats = useMemo(() => {
    if (!prices || holdings.length === 0) return { totalValue: 0, totalCost: 0, allocationData: [] };

    let totalValue = 0;
    let totalCost = 0;
    
    const allocationMap: Record<string, { name: string, value: number }> = {};

    holdings.forEach(item => {
      const currentPrice = prices[item.coinId]?.[currency] || 0;
      const value = item.quantity * currentPrice;
      
      totalValue += value;
      totalCost += item.quantity * item.buyPrice;

      if (value > 0) {
        if (!allocationMap[item.symbol]) {
          allocationMap[item.symbol] = { name: item.symbol.toUpperCase(), value: 0 };
        }
        allocationMap[item.symbol].value += value;
      }
    });

    return {
      totalValue,
      totalCost,
      profitLoss: totalValue - totalCost,
      profitLossPercentage: totalCost > 0 ? ((totalValue - totalCost) / totalCost) * 100 : 0,
      allocationData: Object.values(allocationMap).sort((a, b) => b.value - a.value)
    };
  }, [holdings, prices, currency]);

  return (
    <Layout>
      <div className="space-y-6 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-md">
              <Wallet className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Portfolio</h1>
              <p className="text-sm text-muted-foreground">Manage your assets and track performance</p>
            </div>
          </div>

          <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                Add Asset
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Add Transaction</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleAddSubmit} className="space-y-4 pt-4">
                {!selectedCoin ? (
                  <div className="space-y-4">
                    <div className="space-y-2 relative">
                      <Label>Search Coin</Label>
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          placeholder="Bitcoin, ETH..."
                          className="pl-9"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                        />
                      </div>
                      
                      {searchQuery.length > 1 && (
                        <div className="absolute top-full left-0 right-0 mt-1 bg-card border border-border rounded-md shadow-lg overflow-hidden z-50 max-h-60 overflow-y-auto">
                          {isSearchLoading ? (
                            <div className="p-4 flex justify-center"><Loader /></div>
                          ) : searchResults?.coins?.length > 0 ? (
                            searchResults.coins.slice(0, 10).map((coin: any) => (
                              <div
                                key={coin.id}
                                className="flex items-center gap-2 p-2 hover:bg-muted cursor-pointer"
                                onClick={() => setSelectedCoin(coin)}
                              >
                                <img src={coin.thumb} alt={coin.name} className="w-5 h-5 rounded-full" />
                                <span className="font-medium text-sm">{coin.name}</span>
                                <span className="text-xs text-muted-foreground uppercase">{coin.symbol}</span>
                              </div>
                            ))
                          ) : (
                            <div className="p-4 text-center text-sm text-muted-foreground">No results found</div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 border border-border rounded-md bg-muted/50">
                      <div className="flex items-center gap-2">
                        <img src={selectedCoin.thumb} alt={selectedCoin.name} className="w-6 h-6 rounded-full" />
                        <span className="font-medium">{selectedCoin.name}</span>
                        <span className="text-xs text-muted-foreground uppercase">{selectedCoin.symbol}</span>
                      </div>
                      <Button variant="ghost" size="sm" onClick={() => setSelectedCoin(null)}>Change</Button>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="quantity">Quantity</Label>
                      <Input
                        id="quantity"
                        type="number"
                        step="any"
                        min="0"
                        required
                        placeholder="0.00"
                        value={quantity}
                        onChange={(e) => setQuantity(e.target.value)}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="price">Buy Price (in {currency.toUpperCase()})</Label>
                      <Input
                        id="price"
                        type="number"
                        step="any"
                        min="0"
                        required
                        placeholder="0.00"
                        value={buyPrice}
                        onChange={(e) => setBuyPrice(e.target.value)}
                      />
                    </div>

                    <Button type="submit" className="w-full">Save Transaction</Button>
                  </div>
                )}
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {holdings.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center bg-card rounded-lg border border-border min-h-[400px]">
            <Wallet className="h-16 w-16 text-muted-foreground mb-4 opacity-50" />
            <h3 className="text-xl font-semibold mb-2">Your portfolio is empty</h3>
            <p className="text-muted-foreground max-w-md mb-6">
              Add assets you own to track their performance, profit, and loss in real-time.
            </p>
            <Button onClick={() => setIsAddOpen(true)} className="gap-2">
              <Plus className="h-4 w-4" />
              Add First Transaction
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Overview</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div>
                      <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Total Balance</span>
                      <div className="text-4xl font-bold font-mono tracking-tight mt-1">
                        {isPricesLoading ? "..." : formatCurrency(stats.totalValue, currency)}
                      </div>
                    </div>
                    
                    <div className="pt-4 border-t border-border">
                      <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">All-Time Profit/Loss</span>
                      <div className={`flex items-center text-xl font-bold font-mono tracking-tight mt-1 ${stats.profitLoss >= 0 ? 'text-success' : 'text-danger'}`}>
                        {isPricesLoading ? "..." : (
                          <>
                            {stats.profitLoss >= 0 ? "+" : ""}{formatCurrency(stats.profitLoss, currency)}
                            <span className="ml-2 text-base font-sans bg-background px-2 py-0.5 rounded-sm">
                              {stats.profitLoss >= 0 ? "+" : ""}{stats.profitLossPercentage.toFixed(2)}%
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                    
                    <div className="pt-4 border-t border-border">
                      <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Asset Allocation</span>
                      <div className="h-[200px] w-full mt-4">
                        {isPricesLoading ? (
                          <div className="h-full flex items-center justify-center"><Loader /></div>
                        ) : (
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie
                                data={stats.allocationData}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={80}
                                paddingAngle={2}
                                dataKey="value"
                                stroke="none"
                              >
                                {stats.allocationData.map((_, index) => (
                                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                              </Pie>
                              <RechartsTooltip 
                                content={({ active, payload }) => {
                                  if (active && payload && payload.length) {
                                    return (
                                      <div className="bg-popover border border-border p-2 rounded shadow-md text-sm font-medium text-foreground">
                                        <span className="font-bold">{payload[0].name}: </span>
                                        {formatCurrency(payload[0].value, currency)}
                                      </div>
                                    );
                                  }
                                  return null;
                                }}
                              />
                            </PieChart>
                          </ResponsiveContainer>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Your Assets</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="w-full overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-y border-border">
                        <tr>
                          <th className="px-4 py-3">Asset</th>
                          <th className="px-4 py-3 text-right">Price</th>
                          <th className="px-4 py-3 text-right">Holdings</th>
                          <th className="px-4 py-3 text-right">Avg. Buy</th>
                          <th className="px-4 py-3 text-right">Profit/Loss</th>
                          <th className="px-4 py-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {holdings.map((item) => {
                          const currentPrice = prices?.[item.coinId]?.[currency] || 0;
                          const change24h = prices?.[item.coinId]?.[`${currency}_24h_change`] || 0;
                          
                          const currentValue = item.quantity * currentPrice;
                          const totalCost = item.quantity * item.buyPrice;
                          const profit = currentValue - totalCost;
                          const profitPercentage = totalCost > 0 ? (profit / totalCost) * 100 : 0;
                          const isProfit = profit >= 0;

                          return (
                            <tr key={item.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                              <td className="px-4 py-4">
                                <div className="flex flex-col">
                                  <span className="font-bold">{item.name}</span>
                                  <span className="text-xs text-muted-foreground uppercase">{item.symbol}</span>
                                </div>
                              </td>
                              <td className="px-4 py-4 text-right font-mono">
                                {isPricesLoading ? "..." : (
                                  <div className="flex flex-col items-end">
                                    <span>{formatCurrency(currentPrice, currency)}</span>
                                    <span className={`text-xs ${change24h >= 0 ? 'text-success' : 'text-danger'} flex items-center`}>
                                      {change24h >= 0 ? <ArrowUpRight className="h-3 w-3 mr-0.5" /> : <ArrowDownRight className="h-3 w-3 mr-0.5" />}
                                      {Math.abs(change24h).toFixed(2)}%
                                    </span>
                                  </div>
                                )}
                              </td>
                              <td className="px-4 py-4 text-right font-mono">
                                <div className="flex flex-col items-end">
                                  <span>{isPricesLoading ? "..." : formatCurrency(currentValue, currency)}</span>
                                  <span className="text-xs text-muted-foreground uppercase">{item.quantity} {item.symbol}</span>
                                </div>
                              </td>
                              <td className="px-4 py-4 text-right font-mono text-muted-foreground">
                                {formatCurrency(item.buyPrice, currency)}
                              </td>
                              <td className="px-4 py-4 text-right font-mono">
                                {isPricesLoading ? "..." : (
                                  <div className={`flex flex-col items-end ${isProfit ? 'text-success' : 'text-danger'}`}>
                                    <span>{isProfit ? '+' : ''}{formatCurrency(profit, currency)}</span>
                                    <span className="text-xs">{isProfit ? '+' : ''}{profitPercentage.toFixed(2)}%</span>
                                  </div>
                                )}
                              </td>
                              <td className="px-4 py-4 text-right">
                                <Button 
                                  variant="ghost" 
                                  size="icon" 
                                  className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                                  onClick={() => removeHolding(item.id)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
