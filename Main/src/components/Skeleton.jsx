export function CardSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="aspect-[2/3] w-full rounded-xl bg-white/10" />
      <div className="mt-2 h-3 w-3/4 rounded bg-white/10" />
    </div>
  );
}

// goes inside a grid
export function SkeletonCards({ count = 18 }) {
  return Array.from({ length: count }).map((_, i) => <CardSkeleton key={i} />);
}

export function DetailsSkeleton() {
  return (
    <div className="animate-pulse p-4 md:p-8">
      <div className="mb-6 h-4 w-16 rounded bg-white/10" />
      <div className="flex flex-col gap-6 md:flex-row">
        <div className="aspect-[2/3] w-56 rounded-2xl bg-white/10 md:w-72" />
        <div className="w-full max-w-2xl space-y-3">
          <div className="h-10 w-2/3 rounded bg-white/10" />
          <div className="h-4 w-1/3 rounded bg-white/10" />
          <div className="h-4 w-full rounded bg-white/10" />
          <div className="h-4 w-full rounded bg-white/10" />
          <div className="h-4 w-3/4 rounded bg-white/10" />
        </div>
      </div>
    </div>
  );
}
