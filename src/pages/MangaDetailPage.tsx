import { useParams, Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { BookOpen, Plus, Check, Star } from "lucide-react";
import { fetchMangaInfo, getTitle } from "@/lib/api";
import { supabase } from "@/integrations/supabase/client";
import { useAuthStore } from "@/stores/authStore";
import { Button } from "@/components/ui/button";
import { useState } from "react";

export default function MangaDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [synopsisExpanded, setSynopsisExpanded] = useState(false);

  const { data: manga, isLoading } = useQuery({
    queryKey: ["manga-info", id],
    queryFn: () => fetchMangaInfo(id!),
    staleTime: 10 * 60 * 1000,
    enabled: !!id,
  });

  const { data: inWatchlist } = useQuery({
    queryKey: ["watchlist-check-manga", id],
    queryFn: async () => {
      if (!user) return false;
      const { data } = await supabase
        .from("watchlist")
        .select("id")
        .eq("user_id", user.id)
        .eq("media_id", id!)
        .eq("media_type", "manga")
        .maybeSingle();
      return !!data;
    },
    enabled: !!user && !!id,
  });

  const toggleWatchlist = useMutation({
    mutationFn: async () => {
      if (!user) return;
      if (inWatchlist) {
        await supabase.from("watchlist").delete().eq("user_id", user.id).eq("media_id", id!).eq("media_type", "manga");
      } else {
        await supabase.from("watchlist").insert({ user_id: user.id, media_id: id!, media_type: "manga" as const });
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["watchlist-check-manga", id] }),
  });

  if (isLoading) return <div className="pt-24 container mx-auto px-4"><div className="h-96 shimmer rounded-xl" /></div>;
  if (!manga) return <div className="pt-24 container mx-auto px-4 text-center text-muted-foreground">Not found</div>;

  const title = getTitle(manga.title);
  const desc = manga.description?.replace(/<[^>]*>/g, "") || "";

  return (
    <div className="pt-16">
      <div className="relative h-[40vh] overflow-hidden">
        <img src={manga.image} alt={title} className="w-full h-full object-cover blur-2xl scale-110 opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
      </div>

      <div className="container mx-auto px-4 -mt-32 relative z-10">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row gap-8">
          <img src={manga.image} alt={title} className="w-48 h-72 object-cover rounded-xl shadow-neon flex-shrink-0" />
          <div className="flex-1">
            <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-2">{title}</h1>
            <div className="flex flex-wrap gap-2 mb-4">
              {manga.genres?.map((g) => (
                <span key={g} className="glass-card px-3 py-1 text-xs text-muted-foreground">{g}</span>
              ))}
            </div>
            <p className={`text-muted-foreground text-sm leading-relaxed mb-4 ${!synopsisExpanded ? "line-clamp-4" : ""}`}>{desc}</p>
            {desc.length > 200 && (
              <button onClick={() => setSynopsisExpanded(!synopsisExpanded)} className="text-primary text-xs mb-4">
                {synopsisExpanded ? "Show less" : "Read more"}
              </button>
            )}
            <div className="flex gap-3">
              {manga.chapters?.[0] && (
                <Button asChild className="bg-primary hover:bg-primary/80">
                  <Link to={`/read/${encodeURIComponent(manga.chapters[0].id)}`}>
                    <BookOpen className="h-4 w-4 mr-2" /> Read Now
                  </Link>
                </Button>
              )}
              {user && (
                <Button variant="outline" onClick={() => toggleWatchlist.mutate()} className="border-glass-border text-foreground hover:bg-muted">
                  {inWatchlist ? <Check className="h-4 w-4 mr-2" /> : <Plus className="h-4 w-4 mr-2" />}
                  {inWatchlist ? "In Watchlist" : "Add to Watchlist"}
                </Button>
              )}
            </div>
          </div>
        </motion.div>

        {manga.chapters && manga.chapters.length > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="mt-12 pb-12">
            <h2 className="text-xl font-display font-bold text-foreground mb-4">Chapters ({manga.chapters.length})</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {manga.chapters.map((ch) => (
                <Link key={ch.id} to={`/read/${encodeURIComponent(ch.id)}`} className="glass-card-hover p-4 flex items-center gap-3">
                  <BookOpen className="h-4 w-4 text-primary flex-shrink-0" />
                  <p className="text-sm text-foreground font-medium line-clamp-1">{ch.title || `Chapter ${ch.chapter}`}</p>
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
