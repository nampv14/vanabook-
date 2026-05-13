export default function BookCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl overflow-hidden border border-slate-100 flex flex-col h-full animate-pulse">
      {/* Cover skeleton */}
      <div className="relative bg-slate-200 aspect-[5/7] w-full" />

      {/* Info skeleton */}
      <div className="p-3 flex flex-col flex-1 gap-2">
        {/* Category badge skeleton */}
        <div className="h-4 w-16 bg-slate-200 rounded mb-1" />
        
        {/* Title skeleton */}
        <div className="h-4 w-full bg-slate-200 rounded" />
        <div className="h-4 w-2/3 bg-slate-200 rounded" />

        {/* Author skeleton */}
        <div className="h-3 w-1/2 bg-slate-200 rounded mt-1 mb-2" />

        {/* Rating skeleton */}
        <div className="h-3 w-8 bg-slate-200 rounded mb-2" />

        {/* Price and Add button skeleton */}
        <div className="flex items-center justify-between mt-auto pt-2">
          <div className="h-5 w-20 bg-slate-200 rounded" />
          <div className="w-8 h-8 rounded-full bg-slate-200" />
        </div>
      </div>
    </div>
  );
}
