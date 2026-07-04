function SkeletonCard() {
  return <div className="h-24 animate-pulse rounded-xl bg-zinc-200" />;
}

export default function Loading() {
  return (
    <div className="space-y-8">
      <div className="h-9 w-56 animate-pulse rounded bg-zinc-200" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </div>
      <div className="h-64 animate-pulse rounded-xl bg-zinc-200" />
    </div>
  );
}
