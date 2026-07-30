import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import ProgressStepper from '../components/ProgressStepper';
import OrderSummary from '../components/OrderSummary';
import EmptyState from '../components/EmptyState';

const CATEGORY_ICONS = {
  Bakery: '🍞', Dairy: '🥛', Drinks: '🥤',
  Snacks: '🍫', Essentials: '🛒', Meat: '🥩', Produce: '🥦',
};

function ProductThumb({ item, size = 'w-14 h-14' }) {
  const [failed, setFailed] = useState(false);
  if (item.image && !failed) {
    return (
      <div className={`${size} bg-white rounded-2xl shrink-0 overflow-hidden border border-gray-200`}>
        <img src={item.image} alt={item.name} className="w-full h-full object-contain p-1.5" onError={() => setFailed(true)} />
      </div>
    );
  }
  return (
    <div className={`${size} bg-gradient-to-br from-pink-50 to-purple-50 rounded-2xl flex items-center justify-center text-2xl shrink-0 border border-gray-100`}>
      {item.emoji || CATEGORY_ICONS[item.category] || '🛍️'}
    </div>
  );
}

function CartItemCard({ item, onIncrement, onDecrement, onRemove }) {
  return (
    <div className="bg-white border border-gray-200 shadow-sm rounded-3xl p-5">
      <div className="flex items-center gap-4">
        <ProductThumb item={item} />
        <div className="flex-1 min-w-0">
          <p className="font-bold text-gray-900 text-sm leading-snug line-clamp-2">{item.name}</p>
          <p className="text-pink-600 font-bold text-base mt-0.5">${Number(item.price).toFixed(2)}</p>
        </div>
      </div>

      <div className="flex items-center justify-between mt-4">
        <div className="flex items-center gap-1 bg-gray-100 rounded-xl px-1 py-0.5">
          <button
            onClick={() => onDecrement(item.id)}
            className="w-8 h-8 flex items-center justify-center text-gray-500 hover:text-pink-600 font-bold text-xl leading-none transition-colors"
          >
            −
          </button>
          <span className="text-gray-900 font-bold text-sm w-6 text-center">{item.qty}</span>
          <button
            onClick={() => onIncrement(item.id)}
            className="w-8 h-8 flex items-center justify-center text-gray-500 hover:text-pink-600 font-bold text-xl leading-none transition-colors"
          >
            +
          </button>
        </div>

        <div className="flex items-center gap-4">
          <p className="text-gray-900 font-bold text-sm">
            ${(Number(item.price) * item.qty).toFixed(2)}
          </p>
          <button
            onClick={() => onRemove(item.id)}
            className="text-gray-400 hover:text-red-500 transition-colors text-lg"
            aria-label="Remove item"
          >
            🗑
          </button>
        </div>
      </div>
    </div>
  );
}

function CartItemRow({ item, onIncrement, onDecrement, onRemove }) {
  return (
    <div className="grid grid-cols-12 gap-4 py-5 items-center border-b border-gray-100 last:border-0">
      <div className="col-span-5 flex items-center gap-3">
        <ProductThumb item={item} />
        <div>
          <p className="font-semibold text-gray-900 text-sm leading-snug line-clamp-2">{item.name}</p>
          <button
            onClick={() => onRemove(item.id)}
            className="text-xs text-gray-400 hover:text-red-500 transition-colors mt-1 flex items-center gap-1"
          >
            🗑 Remove
          </button>
        </div>
      </div>
      <div className="col-span-2 text-center">
        <p className="text-pink-600 font-bold text-sm">${Number(item.price).toFixed(2)}</p>
      </div>
      <div className="col-span-3 flex justify-center">
        <div className="flex items-center gap-1 bg-gray-100 rounded-xl px-1 py-0.5">
          <button onClick={() => onDecrement(item.id)} className="w-7 h-7 flex items-center justify-center text-gray-500 hover:text-pink-600 font-bold text-lg leading-none transition-colors">−</button>
          <span className="text-gray-900 font-bold text-sm w-5 text-center">{item.qty}</span>
          <button onClick={() => onIncrement(item.id)} className="w-7 h-7 flex items-center justify-center text-gray-500 hover:text-pink-600 font-bold text-lg leading-none transition-colors">+</button>
        </div>
      </div>
      <div className="col-span-2 text-right">
        <p className="text-pink-600 font-bold text-sm">${(Number(item.price) * item.qty).toFixed(2)}</p>
      </div>
    </div>
  );
}

export default function Cart() {
  const [cart, setCart] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    try {
      const stored = localStorage.getItem('quickie_cart');
      if (stored) setCart(JSON.parse(stored));
    } catch { /* ignore */ }
  }, []);

  const save = (updated) => {
    setCart(updated);
    localStorage.setItem('quickie_cart', JSON.stringify(updated));
  };

  const increment = (id) => save(cart.map((i) => i.id === id ? { ...i, qty: i.qty + 1 } : i));
  const decrement = (id) => save(cart.map((i) => i.id === id ? { ...i, qty: i.qty - 1 } : i).filter((i) => i.qty > 0));
  const removeItem = (id) => save(cart.filter((i) => i.id !== id));
  const clear = () => save([]);

  return (
    <div className="min-h-screen bg-white text-gray-900 font-sans">
      <Navbar cartCount={cart.reduce((s, i) => s + i.qty, 0)}>
        <ProgressStepper current={1} />
      </Navbar>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 pb-20">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight mb-8">
          Your Cart
        </h1>

        {cart.length === 0 ? (
          <EmptyState
            icon="🛒"
            title="Your cart is empty"
            description="Add some groceries from the store to get started."
            actionPath="/store"
            actionLabel="Browse Store →"
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">

              {/* Mobile cards */}
              <div className="md:hidden space-y-3">
                {cart.map((item) => (
                  <CartItemCard
                    key={item.id}
                    item={item}
                    onIncrement={increment}
                    onDecrement={decrement}
                    onRemove={removeItem}
                  />
                ))}
              </div>

              {/* Desktop table */}
              <div className="hidden md:block bg-white border border-gray-200 shadow-sm rounded-3xl overflow-hidden">
                <div className="grid grid-cols-12 gap-4 px-6 py-3.5 border-b border-gray-100 text-xs font-bold text-gray-400 uppercase tracking-widest">
                  <div className="col-span-5">Product</div>
                  <div className="col-span-2 text-center">Price</div>
                  <div className="col-span-3 text-center">Quantity</div>
                  <div className="col-span-2 text-right">Subtotal</div>
                </div>
                <div className="px-6">
                  {cart.map((item) => (
                    <CartItemRow
                      key={item.id}
                      item={item}
                      onIncrement={increment}
                      onDecrement={decrement}
                      onRemove={removeItem}
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  onClick={() => navigate('/store')}
                  className="border border-gray-200 hover:border-gray-300 text-gray-500 hover:text-gray-900 font-medium text-sm px-5 py-2.5 rounded-2xl transition"
                >
                  ← Keep Shopping
                </button>
                <button
                  onClick={clear}
                  className="border border-red-200 hover:bg-red-50 text-red-500 hover:text-red-600 font-medium text-sm px-5 py-2.5 rounded-2xl transition"
                >
                  🗑 Clear Cart
                </button>
              </div>
            </div>

            <div>
              <OrderSummary
                items={cart}
                showReward
                ctaLabel="Reserve My Spot →"
                onCta={() => navigate('/checkout')}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
