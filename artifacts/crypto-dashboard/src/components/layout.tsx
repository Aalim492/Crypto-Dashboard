import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { 
  LayoutDashboard, 
  LineChart, 
  Star, 
  Wallet, 
  Newspaper, 
  Settings,
  Menu,
  Search
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { SearchBar } from "./search-bar";
import { SiBitcoin } from "react-icons/si";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/markets", label: "Markets", icon: LineChart },
  { href: "/watchlist", label: "Watchlist", icon: Star },
  { href: "/portfolio", label: "Portfolio", icon: Wallet },
  { href: "/news", label: "News", icon: Newspaper },
  { href: "/settings", label: "Settings", icon: Settings },
];

function NavLinks({ onClick }: { onClick?: () => void }) {
  const [location] = useLocation();

  return (
    <div className="flex flex-col space-y-2 mt-8">
      <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 px-4">Menu</div>
      {navItems.map((item) => {
        const isActive = location === item.href;
        return (
          <Link key={item.href} href={item.href} onClick={onClick}>
            <div
              className={cn(
                "flex items-center space-x-3 px-4 py-3 rounded-md transition-all cursor-pointer font-medium",
                isActive 
                  ? "bg-primary/10 text-primary border-r-2 border-primary" 
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <item.icon className={cn("h-5 w-5", isActive ? "text-primary" : "text-muted-foreground")} />
              <span>{item.label}</span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}

export function Sidebar() {
  return (
    <div className="hidden lg:flex w-64 flex-col fixed inset-y-0 z-50 bg-card border-r border-border">
      <div className="flex h-16 items-center px-6 border-b border-border">
        <Link href="/">
          <div className="flex items-center gap-2 cursor-pointer">
            <div className="bg-primary/20 p-1.5 rounded-md">
              <SiBitcoin className="h-6 w-6 text-primary" />
            </div>
            <span className="text-xl font-bold tracking-tight">TERMINAL</span>
          </div>
        </Link>
      </div>
      <div className="flex-1 overflow-y-auto px-3 py-4">
        <NavLinks />
      </div>
      <div className="p-4 border-t border-border">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center border border-border">
            <div className="w-2 h-2 rounded-full bg-success"></div>
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-medium">System Status</span>
            <span className="text-xs text-success">All systems operational</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 flex h-16 items-center gap-4 border-b border-border bg-card/80 backdrop-blur-md px-4 sm:px-6">
      <div className="lg:hidden">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon">
              <Menu className="h-5 w-5" />
              <span className="sr-only">Toggle navigation menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-64 p-0">
            <div className="flex h-16 items-center px-6 border-b border-border">
              <div className="flex items-center gap-2">
                <div className="bg-primary/20 p-1.5 rounded-md">
                  <SiBitcoin className="h-6 w-6 text-primary" />
                </div>
                <span className="text-xl font-bold tracking-tight">TERMINAL</span>
              </div>
            </div>
            <div className="px-3 py-4">
              <NavLinks />
            </div>
          </SheetContent>
        </Sheet>
      </div>
      <div className="flex-1">
        <SearchBar />
      </div>
    </header>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="lg:pl-64 flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
