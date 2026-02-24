export default function MediaCardSkeleton() {
  return (
    <div className="glass-card overflow-hidden">
      <div className="aspect-[3/4] shimmer" />
      <div className="p-3 space-y-2">
        <div className="h-4 w-3/4 shimmer rounded" />
        <div className="h-3 w-1/3 shimmer rounded" />
      </div>
    </div>
  );
}
