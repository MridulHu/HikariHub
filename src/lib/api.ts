// ===============================
// API BASE URL (Render Instance)
// ===============================
const BASE_URL = "https://consumet-api-3dpe.onrender.com";

// ===============================
// TYPES
// ===============================

export interface AnimeResult {
  id: string;
  title: string | { romaji?: string; english?: string; native?: string };
  image: string;
  cover?: string;
  rating?: number;
  releaseDate?: string;
  type?: string;
  description?: string;
  genres?: string[];
  status?: string;
  totalEpisodes?: number;
  episodes?: Episode[];
}

export interface HiAnimeAdvancedParams {
  page?: number;
  keyword?: string; // ✅ must exist here
  type?: "movie" | "tv" | "ova" | "ona" | "special";
  status?: "currently-airing" | "finished-airing";
  rated?: "r" | "pg-13" | "pg";
  score?: number;
  season?: "spring" | "summer" | "fall" | "winter";
  language?: "sub" | "dub";
  sort?: "recently-added" | "most-popular";
  genres?: string;
}

export interface Episode {
  id: string;
  number: number;
  title?: string;
  image?: string;
}

export interface MangaResult {
  id: string;
  title: string | { romaji?: string; english?: string };
  image: string;
  description?: string;
  genres?: string[];
  status?: string;
  chapters?: MangaChapter[];
}

export interface MangaChapter {
  id: string;
  title: string;
  chapter?: string;
}

export interface MovieResult {
  id: string;
  title: string;
  image: string;
  cover?: string;
  rating?: number;
  releaseDate?: string;
  type?: string;
  description?: string;
  genres?: string[];
  duration?: string;
}

// ===============================
// HIANIME TYPES
// ===============================

export interface HiAnimeInfo {
  id: string;
  title: string;
  url: string;
  image: string;
  description: string;
  genres: string[];
  subOrDub: string;
  type: string;
  status: string;
  otherName: string;
  totalEpisodes: number;
  episodes: {
    id: string;
    number: number;
    title?: string;
    url: string;
  }[];
}

export interface PaginatedUpcomingResponse {
  results: AnimeResult[];
  currentPage: number;
  hasNextPage: boolean;
  nextPage?: number;
}

export interface PaginatedHiMoviesResponse {
  results: MovieResult[];
  currentPage?: number;
  hasNextPage?: boolean;
  nextPage?: number;
}
export interface PaginatedMangaResponse {
  results: MangaResult[];
  currentPage: number;
  hasNextPage: boolean;
  nextPage?: number;
}


// ===============================
// UTILITIES
// ===============================

async function safeFetch<T>(url: string): Promise<T> {
  const res = await fetch(url);

  if (!res.ok) {
    throw new Error(`API Error: ${res.status} - ${url}`);
  }

  return res.json();
}

export function getTitle(
  title: string | { romaji?: string; english?: string; native?: string } | undefined
): string {
  if (!title) return "Unknown";
  if (typeof title === "string") return title;
  return title.english || title.romaji || title.native || "Unknown";
}

// ===============================
// ANIME (RECENTLY ADDED)
// ===============================

export interface PaginatedAnimeResponse {
  results: AnimeResult[];
  currentPage: number;
  hasNextPage: boolean;
}

export async function fetchRecentAnime(
  page = 1
): Promise<PaginatedAnimeResponse> {
  const data = await safeFetch<any>(
    `${BASE_URL}/anime/hianime/recently-updated?page=${page}`
  );

  return {
    currentPage: data.currentPage,
    hasNextPage: data.hasNextPage,
    results: (data.results ?? []).map((item: any) => ({
      id: item.id,
      title: item.title,
      image: item.image,
      releaseDate: item.releaseDate,
      type: "TV",
    })),
  };
}



export async function searchHiAnime(
  query: string,
  page = 1
): Promise<PaginatedAnimeResponse> {
  const data = await safeFetch<any>(
    `${BASE_URL}/anime/hianime/${encodeURIComponent(query)}?page=${page}`
  );

  return {
    currentPage: data.currentPage,
    hasNextPage: data.hasNextPage,
    results: (data.results ?? []).map((item: any) => ({
      id: item.id,
      title: item.title,
      image: item.image,
      releaseDate: item.releaseDate,
      type: item.type ?? "TV",
    })),
  };
}


export interface HiAnimeAdvancedParams {
  page?: number;
  type?: "movie" | "tv" | "ova" | "ona" | "special";
  status?: "currently-airing" | "finished-airing";
  rated?: "r" | "pg-13" | "pg";
  score?: number;
  season?: "spring" | "summer" | "fall" | "winter";
  language?: "sub" | "dub";
  startDate?: string;
  endDate?: string;
  sort?: "recently-added" | "most-popular";
  genres?: string;
}

export async function searchHiAnimeAdvanced(
  params: HiAnimeAdvancedParams
): Promise<PaginatedAnimeResponse> {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "" && value !== null) {
      query.append(key, String(value));
    }
  });

  const data = await safeFetch<any>(
    `${BASE_URL}/anime/hianime/advanced-search?${query.toString()}`
  );

  return {
    currentPage: data.currentPage,
    hasNextPage: data.hasNextPage,
    results: (data.results ?? []).map((item: any) => ({
      id: item.id,
      title: item.title,
      image: item.image,
      releaseDate: item.releaseDate,
      type: item.type ?? "TV",
    })),
  };
}

export async function fetchAnimeInfo(id: string): Promise<AnimeResult | null> {
  return safeFetch<AnimeResult>(
    `${BASE_URL}/meta/anilist/info/${id}`
  );
}

export async function fetchTopUpcomingAnime({
  pageParam = 1,
}): Promise<PaginatedUpcomingResponse> {
  const data = await safeFetch<any>(
    `${BASE_URL}/anime/hianime/top-upcoming?page=${pageParam}`
  );

    console.log("PAGE:", pageParam, "HAS NEXT:", data.hasNextPage);

  return {
    currentPage: data.currentPage,
    hasNextPage: data.hasNextPage,
    nextPage: data.hasNextPage ? pageParam + 1 : undefined,
    results: (data.results ?? []).map((item: any) => ({
      id: item.id,
      title: item.title,
      image: item.image,
      releaseDate: item.releaseDate,
      type: item.type ?? "TV",
    })),
  };
}

export async function fetchEpisodeSources(episodeId: string) {
  return safeFetch(
    `${BASE_URL}/meta/anilist/watch/${episodeId}`
  );
}

export async function fetchHiAnimeInfo(
  id: string
): Promise<HiAnimeInfo> {
  return safeFetch<HiAnimeInfo>(
    `${BASE_URL}/anime/hianime/info?id=${encodeURIComponent(id)}`
  );
}

// ===============================
// MANGA (RECENTLY ADDED)
// ===============================


export async function fetchPopularManga({
  pageParam = 1,
}): Promise<PaginatedMangaResponse> {
  const data = await safeFetch<any>(
    `${BASE_URL}/manga/mangadex/popular?page=${pageParam}`
  );

  const results = (data.results ?? []).map((item: any) => ({
    id: item.id,
    title: item.title,
    image: item.image,
    status: item.status,
  }));

  const hasNextPage = results.length > 0;

  return {
    currentPage: Number(data.currentPage ?? pageParam),
    hasNextPage,
    nextPage: hasNextPage ? pageParam + 1 : undefined,
    results,
  };
}

export async function fetchRecentManga(): Promise<MangaResult[]> {
  const data = await safeFetch<any>(
    `${BASE_URL}/meta/anilist/trending?type=MANGA&perPage=20`
  );
  return data.results ?? [];
}

// ===============================
// MANGA SEARCH (MANGADEX)
// ===============================

export interface PaginatedMangadexResponse {
  results: MangaResult[];
  currentPage: number;
  hasNextPage: boolean;
}

export async function searchMangadex(
  query: string,
  page = 1
): Promise<PaginatedMangadexResponse> {
  const data = await safeFetch<any>(
    `${BASE_URL}/manga/mangadex/${encodeURIComponent(query)}?page=${page}`
  );

  return {
    currentPage: data.currentPage ?? page,
    hasNextPage: data.hasNextPage ?? false,
    results: (data.results ?? []).map((item: any) => ({
      id: item.id,
      title: item.title,
      image: item.image,
    })),
  };
}

export async function fetchMangaInfo(id: string): Promise<MangaResult | null> {
  return safeFetch<MangaResult>(
    `${BASE_URL}/manga/mangakakalot/info?id=${encodeURIComponent(id)}`
  );
}

export async function fetchMangaChapterPages(chapterId: string) {
  return safeFetch(
    `${BASE_URL}/manga/mangakakalot/read?chapterId=${encodeURIComponent(chapterId)}`
  );
}

// ===============================
// MOVIES (RECENTLY ADDED)
// ===============================

export async function fetchTrendingHiMovies({
  pageParam = 1,
  type = "movie",
}: {
  pageParam?: number;
  type?: "movie" | "tv-series";
}): Promise<PaginatedHiMoviesResponse> {
  const data = await safeFetch<any>(
    `${BASE_URL}/movies/himovies/trending?type=${type}&page=${pageParam}`
  );

  // 🔥 HiMovies returns array directly
  const resultsArray = Array.isArray(data) ? data : data.results ?? [];

  return {
    currentPage: pageParam,
    hasNextPage: false, // HiMovies trending does NOT paginate properly
    nextPage: undefined,
    results: resultsArray.map((item: any) => ({
      id: item.id,
      title: item.title,
      image: item.image,
      releaseDate: item.releaseDate,
      duration: item.duration,
      type: item.type,
    })),
  };
}


export interface PaginatedHiMovieSearchResponse {
  results: MovieResult[];
  currentPage: number;
  hasNextPage: boolean;
}

export async function searchMovies(
  query: string,
  page = 1
): Promise<PaginatedHiMovieSearchResponse> {
  const data = await safeFetch<any>(
    `${BASE_URL}/movies/himovies/${encodeURIComponent(query)}?page=${page}`
  );

  return {
    currentPage: data.currentPage,
    hasNextPage: data.hasNextPage,
    results: (data.results ?? []).map((item: any) => ({
      id: item.id,
      title: item.title,
      image: item.image,
      releaseDate: item.releaseDate,
      type: item.type ?? "Movie",
    })),
  };
}