import { cn } from '../../utils/cn';

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'rounded-md bg-paper-deep animate-pulse motion-reduce:animate-none motion-reduce:opacity-70',
        className
      )}
    />
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col border-b border-line pb-4" aria-hidden="true">
      <Skeleton className="aspect-square w-full rounded-lg" />
      <Skeleton className="h-3 w-20 mt-3" />
      <Skeleton className="h-4 w-4/5 mt-2" />
      <Skeleton className="h-4 w-1/2 mt-1.5" />
      <Skeleton className="h-5 w-24 mt-3" />
    </div>
  );
}
