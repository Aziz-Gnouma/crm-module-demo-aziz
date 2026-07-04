export default function Loading() {
  return (
    <div className="space-y-6">
      <div className="h-4 w-24 animate-pulse rounded bg-zinc-200" />
      <div className="h-9 w-64 animate-pulse rounded bg-zinc-200" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="h-64 animate-pulse rounded-xl bg-zinc-200" />
        <div className="h-64 animate-pulse rounded-xl bg-zinc-200 lg:col-span-2" />
      </div>
    </div>
  );
}
