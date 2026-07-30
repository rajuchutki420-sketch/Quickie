export default function SkeletonCard() {
  return (
    <div className="rounded-2xl bg-white border border-gray-200 overflow-hidden animate-pulse">
      <div className="h-44 bg-gray-100" />
      <div className="p-4 space-y-3">
        <div className="h-3 bg-gray-100 rounded-full w-3/4" />
        <div className="h-3 bg-gray-100 rounded-full w-1/2" />
        <div className="flex items-center justify-between pt-1">
          <div className="h-4 bg-gray-100 rounded-full w-16" />
          <div className="w-8 h-8 bg-gray-100 rounded-full" />
        </div>
        <div className="h-2 bg-gray-100 rounded-full w-24" />
      </div>
    </div>
  );
}
