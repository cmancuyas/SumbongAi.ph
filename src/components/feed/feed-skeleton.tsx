import { Skeleton } from "@/components/ui/skeleton";

export function FeedSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="space-y-3" aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <article
          key={index}
          className="rounded-[20px] border border-border bg-card p-4"
        >
          <div className="flex items-center justify-between">
            <Skeleton className="h-6 w-20 rounded-lg" />
            <Skeleton className="h-4 w-24" />
          </div>
          <Skeleton className="mt-4 h-5 w-4/5" />
          <Skeleton className="mt-2 h-4 w-3/5" />
          <div className="mt-4 flex items-center justify-between">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-3 w-20" />
          </div>
        </article>
      ))}
    </div>
  );
}

export function HomeHeaderSkeleton() {
  return (
    <div className="mb-5" aria-hidden="true">
      <Skeleton className="h-3 w-40" />
      <Skeleton className="mt-3 h-8 w-52" />
      <Skeleton className="mt-2 h-4 w-44" />
    </div>
  );
}

export function AlertSkeleton() {
  return (
    <div className="space-y-2" aria-hidden="true">
      <Skeleton className="h-[72px] w-full rounded-2xl" />
      <Skeleton className="h-[72px] w-full rounded-2xl" />
    </div>
  );
}
