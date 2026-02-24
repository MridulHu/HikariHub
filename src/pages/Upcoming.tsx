import { useInfiniteQuery } from "@tanstack/react-query";
import { fetchTopUpcomingAnime, AnimeResult } from "@/lib/api";
import MediaGrid from "@/components/MediaGrid";
import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

const Upcoming = () => {
  const navigate = useNavigate();
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  const {
    data,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ["upcoming-anime"],
    queryFn: fetchTopUpcomingAnime,
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.hasNextPage ? lastPage.nextPage : undefined,

    staleTime: 24 * 60 * 60 * 1000,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  const anime: AnimeResult[] =
    data?.pages.flatMap((page) => page.results) ?? [];

  // Intersection Observer
  useEffect(() => {
    if (!loadMoreRef.current || !hasNextPage) return;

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
      { rootMargin: "200px" }
    );

    observer.observe(loadMoreRef.current);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  return (
    <div className="container mx-auto px-4 py-10 space-y-8 mt-10">

      {/* 🔙 Top Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 mb-4 px-3 py-2 rounded-md bg-muted hover:bg-muted/70 transition"
      >
        <ArrowLeft size={18} />
        Back
      </button>

      <h1 className="text-4xl font-bold mb-6">
        Top Upcoming Anime
      </h1>

      {isLoading ? (
        <MediaGrid items={[]} type="anime" loading skeletonCount={12} />
      ) : (
        <>
          <MediaGrid items={anime} type="anime" />

          {isFetchingNextPage && (
            <div className="mt-6">
              <MediaGrid
                items={[]}
                type="anime"
                loading
                skeletonCount={6}
              />
            </div>
          )}

          <div ref={loadMoreRef} className="h-10" />
        </>
      )}
    </div>
  );
};

export default Upcoming;