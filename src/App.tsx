import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useEffect } from "react";
import { useAuthStore } from "@/stores/authStore";
import Navbar from "@/components/Navbar";
import Index from "./pages/Index";
import SearchPage from "./pages/SearchPage";
import AnimeDetailPage from "./pages/AnimeDetailPage";
import MangaDetailPage from "./pages/MangaDetailPage";
import MovieDetailPage from "./pages/MovieDetailPage";
import WatchPage from "./pages/WatchPage";
import MangaReaderPage from "./pages/MangaReaderPage";
import AuthPage from "./pages/AuthPage";
import ProfilePage from "./pages/ProfilePage";
import DonatePage from "./pages/DonatePage";
import NotFound from "./pages/NotFound";
import Upcoming from "./pages/Upcoming";
import MoviePage from "./pages/MoviePage";
import MangaPage from "./pages/MangaPage";
import AnimePage from "./pages/AnimePage";

const queryClient = new QueryClient();

function AppInner() {
  const initialize = useAuthStore((s) => s.initialize);
  useEffect(() => { initialize(); }, []);

  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Index />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/anime/:id" element={<AnimeDetailPage />} />
        <Route path="/manga/:id" element={<MangaDetailPage />} />
        <Route path="/movie/:id" element={<MovieDetailPage />} />
        <Route path="/watch/:episodeId" element={<WatchPage />} />
        <Route path="/read/:chapterId" element={<MangaReaderPage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/upcoming" element={<Upcoming />} />
        <Route path="/donate" element={<DonatePage />} />
        <Route path="*" element={<NotFound />} />
        <Route path="/anime" element={<AnimePage />} />
        <Route path="/manga" element={<MangaPage />} />
        <Route path="/movie" element={<MoviePage />} />
      </Routes>
    </>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AppInner />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
