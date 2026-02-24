import { useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Play, Plus, Check, Star } from "lucide-react";
import { fetchMovieInfo } from "@/lib/api";
import { supabase } from "@/integrations/supabase/client";
import { useAuthStore } from "@/stores/authStore";
import { Button } from "@/components/ui/button";
import { useState } from "react";

export default function MovieDetailPage() {
  const { id } = useParams<{ id: string }>();
  const decodedId = id ? decodeURIComponent(id) : "";
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [synopsisExpanded, setSynopsisExpanded] = useState(false);

  const { data: movie, isLoading } = useQuery({
    queryKey: ["movie-info", decodedId],
    queryFn: () => fetchMovieInfo(decodedId),
    staleTime: 10 * 60 * 1000,
    enabled: !!decodedId,
  });

  const { data: inWatchlist } = useQuery({
    queryKey: ["watchlist-check-movie", decodedId],
    queryFn: async () => {
      if (!user) return false;
      const { data } = await supabase
        .from("watchlist")
        .select("id")
        .eq("user_id", user.id)
        .eq("media_id", decodedId)
        .eq("media_type", "movie")
        .maybeSingle();
      return !!data;
    },
    enabled: !!user && !!decodedId,
  });

  const toggleWatchlist = useMutation({
    mutationFn: async () => {
      if (!user) return;
      if (inWatchlist) {
        await supabase.from("watchlist").delete().eq("user_id", user.id).eq("media_id", decodedId).eq("media_type", "movie");
      } else {
        await supabase.from("watchlist").insert({ user_id: user.id, media_id: decodedId, media_type: "movie" as const });
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["watchlist-check-movie", decodedId] }),
  });

  if (isLoading) return <div className="pt-24 container mx-auto px-4"><div className="h-96 shimmer rounded-xl" /></div>;
  if (!movie) return <div className="pt-24 container mx-auto px-4 text-center text-muted-foreground">Not found</div>;

  const desc = movie.description?.replace(/<[^>]*>/g, "") || "";

  return (
    <div className="pt-16">
      <div className="relative h-[50vh] overflow-hidden">
        <img src={movie.cover || movie.image} alt={movie.title} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
      </div>

      <div className="container mx-auto px-4 -mt-32 relative z-10">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row gap-8">
          <img src={movie.image} alt={movie.title} className="w-48 h-72 object-cover rounded-xl shadow-neon flex-shrink-0" />
          <div className="flex-1">
            <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-2">{movie.title}</h1>
            <div className="flex flex-wrap gap-2 mb-4">
              {movie.genres?.map((g) => (
                <span key={g} className="glass-card px-3 py-1 text-xs text-muted-foreground">{g}</span>
              ))}
            </div>
            {movie.rating && (
              <div className="flex items-center gap-1 mb-4">
                <Star className="h-4 w-4 text-neon-cyan fill-neon-cyan" />
                <span className="text-foreground text-sm">{movie.rating}</span>
              </div>
            )}
            <p className={`text-muted-foreground text-sm leading-relaxed mb-4 ${!synopsisExpanded ? "line-clamp-4" : ""}`}>{desc}</p>
            {desc.length > 200 && (
              <button onClick={() => setSynopsisExpanded(!synopsisExpanded)} className="text-primary text-xs mb-4">
                {synopsisExpanded ? "Show less" : "Read more"}
              </button>
            )}
            <div className="flex gap-3">
              {user && (
                <Button variant="outline" onClick={() => toggleWatchlist.mutate()} className="border-glass-border text-foreground hover:bg-muted">
                  {inWatchlist ? <Check className="h-4 w-4 mr-2" /> : <Plus className="h-4 w-4 mr-2" />}
                  {inWatchlist ? "In Watchlist" : "Add to Watchlist"}
                </Button>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
