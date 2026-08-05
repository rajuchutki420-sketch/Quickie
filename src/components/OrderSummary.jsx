import { getCartTotals, MA_TAX_RATE } from '../lib/pricing';

const CATEGORY_ICONS = {
  Bakery: '🍞', Dairy: '🥛', Drinks: '🥤',
  Snacks: '🍫', Essentials: '🛒', Meat: '🥩', Produce: '🥦',
};

export default function OrderSummary({ items, showItems = false, showReward = true, ctaLabel, onCta }) {
  const { subtotal, delivery, tax, total } = getCartTotals(items);
  const itemCount = items.reduce((s, i) => s + i.qty, 0);

  return (
    <div className="bg-white/5 border border-white/10 rounded-3xl p-6 sticky top-24">
      <h2 className="font-black text-white text-lg uppercase tracking-tight mb-5">Order Summary</h2>

      {showReward && (
        <div className="bg-pink-500/10 border border-pink-500/20 rounded-2xl px-4 py-3 mb-5 flex items-center gap-2.5">
          <span className="text-lg">🎁</span>
          <p className="text-pink-400 text-xs font-bold">50 launch points reserved</p>
        </div>
      )}

      {showItems && items.length > 0 && (
        <ul className="divide-y divide-white/5 mb-5 max-h-64 overflow-y-auto -mx-1 px-1">
          {items.map((item) => (
            <li key={item.id} className="flex items-center gap-3 py-3">
              <div className="w-10 h-10 bg-white/5 border border-white/8 rounded-xl flex items-center justify-center text-xl shrink-0">
                {CATEGORY_ICONS[item.category] || '🛍️'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">{item.name}</p>
                <p className="text-gray-500 text-xs">Qty: {item.qty}</p>
              </div>
              <p className="text-sm font-bold text-white shrink-0">
                ${(Number(item.price) * item.qty).toFixed(2)}
              </p>
            </li>
          ))}
        </ul>
      )}

      <div className="space-y-3 mb-5">
        <div className="flex justify-between text-sm text-gray-400">
          <span>Subtotal ({itemCount} item{itemCount !== 1 ? 's' : ''})</span>
          <span className="font-semibold text-white">${subtotal.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-sm text-gray-400">
          <span>Delivery fee</span>
          <span className="font-semibold text-green-400">${delivery.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-sm text-gray-400">
          <span>Tax (MA {(MA_TAX_RATE * 100).toFixed(2)}%)</span>
          <span className="font-semibold text-white">${tax.toFixed(2)}</span>
        </div>
        <div className="border-t border-white/10 pt-3 flex justify-between font-black text-white">
          <span>Total</span>
          <span className="text-pink-400 text-xl">${total.toFixed(2)}</span>
        </div>
      </div>

      {ctaLabel && onCta && (
        <button
          onClick={onCta}
          className="w-full bg-pink-500 hover:bg-pink-600 text-white font-black py-3.5 rounded-2xl text-sm transition active:scale-95 mb-3 shadow-lg shadow-pink-500/20"
        >
          {ctaLabel}
        </button>
      )}

      <div className="space-y-2 pt-2">
        {['⚡ Under 10 min delivery', '💰 Flat $2 fee, no surprises', '🔒 Your info stays private'].map((f) => (
          <p key={f} className="text-gray-500 text-xs">{f}</p>
        ))}
      </div>
    </div>
  );
}
