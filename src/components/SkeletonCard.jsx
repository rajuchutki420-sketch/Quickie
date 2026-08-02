export default function SkeletonCard() {
  return (
    <div className="rounded-3xl bg-white/5 border border-white/8 overflow-hidden animate-pulse">
      <div className="h-44 bg-white/5" />
      <div className="p-4 space-y-3">
        <div className="h-3 bg-white/8 rounded-full w-3/4" />
        <div className="h-3 bg-white/8 rounded-full w-1/2" />
        <div className="flex items-center justify-between pt-1">
          <div className="h-4 bg-white/8 rounded-full w-16" />
          <div className="w-8 h-8 bg-white/8 rounded-full" />
        </div>
        <div className="h-2 bg-white/5 rounded-full w-24" />
      </div>
    </div>
  );
}
