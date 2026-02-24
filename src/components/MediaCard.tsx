import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Star } from "lucide-react";
import { getTitle } from "@/lib/api";

interface MediaCardProps {
  id: string;
  title: string | { romaji?: string; english?: string; native?: string };
  image: string;
  rating?: number;
  type: "anime" | "manga" | "movie";
  index?: number;
}

export default function MediaCard({ id, title, image, rating, type, index = 0 }: MediaCardProps) {
  const displayTitle = getTitle(title);
  const linkTo = type === "movie" ? `/movie/${encodeURIComponent(id)}` : `/${type}/${id}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      whileHover={{ scale: 1.05, rotateY: 5 }}
      className="group"
      style={{ perspective: "1000px" }}
    >
      <Link to={linkTo} className="block">
        <div className="glass-card-hover overflow-hidden">
          <div className="aspect-[3/4] relative overflow-hidden">
            <img
              src={image}
              alt={displayTitle}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-transparent to-transparent" />
            {rating && (
              <div className="absolute top-2 right-2 flex items-center gap-1 glass-card px-2 py-1 text-xs">
                <Star className="h-3 w-3 text-neon-cyan fill-neon-cyan" />
                <span className="text-foreground">{(rating / 10).toFixed(1)}</span>
              </div>
            )}
          </div>
          <div className="p-3">
            <h3 className="text-sm font-medium text-foreground line-clamp-2 group-hover:text-primary transition-colors">
              {displayTitle}
            </h3>
            <span className="text-xs text-muted-foreground capitalize mt-1 block">{type}</span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
