import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type PortfolioItem = {
  id: string; // the internal ID for editing
  coinId: string; // the coingecko ID
  symbol: string;
  name: string;
  quantity: number;
  buyPrice: number;
  dateAdded: number;
};

type PortfolioContextType = {
  holdings: PortfolioItem[];
  addHolding: (item: Omit<PortfolioItem, 'id' | 'dateAdded'>) => void;
  removeHolding: (id: string) => void;
  updateHolding: (id: string, updates: Partial<PortfolioItem>) => void;
};

const PortfolioContext = createContext<PortfolioContextType | undefined>(undefined);

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const [holdings, setHoldings] = useState<PortfolioItem[]>(() => {
    const saved = localStorage.getItem('crypto-portfolio');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('crypto-portfolio', JSON.stringify(holdings));
  }, [holdings]);

  const addHolding = (item: Omit<PortfolioItem, 'id' | 'dateAdded'>) => {
    const newItem: PortfolioItem = {
      ...item,
      id: Math.random().toString(36).substring(2, 9),
      dateAdded: Date.now()
    };
    setHoldings(prev => [...prev, newItem]);
  };

  const removeHolding = (id: string) => {
    setHoldings(prev => prev.filter(h => h.id !== id));
  };

  const updateHolding = (id: string, updates: Partial<PortfolioItem>) => {
    setHoldings(prev => prev.map(h => h.id === id ? { ...h, ...updates } : h));
  };

  return (
    <PortfolioContext.Provider value={{ holdings, addHolding, removeHolding, updateHolding }}>
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) throw new Error("usePortfolio must be used within PortfolioProvider");
  return ctx;
}
