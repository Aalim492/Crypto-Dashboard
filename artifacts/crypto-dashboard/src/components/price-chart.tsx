import { useMemo } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar
} from "recharts";
import { formatCurrency, useCurrency } from "@/contexts/currency-context";
import { format } from "date-fns";

interface PriceChartProps {
  data: [number, number][]; // [timestamp, price]
  type?: "area" | "bar";
  color?: string;
  height?: number;
}

export function PriceChart({ data, type = "area", color = "hsl(var(--primary))", height = 300 }: PriceChartProps) {
  const { currency } = useCurrency();

  const formattedData = useMemo(() => {
    if (!data) return [];
    return data.map(([timestamp, value]) => ({
      date: timestamp,
      value: value,
    }));
  }, [data]);

  const min = useMemo(() => {
    if (!formattedData.length) return 0;
    return Math.min(...formattedData.map(d => d.value));
  }, [formattedData]);

  const max = useMemo(() => {
    if (!formattedData.length) return 0;
    return Math.max(...formattedData.map(d => d.value));
  }, [formattedData]);

  if (!formattedData.length) {
    return <div className="w-full h-full flex items-center justify-center text-muted-foreground">No data available</div>;
  }

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-popover border border-border p-3 rounded-md shadow-md">
          <p className="text-sm font-medium text-foreground mb-1">
            {format(new Date(label), "MMM d, yyyy HH:mm")}
          </p>
          <p className="text-sm font-mono" style={{ color: payload[0].color }}>
            {formatCurrency(payload[0].value, currency)}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer>
        {type === "area" ? (
          <AreaChart data={formattedData} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.3} />
                <stop offset="95%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
            <XAxis 
              dataKey="date" 
              tickFormatter={(tick) => format(new Date(tick), formattedData.length > 30 ? "MMM d" : "HH:mm")}
              minTickGap={50}
              tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis 
              domain={[min * 0.95, max * 1.05]}
              tickFormatter={(tick) => formatCurrency(tick, currency, 0)}
              tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
              axisLine={false}
              tickLine={false}
              width={80}
              orientation="right"
            />
            <Tooltip content={<CustomTooltip />} />
            <Area 
              type="monotone" 
              dataKey="value" 
              stroke={color} 
              strokeWidth={2}
              fillOpacity={1} 
              fill="url(#colorValue)" 
              isAnimationActive={true}
            />
          </AreaChart>
        ) : (
          <BarChart data={formattedData} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
            <XAxis 
              dataKey="date" 
              tickFormatter={(tick) => format(new Date(tick), formattedData.length > 30 ? "MMM d" : "HH:mm")}
              minTickGap={50}
              tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis 
              tickFormatter={(tick) => formatCurrency(tick, currency, 0)}
              tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
              axisLine={false}
              tickLine={false}
              width={80}
              orientation="right"
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="value" fill={color} isAnimationActive={false} />
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}
