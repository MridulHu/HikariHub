import { useParams, Link, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Play, Plus, Check, ArrowLeft } from "lucide-react";
import { fetchHiAnimeInfo, HiAnimeInfo } from "@/lib/api";
import { supabase } from "@/integrations/supabase/client";
import { useAuthStore } from "@/stores/authStore";
import { Button } from "@/components/ui/button";
import { useState } from "react";

export default function AnimeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [synopsisExpanded, setSynopsisExpanded] = useState(false);

  const { data: anime, isLoading } = useQuery<HiAnimeInfo>({
    queryKey: ["hianime-info", id],
    queryFn: () => fetchHiAnimeInfo(id!),
    staleTime: 10 * 60 * 1000,
    enabled: !!id,
  });

  const { data: inWatchlist } = useQuery<boolean>({
    queryKey: ["watchlist-check", id],
    queryFn: async () => {
      if (!user) return false;
      const { data } = await supabase
        .from("watchlist")
        .select("id")
        .eq("user_id", user.id)
        .eq("media_id", id!)
        .eq("media_type", "anime")
        .maybeSingle();
      return !!data;
    },
    enabled: !!user && !!id,
  });

  const toggleWatchlist = useMutation({
    mutationFn: async () => {
      if (!user) return;

      if (inWatchlist) {
        await supabase
          .from("watchlist")
          .delete()
          .eq("user_id", user.id)
          .eq("media_id", id!)
          .eq("media_type", "anime");
      } else {
        await supabase.from("watchlist").insert({
          user_id: user.id,
          media_id: id!,
          media_type: "anime" as const,
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["watchlist-check", id] });
    },
  });

  if (isLoading) {
    return (
      <div className="pt-24 container mx-auto px-4">
        <div className="h-96 shimmer rounded-xl" />
      </div>
    );
  }

  if (!anime) {
    return (
      <div className="pt-24 container mx-auto px-4 text-center text-muted-foreground">
        Not found
      </div>
    );
  }

  const title = anime.title;
  const desc = anime.description || "";

  return (
    <div className="pt-16">

      {/* Backdrop */}
<div className="relative h-[50vh] overflow-hidden">
  <img
    src={anime.image}
    alt={title}
    className="w-full h-full object-cover"
  />

  {/* Gradient */}
  <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />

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
                    transition"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>
      </div>

      <div className="container mx-auto px-4 -mt-32 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row gap-8"
        >
          <img
            src={anime.image}
            alt={title}
            className="w-48 h-72 object-cover rounded-xl shadow-neon flex-shrink-0"
          />

          <div className="flex-1">
            <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-2">
              {title}
            </h1>

            <div className="flex flex-wrap gap-2 mb-4">
              {anime.genres?.map((g) => (
                <span
                  key={g}
                  className="glass-card px-3 py-1 text-xs text-muted-foreground"
                >
                  {g}
                </span>
              ))}
            </div>

            <p
              className={`text-muted-foreground text-sm leading-relaxed mb-4 ${
                !synopsisExpanded ? "line-clamp-4" : ""
              }`}
            >
              {desc}
            </p>

            {desc.length > 200 && (
              <button
                onClick={() => setSynopsisExpanded(!synopsisExpanded)}
                className="text-primary text-xs mb-4"
              >
                {synopsisExpanded ? "Show less" : "Read more"}
              </button>
            )}

            <div className="flex gap-3">
              {anime.episodes?.[0] && (
                <Button asChild className="bg-primary hover:bg-primary/80">
                  <Link to={`/watch/${anime.episodes[0].id}`}>
                    <Play className="h-4 w-4 mr-2" /> Watch Now
                  </Link>
                </Button>
              )}

              {user && (
                <Button
                  variant="outline"
                  onClick={() => toggleWatchlist.mutate()}
                  className="border-glass-border text-foreground hover:bg-muted"
                >
                  {inWatchlist ? (
                    <Check className="h-4 w-4 mr-2" />
                  ) : (
                    <Plus className="h-4 w-4 mr-2" />
                  )}
                  {inWatchlist ? "In Watchlist" : "Add to Watchlist"}
                </Button>
              )}
            </div>
          </div>
        </motion.div>

        {/* Episodes */}
        {anime.episodes && anime.episodes.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mt-12"
          >
            <h2 className="text-xl font-display font-bold text-foreground mb-4">
              Episodes ({anime.episodes.length})
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {anime.episodes.map((ep) => (
                <Link
                  key={ep.id}
                  to={`/watch/${ep.id}`}
                  className="glass-card-hover p-4 flex items-center gap-3"
                >
                  <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center flex-shrink-0">
                    <Play className="h-4 w-4 text-primary" />
                  </div>

                  <div>
                    <p className="text-sm text-foreground font-medium">
                      Episode {ep.number}
                    </p>
                    {ep.title && (
                      <p className="text-xs text-muted-foreground line-clamp-1">
                        {ep.title}
                      </p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}