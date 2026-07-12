import { format } from "date-fns";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";

export interface NewsArticle {
  id: string;
  imageurl: string;
  title: string;
  url: string;
  source_info: {
    name: string;
  };
  published_on: number;
  categories: string;
}

export function NewsCard({ article }: { article: NewsArticle }) {
  const categoryList = Array.from(
    new Set((article.categories || '').split('|').map((c) => c.trim()).filter(Boolean))
  ).slice(0, 2);

  return (
    <Card className="overflow-hidden hover:border-primary/50 transition-colors h-full flex flex-col group bg-card">
      <div className="aspect-video w-full overflow-hidden">
        <img 
          src={article.imageurl} 
          alt={article.title} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
      </div>
      <CardContent className="p-5 flex-1 flex flex-col">
        <div className="flex justify-between items-center mb-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-primary px-2 py-0.5 bg-primary/10 rounded-sm">
              {article.source_info.name}
            </span>
          </div>
          <span className="text-xs text-muted-foreground">
            {format(new Date(article.published_on * 1000), 'MMM d, yyyy')}
          </span>
        </div>
        <h3 className="font-bold text-base leading-tight mb-2 line-clamp-2 group-hover:text-primary transition-colors">
          <a href={article.url} target="_blank" rel="noopener noreferrer" className="after:absolute after:inset-0">
            {article.title}
          </a>
        </h3>
        <div className="mt-auto pt-4 flex gap-2 flex-wrap">
          {categoryList.map(cat => (
            <span key={cat} className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground bg-muted px-2 py-1 rounded-sm">
              {cat}
            </span>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
