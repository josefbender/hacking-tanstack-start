import { Skeleton } from "@/components/ui/skeleton";

export const LoadingPostSkeleton = () => {
  return (
    <div>
      <div className="mb-4">
        <Skeleton className="h-9 w-32" />
      </div>

      <article>
        <header className="mb-6">
          <Skeleton className="mb-2 h-9 w-3/4" />
          <Skeleton className="h-5 w-64" />
        </header>

        <div className="space-y-3">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-4/5" />
        </div>
      </article>
    </div>
  );
};
