import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Search, SlidersHorizontal } from "lucide-react";
import axios from "axios";

import { searchAnime, searchManga, searchMovies } from "@/lib/api";
import MediaCard from "@/components/MediaCard";
import MediaCardSkeleton from "@/components/MediaCardSkeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";

type MediaFilter = "anime" | "manga" | "movie";

interface AdvancedFilters {
  type?: string;
  status?: string;
  season?: string;
  genres?: string;
}

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [filter, setFilter] = useState<MediaFilter>("anime");
  const [advancedFilters, setAdvancedFilters] = useState<AdvancedFilters>({});
  const debouncedQuery = useDebounce(query, 400);

  useEffect(() => {
    if (searchParams.get("q") && !query) {
      setQuery(searchParams.get("q")!);
    }
  }, []);

  const { data, isLoading } = useQuery({
    queryKey: ["search", filter, debouncedQuery, advancedFilters],
    queryFn: async () => {
      if (!debouncedQuery) return [];

      // 🔥 Anime Advanced Search
      if (filter === "anime" && Object.keys(advancedFilters).length > 0) {
        const { data } = await axios.get(
          "https://api.consumet.org/anime/hianime/advanced-search",
          {
            params: {
              keyword: debouncedQuery,
              page: 1,
              ...advancedFilters,
            },
          }
        );
        return data.results;
      }

      // Normal search
      if (filter === "anime") return searchAnime(debouncedQuery);
      if (filter === "manga") return searchManga(debouncedQuery);
      return searchMovies(debouncedQuery);
    },
    staleTime: 10 * 60 * 1000,
    enabled: !!debouncedQuery,
  });

  return (
    <div className="container mx-auto px-4 pt-24 pb-12">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">

        {/* Title + Tabs */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-foreground whitespace-nowrap">
            Search
          </h1>

          <Tabs value={filter} onValueChange={(v) => setFilter(v as MediaFilter)}>
            <TabsList className="bg-muted whitespace-nowrap">
              <TabsTrigger value="anime">Anime</TabsTrigger>
              <TabsTrigger value="manga">Manga</TabsTrigger>
              <TabsTrigger value="movie">Movies</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Search Bar */}
        <div className="glass-card px-4 py-3 mb-6">
          <div className="flex items-center gap-3">
            <Search className="h-5 w-5 text-muted-foreground shrink-0" />

            <input
              type="text"
              placeholder="Search..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSearchParams(e.target.value ? { q: e.target.value } : {});
              }}
              className="bg-transparent text-foreground placeholder:text-muted-foreground outline-none w-full"
            />

            {/* 🔘 Advanced Filter Button */}
            <Button
              variant="secondary"
              size="sm"
              disabled={filter !== "anime"}
              onClick={() =>
                setAdvancedFilters({
                  type: "tv",
                  status: "currently-airing",
                })
              }
              className="shrink-0"
            >
              <SlidersHorizontal className="h-4 w-4 mr-2" />
              Filters
            </Button>
          </div>
        </div>
      </motion.div>

      {/* Results */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
        {isLoading
          ? Array.from({ length: 12 }).map((_, i) => (
              <MediaCardSkeleton key={i} />
            ))
          : data?.map((item: any, i: number) => (
              <MediaCard
                key={item.id}
                id={item.id}
                title={item.title}
                image={item.image}
                rating={item.rating}
                type={filter}
                index={i}
              />
            ))}
      </div>

      {!isLoading && debouncedQuery && (!data || data.length === 0) && (
        <p className="text-center text-muted-foreground mt-12">
          No results found
        </p>
      )}
    </div>
  );
}

function useDebounce(value: string, delay: number) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);

  return debounced;
}