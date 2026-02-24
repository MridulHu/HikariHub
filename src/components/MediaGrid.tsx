import MediaCard from "./MediaCard";
import MediaCardSkeleton from "./MediaCardSkeleton";

interface MediaGridProps {
  items: any[];
  type: "anime" | "manga" | "movie";
  loading?: boolean;
  skeletonCount?: number;
}

export default function MediaGrid({
  items,
  type,
  loading,
  skeletonCount = 12,
}: MediaGridProps) {
  return (
    <div className="grid grid-cols-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
      {loading
        ? Array.from({ length: skeletonCount }).map((_, i) => (
            <MediaCardSkeleton key={i} />
          ))
        : items.map((item, i) => (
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
  );
}