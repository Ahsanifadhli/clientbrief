import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div>
      <div className="mb-6 space-y-1.5">
        <Skeleton className="h-8 w-52" />
        <Skeleton className="h-4 w-72" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Color picker area */}
        <div className="bg-white rounded-xl border p-6 space-y-4">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-48 w-full rounded-lg" />
          <div className="flex gap-3 items-center">
            <Skeleton className="h-10 w-10 rounded-lg" />
            <Skeleton className="h-8 w-28 rounded-lg" />
          </div>
        </div>
        {/* Palette preview */}
        <div className="bg-white rounded-xl border p-6 space-y-4">
          <Skeleton className="h-5 w-32" />
          <div className="grid grid-cols-5 gap-2">
            {[...Array(10)].map((_, i) => (
              <div key={i} className="space-y-1">
                <Skeleton className="h-10 w-full rounded-md" />
                <Skeleton className="h-3 w-full" />
              </div>
            ))}
          </div>
          <Skeleton className="h-8 w-28 rounded-lg mt-4" />
        </div>
      </div>
    </div>
  );
}
