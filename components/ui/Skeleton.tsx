interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className = "" }: SkeletonProps) {
  return (
    <div
      className={`skeleton bg-base-200/80 animate-pulse rounded-xl ${className}`.trim()}
    />
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="card bg-base-100 border border-base-200 overflow-hidden shadow-sm rounded-2xl">
      <Skeleton className="h-44 sm:h-52 w-full rounded-none" />
      <div className="p-4 space-y-2.5">
        <Skeleton className="h-3.5 w-20 rounded-md" />
        <Skeleton className="h-4.5 w-4/5 rounded-md" />
        <Skeleton className="h-5 w-1/2 rounded-md" />
        <div className="pt-2 flex justify-between">
          <Skeleton className="h-9 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export function ShopCardSkeleton() {
  return (
    <div className="card bg-base-100 border border-base-200 p-4 space-y-3.5 shadow-sm rounded-2xl">
      <div className="flex items-center gap-3">
        <Skeleton className="h-14 w-14 rounded-2xl flex-shrink-0" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-3/4 rounded-md" />
          <Skeleton className="h-3 w-1/2 rounded-md" />
        </div>
      </div>
      <Skeleton className="h-3 w-full rounded-md" />
      <Skeleton className="h-9 w-full rounded-xl" />
    </div>
  );
}
