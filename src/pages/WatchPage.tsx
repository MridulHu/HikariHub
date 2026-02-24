import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { fetchEpisodeSources } from "@/lib/api";

export default function WatchPage() {
  const { episodeId } = useParams<{ episodeId: string }>();

  const { data: sources, isLoading } = useQuery({
    queryKey: ["episode-sources", episodeId],
    queryFn: () => fetchEpisodeSources(episodeId!),
    staleTime: 5 * 60 * 1000,
    enabled: !!episodeId,
  });

  const videoUrl = sources?.sources?.[0]?.url;

  return (
    <div className="pt-16 min-h-screen">
      <div className="container mx-auto px-4 py-8">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          {isLoading ? (
            <div className="aspect-video shimmer rounded-xl" />
          ) : videoUrl ? (
            <div className="aspect-video rounded-xl overflow-hidden glass-card">
              <video
                src={videoUrl}
                controls
                autoPlay
                className="w-full h-full"
              />
            </div>
          ) : (
            <div className="aspect-video rounded-xl glass-card flex items-center justify-center">
              <p className="text-muted-foreground">No video source available. The stream may require an HLS player.</p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
