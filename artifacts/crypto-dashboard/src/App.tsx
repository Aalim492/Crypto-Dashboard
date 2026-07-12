import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Route, Switch, Router as WouterRouter } from 'wouter';
import { ThemeProvider } from '@/components/theme-provider';
import { ErrorBoundary } from '@/components/error-boundary';
import { CurrencyProvider } from '@/contexts/currency-context';
import { WatchlistProvider } from '@/contexts/watchlist-context';
import { PortfolioProvider } from '@/contexts/portfolio-context';

import Dashboard from '@/pages/dashboard';
import Markets from '@/pages/markets';
import CoinDetails from '@/pages/coin-details';
import Watchlist from '@/pages/watchlist';
import Portfolio from '@/pages/portfolio';
import News from '@/pages/news';
import Settings from '@/pages/settings';
import NotFound from '@/pages/not-found';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/markets" component={Markets} />
      <Route path="/coins/:id" component={CoinDetails} />
      <Route path="/watchlist" component={Watchlist} />
      <Route path="/portfolio" component={Portfolio} />
      <Route path="/news" component={News} />
      <Route path="/settings" component={Settings} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
    <ThemeProvider defaultTheme="dark" storageKey="crypto-theme">
      <QueryClientProvider client={queryClient}>
        <CurrencyProvider>
          <WatchlistProvider>
            <PortfolioProvider>
              <TooltipProvider>
                <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
                  <Router />
                </WouterRouter>
                <Toaster />
              </TooltipProvider>
            </PortfolioProvider>
          </WatchlistProvider>
        </CurrencyProvider>
      </QueryClientProvider>
    </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
