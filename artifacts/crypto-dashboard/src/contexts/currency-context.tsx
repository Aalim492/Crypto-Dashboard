import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type Currency = 'usd' | 'eur' | 'inr';

type CurrencyContextType = {
  currency: Currency;
  setCurrency: (c: Currency) => void;
  currencySymbol: string;
};

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrencyState] = useState<Currency>(() => {
    return (localStorage.getItem('crypto-currency') as Currency) || 'usd';
  });

  const setCurrency = (c: Currency) => {
    localStorage.setItem('crypto-currency', c);
    setCurrencyState(c);
  };

  const getSymbol = (c: Currency) => {
    switch(c) {
      case 'usd': return '$';
      case 'eur': return '€';
      case 'inr': return '₹';
      default: return '$';
    }
  };

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, currencySymbol: getSymbol(currency) }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error("useCurrency must be used within CurrencyProvider");
  return ctx;
}

export function formatCurrency(value: number, currency: string, maxDecimals = 2) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency.toUpperCase(),
    maximumFractionDigits: value < 1 ? (value < 0.01 ? 6 : 4) : maxDecimals,
    minimumFractionDigits: 0
  }).format(value);
}

export function formatCompactNumber(value: number) {
  return new Intl.NumberFormat('en-US', {
    notation: 'compact',
    maximumFractionDigits: 2
  }).format(value);
}
