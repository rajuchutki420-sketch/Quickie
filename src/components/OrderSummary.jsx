const CATEGORY_ICONS = {
  Bakery: '🍞', Dairy: '🥛', Drinks: '🥤',
  Snacks: '🍫', Essentials: '🛒', Meat: '🥩', Produce: '🥦',
};

export default function OrderSummary({ items, showItems = false, showReward = true, ctaLabel, onCta }) {
  const subtotal  = items.reduce((s, i) => s + Number(i.price) * i.qty, 0);
  const delivery  = items.length > 0 ? 2 : 0;
  const total     = subtotal + delivery;
  const itemCount = items.reduce((s, i) => s + i.qty, 0);

  return (
    <div className="bg-white border border-gray-200 shadow-sm rounded-3xl p-6 sticky top-24">
      <h2 className="font-bold text-gray-900 text-lg tracking-tight mb-5">Order Summary</h2>

      {showReward && (
        <div className="bg-pink-50 border border-pink-100 rounded-2xl px-4 py-3 mb-5 flex items-center gap-2.5">
          <span className="text-lg">🎁</span>
          <p className="text-pink-600 text-xs font-bold">50 launch points reserved</p>
        </div>
      )}

      {showItems && items.length > 0 && (
        <ul className="divide-y divide-gray-100 mb-5 max-h-64 overflow-y-auto -mx-1 px-1">
          {items.map((item) => (
            <li key={item.id} className="flex items-center gap-3 py-3">
              <div className="w-10 h-10 bg-gray-50 border border-gray-100 rounded-xl flex items-center justify-center text-xl shrink-0">
                {CATEGORY_ICONS[item.category] || '🛍️'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">{item.name}</p>
                <p className="text-gray-400 text-xs">Qty: {item.qty}</p>
              </div>
              <p className="text-sm font-bold text-gray-900 shrink-0">
                ${(Number(item.price) * item.qty).toFixed(2)}
              </p>
            </li>
          ))}
        </ul>
      )}

      <div className="space-y-3 mb-5">
        <div className="flex justify-between text-sm text-gray-500">
          <span>Subtotal ({itemCount} item{itemCount !== 1 ? 's' : ''})</span>
          <span className="font-semibold text-gray-900">${subtotal.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-sm text-gray-500">
          <span>Delivery fee</span>
          <span className="font-semibold text-green-600">${delivery.toFixed(2)}</span>
        </div>
        <div className="border-t border-gray-200 pt-3 flex justify-between font-bold text-gray-900">
          <span>Total</span>
          <span className="text-pink-600 text-xl">${total.toFixed(2)}</span>
        </div>
      </div>

      {ctaLabel && onCta && (
        <button
          onClick={onCta}
          className="w-full bg-pink-500 hover:bg-pink-600 text-white font-bold py-3.5 rounded-2xl text-sm transition active:scale-95 mb-3 shadow-sm"
        >
          {ctaLabel}
        </button>
      )}

      <div className="space-y-2 pt-2">
        {['⚡ Under 10 min delivery', '💰 Flat $2 fee, no surprises', '🔒 Your info stays private'].map((f) => (
          <p key={f} className="text-gray-400 text-xs">{f}</p>
        ))}
      </div>
    </div>
  );
}
