import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { Search, X, TrendingUp } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useSearchCoins } from "@/api/queries";
import { useDebounce } from "@/hooks/use-debounce";
import { formatCurrency } from "@/contexts/currency-context";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function SearchBar() {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const debouncedQuery = useDebounce(query, 500);
  const { data, isLoading } = useSearchCoins(debouncedQuery);
  const [_, setLocation] = useLocation();
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (id: string) => {
    setLocation(`/coins/${id}`);
    setIsOpen(false);
    setQuery("");
  };

  return (
    <div className="relative w-full max-w-md" ref={searchRef}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Search coins, symbols..."
          className="w-full pl-9 bg-muted/50 border-transparent focus-visible:ring-primary focus-visible:bg-background transition-all"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
        />
        {query && (
          <button
            onClick={() => setQuery("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {isOpen && query.length > 1 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-card border border-border rounded-md shadow-lg overflow-hidden z-50 max-h-96 overflow-y-auto">
          {isLoading ? (
            <div className="p-4 flex justify-center">
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
            </div>
          ) : data?.coins?.length > 0 ? (
            <div className="py-2">
              <div className="px-4 py-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Search Results
              </div>
              {data.coins.slice(0, 8).map((coin: any) => (
                <div
                  key={coin.id}
                  className="flex items-center gap-3 px-4 py-2 hover:bg-muted cursor-pointer transition-colors"
                  onClick={() => handleSelect(coin.id)}
                >
                  <img src={coin.thumb} alt={coin.name} className="w-6 h-6 rounded-full" />
                  <div className="flex flex-col flex-1">
                    <span className="font-medium text-sm">{coin.name}</span>
                    <span className="text-xs text-muted-foreground uppercase">{coin.symbol}</span>
                  </div>
                  {coin.market_cap_rank && (
                    <span className="text-xs text-muted-foreground bg-muted-foreground/10 px-2 py-0.5 rounded">
                      #{coin.market_cap_rank}
                    </span>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="p-4 text-center text-sm text-muted-foreground">
              No results found for "{query}"
            </div>
          )}
        </div>
      )}
    </div>
  );
}
