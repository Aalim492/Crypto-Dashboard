import { useState } from "react";
import { Layout } from "@/components/layout";
import { useTheme } from "@/components/theme-provider";
import { useCurrency } from "@/contexts/currency-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Settings as SettingsIcon, Moon, Sun, Monitor, DollarSign, Euro, Banknote, Globe } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";

export default function Settings() {
  const { theme, setTheme } = useTheme();
  const { currency, setCurrency } = useCurrency();
  const [language, setLanguage] = useState("en");

  return (
    <Layout>
      <div className="space-y-6 max-w-4xl mx-auto">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-md">
            <SettingsIcon className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
            <p className="text-sm text-muted-foreground">Manage your terminal preferences</p>
          </div>
        </div>

        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Appearance</CardTitle>
              <CardDescription>Customize how the terminal looks.</CardDescription>
            </CardHeader>
            <CardContent>
              <RadioGroup defaultValue={theme} onValueChange={(v: any) => setTheme(v)} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <RadioGroupItem value="light" id="light" className="peer sr-only" />
                  <Label
                    htmlFor="light"
                    className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                  >
                    <Sun className="mb-3 h-6 w-6" />
                    Light
                  </Label>
                </div>
                <div>
                  <RadioGroupItem value="dark" id="dark" className="peer sr-only" />
                  <Label
                    htmlFor="dark"
                    className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                  >
                    <Moon className="mb-3 h-6 w-6" />
                    Dark
                  </Label>
                </div>
                <div>
                  <RadioGroupItem value="system" id="system" className="peer sr-only" />
                  <Label
                    htmlFor="system"
                    className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                  >
                    <Monitor className="mb-3 h-6 w-6" />
                    System
                  </Label>
                </div>
              </RadioGroup>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Preferences</CardTitle>
              <CardDescription>Manage currency and locale.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <Label htmlFor="currency">Base Currency</Label>
                <div className="text-sm text-muted-foreground mb-2">All prices and portfolio values will be displayed in this currency.</div>
                <Select value={currency} onValueChange={(v: any) => setCurrency(v)}>
                  <SelectTrigger id="currency" className="w-full md:w-[300px]">
                    <SelectValue placeholder="Select currency" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="usd">
                      <div className="flex items-center gap-2"><DollarSign className="h-4 w-4" /> USD - US Dollar</div>
                    </SelectItem>
                    <SelectItem value="eur">
                      <div className="flex items-center gap-2"><Euro className="h-4 w-4" /> EUR - Euro</div>
                    </SelectItem>
                    <SelectItem value="inr">
                      <div className="flex items-center gap-2"><Banknote className="h-4 w-4" /> INR - Indian Rupee</div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Separator />

              <div className="space-y-3">
                <Label htmlFor="language">Language</Label>
                <div className="text-sm text-muted-foreground mb-2">UI label language (currently English only).</div>
                <Select value={language} onValueChange={setLanguage}>
                  <SelectTrigger id="language" className="w-full md:w-[300px]">
                    <Globe className="h-4 w-4 mr-2" />
                    <SelectValue placeholder="Select language" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="es" disabled>Español (Coming soon)</SelectItem>
                    <SelectItem value="fr" disabled>Français (Coming soon)</SelectItem>
                    <SelectItem value="ja" disabled>日本語 (Coming soon)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <div className="text-center text-sm text-muted-foreground pt-8 pb-4">
            <p>Data provided by CoinGecko API and CryptoCompare API</p>
            <p className="mt-1">Terminal v1.0.0</p>
          </div>
        </div>
      </div>
    </Layout>
  );
}
