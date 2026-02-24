import {
  useInfiniteQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { fetchRecentAnime } from "@/lib/api";
import MediaCard from "@/components/MediaCard";
import MediaCardSkeleton from "@/components/MediaCardSkeleton";
import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

const STORAGE_KEY = "anime_infinite_cache";
const ONE_DAY = 1000 * 60 * 60 * 24;

export default function AnimePage() {
  const queryClient = useQueryClient();
  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
  window.scrollTo({ top: 0, behavior: "instant" });
}, []);

  // ==========================
  // Load Cached Data
  // ==========================
  const getInitialData = () => {
    if (typeof window === "undefined") return undefined;

    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return undefined;

    try {
      const parsed = JSON.parse(raw);

      if (Date.now() - parsed.timestamp > ONE_DAY) {
        localStorage.removeItem(STORAGE_KEY);
        return undefined;
      }

      return parsed.data;
    } catch {
      return undefined;
    }
  };

  // ==========================
  // Infinite Query
  // ==========================
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isError,
  } = useInfiniteQuery({
    queryKey: ["anime-infinite"],
    queryFn: ({ pageParam }) => fetchRecentAnime(pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.hasNextPage
        ? lastPage.currentPage + 1
        : undefined,
    staleTime: ONE_DAY,
    initialData: getInitialData(),
  });

  // ==========================
  // Save to localStorage
  // ==========================
  useEffect(() => {
    if (!data) return;

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        timestamp: Date.now(),
        data,
      })
    );
  }, [data]);

  // ==========================
  // Prefetch Next Page
  // ==========================
  useEffect(() => {
    if (!data?.pages.length) return;

    const lastPage =
      data.pages[data.pages.length - 1];

    if (lastPage.hasNextPage) {
      queryClient.prefetchInfiniteQuery({
        queryKey: ["anime-infinite"],
        queryFn: ({ pageParam }) =>
          fetchRecentAnime(pageParam),
        initialPageParam: lastPage.currentPage + 1,
      });
    }
  }, [data, queryClient]);

  // ==========================
  // Infinite Scroll Observer
  // ==========================
  useEffect(() => {
    if (!loadMoreRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (
          entries[0].isIntersecting &&
          hasNextPage &&
          !isFetchingNextPage
        ) {
          fetchNextPage();
        }
      },
      { threshold: 0.5 }
    );

    observer.observe(loadMoreRef.current);

    return () => observer.disconnect();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  const anime =
    data?.pages.flatMap((page) => page.results) ?? [];

  const isInitialLoading = !data;

  return (
    <div className="relative pt-40 container mx-auto px-4">

      {/* ✅ Floating Back Button */}
      <button
        onClick={() => {
          if (window.history.length > 1) {
            navigate(-1);
          } else {
            navigate("/");
          }
        }}
        className="absolute top-6 left-6 z-20 flex items-center gap-2 
                   bg-black/50 backdrop-blur-sm 
                   hover:bg-black/70 
                   text-white text-sm 
                   px-3 py-1.5 rounded-md 
                   transition mt-20"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      <h1 className="text-3xl font-display font-bold mb-8">
        Recently Updated Anime
      </h1>

      <div className="grid grid-cols-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4">

        {/* Initial Skeleton */}
        {isInitialLoading &&
          Array.from({ length: 18 }).map((_, i) => (
            <MediaCardSkeleton key={i} />
          ))}

        {/* Real Cards */}
        {anime.map((item, i) => (
          <MediaCard
            key={`${item.id}-${i}`}
            id={item.id}
            title={item.title}
            image={item.image}
            rating={item.rating}
            type="anime"
            index={i}
          />
        ))}

        {/* Next Page Skeletons */}
        {isFetchingNextPage &&
          Array.from({ length: 6 }).map((_, i) => (
            <MediaCardSkeleton key={`next-${i}`} />
          ))}
      </div>

      {/* Infinite Trigger */}
      <div ref={loadMoreRef} className="h-1" />

      {!hasNextPage && !isInitialLoading && (
        <div className="text-center text-xs text-muted-foreground mt-6">
          No more results
        </div>
      )}

      {isError && (
        <div className="text-center text-red-500 mt-6">
          Failed to load anime.
        </div>
      )}
    </div>
  );
}