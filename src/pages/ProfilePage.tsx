import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useAuthStore } from "@/stores/authStore";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";

export default function ProfilePage() {
  const { user, loading } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) navigate("/auth");
  }, [user, loading]);

  const { data: watchlist } = useQuery({
    queryKey: ["user-watchlist"],
    queryFn: async () => {
      const { data } = await supabase
        .from("watchlist")
        .select("*")
        .eq("user_id", user!.id)
        .order("added_at", { ascending: false });
      return data || [];
    },
    enabled: !!user,
  });

  const { data: history } = useQuery({
    queryKey: ["user-history"],
    queryFn: async () => {
      const { data } = await supabase
        .from("watch_history")
        .select("*")
        .eq("user_id", user!.id)
        .order("updated_at", { ascending: false });
      return data || [];
    },
    enabled: !!user,
  });

  if (!user) return null;

  return (
    <div className="pt-24 container mx-auto px-4 pb-12">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="glass-card p-6 mb-8">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center">
              <span className="text-2xl font-display font-bold text-primary">
                {user.email?.[0]?.toUpperCase()}
              </span>
            </div>
            <div>
              <h1 className="text-xl font-display font-bold text-foreground">{user.email}</h1>
              <p className="text-sm text-muted-foreground">Member since {new Date(user.created_at).toLocaleDateString()}</p>
            </div>
          </div>
        </div>

        <Tabs defaultValue="watchlist">
          <TabsList className="bg-muted">
            <TabsTrigger value="watchlist">Watchlist</TabsTrigger>
            <TabsTrigger value="history">Watch History</TabsTrigger>
          </TabsList>

          <TabsContent value="watchlist" className="mt-6">
            {watchlist?.length === 0 ? (
              <p className="text-muted-foreground text-center py-12">Your watchlist is empty</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {watchlist?.map((item) => (
                  <div key={item.id} className="glass-card-hover p-4">
                    <p className="text-foreground font-medium">{item.media_id}</p>
                    <p className="text-xs text-muted-foreground capitalize">{item.media_type}</p>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="history" className="mt-6">
            {history?.length === 0 ? (
              <p className="text-muted-foreground text-center py-12">No watch history yet</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {history?.map((item) => (
                  <div key={item.id} className="glass-card-hover p-4">
                    <p className="text-foreground font-medium">{item.media_id}</p>
                    <p className="text-xs text-muted-foreground capitalize">{item.media_type}</p>
                    {item.episode_number && (
                      <p className="text-xs text-muted-foreground">Episode {item.episode_number}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </motion.div>
    </div>
  );
}
