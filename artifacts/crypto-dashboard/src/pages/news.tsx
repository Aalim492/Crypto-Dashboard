import { Layout } from "@/components/layout";
import { useNews } from "@/api/queries";
import { NewsCard } from "@/components/news-card";
import { Loader } from "@/components/loader";
import { ErrorState } from "@/components/error-state";
import { useState, useMemo } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Newspaper } from "lucide-react";

export default function News() {
  const { data: news, isLoading, error } = useNews();
  const [category, setCategory] = useState("ALL");

  const categories = useMemo(() => {
    if (!news) return ["ALL"];
    const cats = new Set<string>();
    cats.add("ALL");
    news.forEach((n: any) => {
      (n.categories || "").split("|").forEach((c: string) => {
        if (c.trim()) cats.add(c.trim());
      });
    });
    return Array.from(cats).sort();
  }, [news]);

  const filteredNews = useMemo(() => {
    if (!news) return [];
    if (category === "ALL") return news;
    return news.filter((n: any) => (n.categories || "").includes(category));
  }, [news, category]);

  return (
    <Layout>
      <div className="space-y-6 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-md">
              <Newspaper className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Crypto News</h1>
              <p className="text-sm text-muted-foreground">Latest updates from around the market</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Filter by category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map(c => (
                  <SelectItem key={c} value={c}>
                    {c === "ALL" ? "All News" : c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {isLoading ? (
          <div className="min-h-[400px] flex items-center justify-center">
            <Loader text="Fetching latest news..." />
          </div>
        ) : error ? (
          <ErrorState message="Failed to load news articles." />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredNews.map((article: any) => (
              <NewsCard key={article.id} article={article} />
            ))}
            {filteredNews.length === 0 && (
              <div className="col-span-full py-12 text-center text-muted-foreground">
                No news found for the selected category.
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}
