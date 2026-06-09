export default function RewardCard({ className = '' }) {
  return (
    <div className={`bg-gradient-to-br from-pink-500 to-pink-600 rounded-3xl shadow-xl p-8 text-center ${className}`}>
      <p className="text-white/60 text-xs font-bold uppercase tracking-widest mb-3">Your launch reward</p>
      <p className="text-7xl font-black text-white leading-none mb-1">50</p>
      <p className="text-white font-black text-xl tracking-tight">BONUS POINTS</p>
      <p className="text-white/60 text-sm mt-2">Reserved for launch</p>
    </div>
  );
}
