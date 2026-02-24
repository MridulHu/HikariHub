import { useQuery } from "@tanstack/react-query";
import {
  fetchRecentAnime,
  fetchPopularManga,
  fetchTrendingHiMovies,
  MangaResult,
  MovieResult,
} from "@/lib/api";
import HeroSection from "@/components/HeroSection";
import MediaRow from "@/components/MediaRow";
import { useEffect } from "react";

const Index = () => {
  // 🔹 Recent Anime
  const { data: animeData, isLoading: loadingAnime } =
    useQuery({
      queryKey: ["recent-anime"],
      queryFn: () => fetchRecentAnime(1),
      staleTime: 24 * 60 * 60 * 1000,
      refetchOnMount: false,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
    });

  const anime = animeData?.results ?? [];

  // 🔹 Popular Manga (page 1 only)
  const { data: mangaData, isLoading: loadingManga } =
    useQuery({
      queryKey: ["popular-manga"],
      queryFn: () => fetchPopularManga({ pageParam: 1 }),
      staleTime: 24 * 60 * 60 * 1000,
      refetchOnMount: false,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
    });

  const manga: MangaResult[] = mangaData?.results ?? [];

  // 🔹 Trending Movies (page 1 only)
  const { data: movieData, isLoading: loadingMovies } =
    useQuery({
      queryKey: ["himovies-trending"],
      queryFn: () =>
        fetchTrendingHiMovies({ pageParam: 1, type: "movie" }),
      staleTime: 24 * 60 * 60 * 1000,
      refetchOnMount: false,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
    });

  const movies: MovieResult[] = movieData?.results ?? [];

  useEffect(() => {
  window.scrollTo({ top: 0, behavior: "instant" });
}, []);

  return (
    <div>
      <HeroSection />

      <div className="container mx-auto px-4 space-y-10">
        <MediaRow
          title="Recent Updated Anime"
          items={anime}
          type="anime"
          loading={loadingAnime}
        />

        <MediaRow
          title="Trending Movies"
          items={movies}
          type="movie"
          loading={loadingMovies}
        />

        <MediaRow
          title="Popular Manga"
          items={manga}
          type="manga"
          loading={loadingManga}
        />
      </div>
    </div>
  );
};

export default Index;