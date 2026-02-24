import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { fetchMangaChapterPages } from "@/lib/api";

export default function MangaReaderPage() {
  const { chapterId } = useParams<{ chapterId: string }>();
  const decoded = chapterId ? decodeURIComponent(chapterId) : "";

  const { data, isLoading } = useQuery({
    queryKey: ["manga-pages", decoded],
    queryFn: () => fetchMangaChapterPages(decoded),
    staleTime: 10 * 60 * 1000,
    enabled: !!decoded,
  });

  const pages = data || [];

  return (
    <div className="pt-16 min-h-screen bg-background">
      <div className="max-w-3xl mx-auto px-2 py-8">
        <motion.h1
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-xl font-display font-bold text-foreground mb-6 text-center"
        >
          Reader
        </motion.h1>
        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="aspect-[2/3] shimmer rounded-lg" />
            ))}
          </div>
        ) : pages.length > 0 ? (
          <div className="space-y-2">
            {pages.map((page: any, i: number) => (
              <motion.img
                key={i}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.05 }}
                src={page.img}
                alt={`Page ${i + 1}`}
                className="w-full rounded"
                loading="lazy"
              />
            ))}
          </div>
        ) : (
          <p className="text-center text-muted-foreground">No pages available</p>
        )}
      </div>
    </div>
  );
}
