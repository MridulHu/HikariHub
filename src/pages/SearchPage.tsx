import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Search, SlidersHorizontal } from "lucide-react";

import {
  searchHiAnime,
  searchHiAnimeAdvanced,
  type HiAnimeAdvancedParams,
  searchMangadex,
  searchMovies,
} from "@/lib/api";

import MediaCard from "@/components/MediaCard";
import MediaCardSkeleton from "@/components/MediaCardSkeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";

type MediaFilter = "anime" | "manga" | "movie";

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [filter, setFilter] = useState<MediaFilter>("anime");
  const [advancedFilters, setAdvancedFilters] =
    useState<HiAnimeAdvancedParams>({});
  const [showFilters, setShowFilters] = useState(false);

  const debouncedQuery = useDebounce(query, 400);

  useEffect(() => {
    if (searchParams.get("q") && !query) {
      setQuery(searchParams.get("q")!);
    }
  }, []);

  const { data = [], isLoading } = useQuery<any[]>({
    queryKey: ["search", filter, debouncedQuery, advancedFilters],
    queryFn: async () => {
      // ======================
      // 🔥 ANIME
      // ======================
      if (filter === "anime") {
        const hasFilters = Object.entries(advancedFilters).some(
          ([key, value]) =>
            key !== "keyword" &&
            value !== undefined &&
            value !== ""
        );

        // ✅ Advanced search only if real filters are selected
        if (hasFilters) {
          const res = await searchHiAnimeAdvanced({
            page: 1,
            ...advancedFilters,
            keyword: debouncedQuery || undefined,
          });

          return res.results;
        }

        // ✅ Normal search (official /anime/hianime/{query})
        if (debouncedQuery) {
          const res = await searchHiAnime(debouncedQuery, 1);
          return res.results;
        }

        return [];
      }

      // ======================
      // 🔥 MANGA
      // ======================
      if (filter === "manga") {
        if (!debouncedQuery) return [];
        const res = await searchMangadex(debouncedQuery, 1);
        return res.results;
      }

      // ======================
      // 🔥 MOVIES
      // ======================
      if (filter === "movie") {
  if (!debouncedQuery) return [];
  const res = await searchMovies(debouncedQuery, 1);
  return res.results;
}

      return [];
    },
    staleTime: 10 * 60 * 1000,
  });

  return (
    <div className="container mx-auto px-4 pt-24 pb-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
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
        <div className="glass-card px-4 py-3 mb-4">
          <div className="flex items-center gap-3">
            <Search className="h-5 w-5 text-muted-foreground shrink-0" />

            <input
              type="text"
              placeholder="Search..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSearchParams(
                  e.target.value ? { q: e.target.value } : {}
                );
              }}
              className="bg-transparent text-foreground placeholder:text-muted-foreground outline-none w-full"
            />

            <Button
              variant="secondary"
              size="sm"
              disabled={filter !== "anime"}
              onClick={() => setShowFilters((prev) => !prev)}
              className="shrink-0"
            >
              <SlidersHorizontal className="h-4 w-4 mr-2" />
              Filters
            </Button>
          </div>
        </div>

        {/* Advanced Filters */}
        {filter === "anime" && showFilters && (
          <div className="glass-card p-4 mb-6 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">

            <select
              className="bg-muted p-2 rounded"
              onChange={(e) =>
                setAdvancedFilters((p) => ({
                  ...p,
                  type: e.target.value as any,
                }))
              }
            >
              <option value="">Type</option>
              <option value="tv">TV</option>
              <option value="movie">Movie</option>
              <option value="ova">OVA</option>
              <option value="ona">ONA</option>
              <option value="special">Special</option>
            </select>

            <select
              className="bg-muted p-2 rounded"
              onChange={(e) =>
                setAdvancedFilters((p) => ({
                  ...p,
                  status: e.target.value as any,
                }))
              }
            >
              <option value="">Status</option>
              <option value="currently-airing">Currently Airing</option>
              <option value="finished-airing">Finished Airing</option>
            </select>

            <select
              className="bg-muted p-2 rounded"
              onChange={(e) =>
                setAdvancedFilters((p) => ({
                  ...p,
                  season: e.target.value as any,
                }))
              }
            >
              <option value="">Season</option>
              <option value="spring">Spring</option>
              <option value="summer">Summer</option>
              <option value="fall">Fall</option>
              <option value="winter">Winter</option>
            </select>

            <select
              className="bg-muted p-2 rounded"
              onChange={(e) =>
                setAdvancedFilters((p) => ({
                  ...p,
                  language: e.target.value as any,
                }))
              }
            >
              <option value="">Language</option>
              <option value="sub">Sub</option>
              <option value="dub">Dub</option>
            </select>

            <select
              className="bg-muted p-2 rounded"
              onChange={(e) =>
                setAdvancedFilters((p) => ({
                  ...p,
                  rated: e.target.value as any,
                }))
              }
            >
              <option value="">Rating</option>
              <option value="r">R</option>
              <option value="pg-13">PG-13</option>
              <option value="pg">PG</option>
            </select>

            <input
              type="number"
              placeholder="Min Score"
              className="bg-muted p-2 rounded"
              onChange={(e) =>
                setAdvancedFilters((p) => ({
                  ...p,
                  score: Number(e.target.value),
                }))
              }
            />

            <input
              type="text"
              placeholder="Genres (action,adventure)"
              className="bg-muted p-2 rounded col-span-2"
              onChange={(e) =>
                setAdvancedFilters((p) => ({
                  ...p,
                  genres: e.target.value,
                }))
              }
            />

            <select
              className="bg-muted p-2 rounded"
              onChange={(e) =>
                setAdvancedFilters((p) => ({
                  ...p,
                  sort: e.target.value as any,
                }))
              }
            >
              <option value="">Sort</option>
              <option value="recently-added">Recently Added</option>
              <option value="most-popular">Most Popular</option>
            </select>

            <button
              className="bg-destructive text-white rounded p-2"
              onClick={() => setAdvancedFilters({})}
            >
              Reset Filters
            </button>
          </div>
        )}
      </motion.div>

      {/* Results */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
        {isLoading
          ? Array.from({ length: 12 }).map((_, i) => (
              <MediaCardSkeleton key={i} />
            ))
          : data.map((item: any, i: number) => (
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

      {!isLoading && debouncedQuery && data.length === 0 && (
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