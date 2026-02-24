import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import MediaCard from "./MediaCard";
import MediaCardSkeleton from "./MediaCardSkeleton";

interface MediaRowProps {
  title: string;
  items: any[];
  type: "anime" | "manga" | "movie";
  loading?: boolean;
}

export default function MediaRow({
  title,
  items,
  type,
  loading,
}: MediaRowProps) {
  return (
    <section className="py-8">

      {/* ✅ Heading Row */}
      <div className="flex items-center justify-between mb-6">
        <motion.h2
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="text-2xl font-display font-bold text-foreground"
        >
          {title}
        </motion.h2>

        <Link
          to={`/${type}`}
          className="px-3 py-1.5 rounded-md bg-muted hover:bg-muted/70 text-xs transition"
        >
          View All →
        </Link>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => (
              <MediaCardSkeleton key={i} />
            ))
          : items.slice(0, 12).map((item, i) => (
              <MediaCard
                key={item.id}
                id={item.id}
                title={item.title}
                image={item.image}
                rating={item.rating}
                type={type}
                index={i}
              />
            ))}
      </div>
    </section>
  );
}