import { useNavigate } from 'react-router-dom';

export default function FloatingCart({ items }) {
  const navigate  = useNavigate();
  const count     = items.reduce((s, i) => s + i.qty, 0);
  const subtotal  = items.reduce((s, i) => s + Number(i.price) * i.qty, 0);
  const total     = subtotal + 2;

  if (count === 0) return null;

  return (
    <div className="fixed bottom-8 right-8 z-40 hidden lg:block">
      <div className="bg-gray-900 text-white rounded-3xl shadow-2xl p-5 min-w-[190px] border border-white/5">
        <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mb-0.5">
          {count} Item{count !== 1 ? 's' : ''}
        </p>
        <p className="text-white font-black text-2xl mb-4">${total.toFixed(2)}</p>
        <button
          onClick={() => navigate('/cart')}
          className="w-full bg-pink-500 hover:bg-pink-600 text-white font-bold text-sm py-2.5 rounded-2xl transition active:scale-95"
        >
          View Cart →
        </button>
      </div>
    </div>
  );
}
