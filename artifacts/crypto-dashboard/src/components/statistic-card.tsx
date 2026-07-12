import { ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { TrendingDown, TrendingUp } from "lucide-react";

interface StatisticCardProps {
  title: string;
  value: string | ReactNode;
  subtitle?: string;
  trend?: number;
  icon?: ReactNode;
  className?: string;
}

export function StatisticCard({ title, value, subtitle, trend, icon, className }: StatisticCardProps) {
  return (
    <Card className={cn("overflow-hidden bg-card border-border", className)}>
      <CardContent className="p-6">
        <div className="flex justify-between items-start">
          <div className="flex flex-col space-y-2">
            <span className="text-sm font-medium text-muted-foreground">{title}</span>
            <span className="text-2xl font-bold font-mono tracking-tight">{value}</span>
            
            {(subtitle || trend !== undefined) && (
              <div className="flex items-center mt-1 space-x-2">
                {trend !== undefined && (
                  <span className={cn(
                    "flex items-center text-xs font-medium px-1.5 py-0.5 rounded-sm",
                    trend > 0 ? "text-success bg-success/10" : 
                    trend < 0 ? "text-danger bg-danger/10" : 
                    "text-muted-foreground bg-muted"
                  )}>
                    {trend > 0 ? <TrendingUp className="h-3 w-3 mr-1" /> : 
                     trend < 0 ? <TrendingDown className="h-3 w-3 mr-1" /> : null}
                    {Math.abs(trend).toFixed(2)}%
                  </span>
                )}
                {subtitle && <span className="text-xs text-muted-foreground">{subtitle}</span>}
              </div>
            )}
          </div>
          {icon && (
            <div className="p-3 bg-muted rounded-md border border-border">
              {icon}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
