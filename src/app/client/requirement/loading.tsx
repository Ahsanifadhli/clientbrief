import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="max-w-2xl">
      <div className="mb-6 space-y-1.5">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-80" />
      </div>

      {/* Step indicator */}
      <div className="mb-6 space-y-2">
        <div className="flex justify-between">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-4 w-28" />
          ))}
        </div>
        <Skeleton className="h-1.5 w-full rounded-full" />
      </div>

      {/* Auto-save indicator */}
      <Skeleton className="h-3 w-20 mb-4" />

      {/* Card */}
      <div className="bg-white rounded-xl border p-6 space-y-5">
        <div className="space-y-2">
          <Skeleton className="h-4 w-36" />
          <Skeleton className="h-24 w-full rounded-lg" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-20 w-full rounded-lg" />
        </div>
      </div>

      {/* Navigation */}
      <div className="flex justify-between mt-4">
        <Skeleton className="h-8 w-28 rounded-lg" />
        <div className="flex gap-2">
          <Skeleton className="h-8 w-28 rounded-lg" />
          <Skeleton className="h-8 w-32 rounded-lg" />
        </div>
      </div>
    </div>
  );
}
