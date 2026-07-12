import { useState, useMemo } from "react";
import { Link } from "wouter";
import { usePortfolio } from "@/contexts/portfolio-context";
import { useCurrency, formatCurrency } from "@/contexts/currency-context";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from "recharts";
import { useQuery } from "@tanstack/react-query";
import { coingecko } from "@/api/coingecko-client";
import { Loader } from "./loader";
import { Plus, Wallet, TrendingUp, TrendingDown, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

const COLORS = [
  'hsl(var(--chart-1))',
  'hsl(var(--chart-2))',
  'hsl(var(--chart-3))',
  'hsl(var(--chart-4))',
  'hsl(var(--chart-5))',
];

export function PortfolioCard() {
  const { holdings } = usePortfolio();
  const { currency } = useCurrency();

  // Fetch current prices for holdings
  const coinIds = [...new Set(holdings.map(h => h.coinId))].join(',');
  
  const { data: prices, isLoading } = useQuery({
    queryKey: ['portfolio-prices', coinIds, currency],
    queryFn: async () => {
      if (!coinIds) return {};
      const { data } = await coingecko.get(
        `/simple/price?ids=${coinIds}&vs_currencies=${currency}`
      );
      return data;
    },
    enabled: holdings.length > 0,
    staleTime: 60000,
  });

  const portfolioStats = useMemo(() => {
    if (!prices || holdings.length === 0) return null;

    let totalValue = 0;
    let totalCost = 0;
    
    // Calculate total value and cost
    holdings.forEach(item => {
      const currentPrice = prices[item.coinId]?.[currency] || 0;
      totalValue += item.quantity * currentPrice;
      totalCost += item.quantity * item.buyPrice;
    });

    const profitLoss = totalValue - totalCost;
    const profitLossPercentage = totalCost > 0 ? (profitLoss / totalCost) * 100 : 0;

    // Calculate allocation for pie chart
    const allocationMap = holdings.reduce((acc, item) => {
      const currentPrice = prices[item.coinId]?.[currency] || 0;
      const value = item.quantity * currentPrice;
      if (value > 0) {
        if (!acc[item.symbol]) {
          acc[item.symbol] = { name: item.symbol.toUpperCase(), value: 0 };
        }
        acc[item.symbol].value += value;
      }
      return acc;
    }, {} as Record<string, { name: string, value: number }>);

    const allocationData = Object.values(allocationMap).sort((a, b) => b.value - a.value);

    return { totalValue, totalCost, profitLoss, profitLossPercentage, allocationData };
  }, [holdings, prices, currency]);

  if (holdings.length === 0) {
    return (
      <Card className="h-full bg-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wallet className="h-5 w-5 text-primary" />
            Portfolio Summary
          </CardTitle>
          <CardDescription>Track your crypto holdings</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center py-8">
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
            <Wallet className="h-8 w-8 text-muted-foreground" />
          </div>
          <p className="text-muted-foreground mb-4">No assets in your portfolio yet</p>
          <Link href="/portfolio">
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Add Holdings
            </Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  if (isLoading || !portfolioStats) {
    return (
      <Card className="h-full bg-card">
        <CardContent className="flex items-center justify-center h-64">
          <Loader text="Calculating portfolio..." />
        </CardContent>
      </Card>
    );
  }

  const { totalValue, profitLoss, profitLossPercentage, allocationData } = portfolioStats;
  const isProfit = profitLoss >= 0;

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-popover border border-border p-2 rounded shadow-md text-sm font-medium text-foreground">
          <span className="font-bold">{payload[0].name}: </span>
          {formatCurrency(payload[0].value, currency)}
        </div>
      );
    }
    return null;
  };

  return (
    <Card className="h-full bg-card flex flex-col">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Total Balance</CardTitle>
        <div className="flex items-end justify-between">
          <div className="text-3xl font-bold font-mono tracking-tight">
            {formatCurrency(totalValue, currency)}
          </div>
        </div>
        <div className="flex items-center mt-2">
          <span className={`flex items-center text-sm font-medium px-2 py-1 rounded-sm ${isProfit ? 'text-success bg-success/10' : 'text-danger bg-danger/10'}`}>
            {isProfit ? <TrendingUp className="h-4 w-4 mr-1" /> : <TrendingDown className="h-4 w-4 mr-1" />}
            {formatCurrency(Math.abs(profitLoss), currency)} ({Math.abs(profitLossPercentage).toFixed(2)}%)
          </span>
          <span className="text-xs text-muted-foreground ml-2">All time</span>
        </div>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col min-h-[250px]">
        <div className="h-[200px] w-full mt-4">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={allocationData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={2}
                dataKey="value"
                stroke="none"
              >
                {allocationData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <RechartsTooltip content={<CustomTooltip />} />
              <Legend 
                layout="horizontal" 
                verticalAlign="bottom" 
                align="center"
                iconType="circle"
                wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-auto pt-4">
          <Link href="/portfolio">
            <Button variant="outline" className="w-full">View Details</Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
