import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API = import.meta.env.VITE_API_URL || '';

const DELIVERY_STAGES = [
  { icon: '📋', label: 'Order placed'      },
  { icon: '🛒', label: 'Picking items'     },
  { icon: '🏃', label: 'Runner on the way' },
  { icon: '🎉', label: 'Delivered!'        },
];
const DELIVERY_DELAYS = [0, 1200, 3000, 4800];
const base = 'min-h-screen bg-white text-gray-900 font-sans flex flex-col';

export default function Demo() {
  const navigate = useNavigate();
  const [step, setStep]               = useState(0);
  const [allItems, setAllItems]       = useState([]);
  const [cart, setCart]               = useState([]);
  const [ghosts, setGhosts]           = useState([]);
  const [badgeKey, setBadgeKey]       = useState(0);
  const [activeTab, setActiveTab]     = useState('All');
  const [deliveryIdx, setDeliveryIdx] = useState(0);
  const [deliveryPct, setDeliveryPct] = useState(0);

  useEffect(() => {
    axios.get(`${API}/api/inventory`)
      .then((r) => setAllItems(r.data))
      .catch(() => {});
  }, []);

  const categories = useMemo(
    () => ['All', ...[...new Set(allItems.map((p) => p.category))].sort()],
    [allItems],
  );

  const visible = activeTab === 'All'
    ? allItems
    : allItems.filter((p) => p.category === activeTab);

  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  const subtotal  = cart.reduce((s, i) => s + Number(i.price) * i.qty, 0);

  const handleTapItem = (item, e) => {
    const rect   = e.currentTarget.getBoundingClientRect();
    const ghost  = {
      id: `${item.id}-${Date.now()}`,
      image: item.image,
      emoji: item.emoji,
      x:  rect.left + rect.width / 2,
      y:  rect.top  + rect.height / 2,
      dx: window.innerWidth - 64 - (rect.left + rect.width / 2),
      dy: 50 - (rect.top + rect.height / 2),
    };
    setGhosts((prev) => [...prev, ghost]);
    setTimeout(() => setGhosts((prev) => prev.filter((g) => g.id !== ghost.id)), 700);
    setCart((prev) => {
      const ex = prev.find((c) => c.id === item.id);
      return ex
        ? prev.map((c) => c.id === item.id ? { ...c, qty: c.qty + 1 } : c)
        : [...prev, { ...item, qty: 1 }];
    });
    setBadgeKey((k) => k + 1);
  };

  const removeItem = (id) => setCart((prev) => prev.filter((c) => c.id !== id));

  /* ── delivery animation ── */
  useEffect(() => {
    if (step !== 3) return;
    const timers = DELIVERY_DELAYS.map((delay, i) =>
      setTimeout(() => {
        setDeliveryIdx(i);
        setDeliveryPct(Math.round((i / (DELIVERY_STAGES.length - 1)) * 100));
      }, delay),
    );
    const nav = setTimeout(() => navigate('/confirmation'), 6200);
    return () => { timers.forEach(clearTimeout); clearTimeout(nav); };
  }, [step, navigate]);

  /* ═══ STEP 0 — Welcome ═══ */
  if (step === 0) return (
    <div className={`${base} items-center justify-center px-6 text-center`}>
      <div className="relative z-10 max-w-md mx-auto animate-slide-up">
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center text-4xl mx-auto mb-8 shadow-lg">
          🛍️
        </div>
        <p className="text-pink-600 text-xs font-bold uppercase tracking-[0.2em] mb-4">Interactive preview</p>
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.05] mb-5">
          See how<br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-purple-500">
            Quickie works
          </span>
        </h1>
        <p className="text-gray-500 text-base leading-relaxed mb-10 max-w-sm mx-auto">
          Browse our full inventory, add groceries to your cart, and watch them get delivered — all before we launch.
        </p>
        <button
          onClick={() => setStep(1)}
          className="bg-pink-500 hover:bg-pink-600 text-white font-bold px-12 py-4 rounded-2xl text-base transition active:scale-95 shadow-sm"
        >
          Start Demo →
        </button>
        <p className="text-gray-400 text-xs mt-5">Takes about 30 seconds</p>
      </div>
    </div>
  );

  /* ═══ STEP 1 — Full inventory browse ═══ */
  if (step === 1) return (
    <div className={base}>
      {/* Fly ghosts */}
      {ghosts.map((g) => (
        <div
          key={g.id}
          className="fixed z-[100] w-10 h-10 pointer-events-none rounded-xl overflow-hidden"
          style={{
            left: g.x, top: g.y,
            '--dx': `${g.dx}px`, '--dy': `${g.dy}px`,
            transform: 'translate(-50%,-50%)',
            animation: 'flyCart 0.65s cubic-bezier(0.32,0.72,0,1) forwards',
          }}
        >
          {g.image
            ? <img src={g.image} alt="" className="w-full h-full object-contain bg-white p-1" />
            : <span className="text-3xl flex items-center justify-center w-full h-full">{g.emoji}</span>
          }
        </div>
      ))}

      {/* Sticky top bar */}
      <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-gray-200">
        <div className="px-4 py-3 flex items-center justify-between">
          <div>
            <p className="text-[11px] text-gray-400 uppercase tracking-widest font-bold">Step 1 of 3</p>
            <p className="text-gray-900 font-bold text-sm">Pick your groceries</p>
          </div>
          {cartCount > 0 ? (
            <button
              onClick={() => setStep(2)}
              className="bg-pink-500 hover:bg-pink-600 text-white font-bold text-sm px-5 py-2.5 rounded-xl transition active:scale-95 flex items-center gap-2"
            >
              <span key={badgeKey} className="animate-badge-pop bg-white/20 text-white text-xs font-black px-1.5 py-0.5 rounded-md">
                {cartCount}
              </span>
              View Cart →
            </button>
          ) : (
            <div className="w-10 h-10 bg-gray-50 border border-gray-200 rounded-xl flex items-center justify-center text-gray-400 text-lg">
              🛒
            </div>
          )}
        </div>

        {/* Category filter tabs */}
        <div className="flex gap-2 overflow-x-auto px-4 pb-3 scrollbar-hide">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveTab(cat)}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-bold border transition ${
                activeTab === cat
                  ? 'bg-pink-500 border-pink-500 text-white'
                  : 'border-gray-200 text-gray-500 hover:border-pink-300 hover:text-pink-600'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Product grid */}
      <div className="flex-1 px-4 py-5 max-w-3xl mx-auto w-full">
        {allItems.length === 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="bg-gray-100 border border-gray-200 rounded-2xl h-40 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {visible.map((item) => {
              const inCart = cart.find((c) => c.id === item.id);
              return (
                <button
                  key={item.id}
                  onClick={(e) => handleTapItem(item, e)}
                  className={`relative border rounded-2xl overflow-hidden text-left transition-all duration-200 active:scale-95 ${
                    inCart
                      ? 'border-pink-400 shadow-sm'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="bg-gray-50 h-28 flex items-center justify-center">
                    {item.image
                      ? <img src={item.image} alt={item.name} className="h-full w-full object-contain p-2" />
                      : <span className="text-4xl">{item.emoji}</span>
                    }
                  </div>
                  <div className={`px-2.5 py-2 ${inCart ? 'bg-pink-50' : 'bg-white'}`}>
                    <p className="text-gray-900 text-[11px] font-bold leading-snug line-clamp-1">{item.name}</p>
                    <div className="flex items-center justify-between mt-0.5">
                      <p className="text-pink-600 font-bold text-sm">${Number(item.price).toFixed(2)}</p>
                      <p className="text-gray-400 text-[10px]">{item.unit}</p>
                    </div>
                  </div>
                  {inCart && (
                    <div
                      key={`b-${item.id}-${inCart.qty}`}
                      className="absolute top-1.5 right-1.5 w-6 h-6 bg-pink-500 rounded-full flex items-center justify-center text-white text-xs font-black shadow-sm animate-badge-pop"
                    >
                      {inCart.qty}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {cartCount === 0 && allItems.length > 0 && (
          <p className="text-center text-gray-400 text-xs mt-8">Tap any item to add it to your cart</p>
        )}
      </div>
    </div>
  );

  /* ═══ STEP 2 — Cart summary ═══ */
  if (step === 2) return (
    <div className={base}>
      <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <div>
          <p className="text-[11px] text-gray-400 uppercase tracking-widest font-bold">Step 2 of 3</p>
          <p className="text-gray-900 font-bold text-sm">Your cart</p>
        </div>
        <button onClick={() => setStep(1)} className="text-gray-500 hover:text-gray-900 text-sm transition">
          ← Edit
        </button>
      </div>

      <div className="flex-1 max-w-md mx-auto w-full px-5 py-8 animate-slide-up">
        <div className="bg-white border border-gray-200 shadow-sm rounded-3xl overflow-hidden mb-5">
          {cart.map((item) => (
            <div key={item.id} className="flex items-center gap-3 px-4 py-3 border-b border-gray-100 last:border-0">
              <div className="w-12 h-12 bg-gray-50 rounded-xl shrink-0 overflow-hidden">
                {item.image
                  ? <img src={item.image} alt={item.name} className="w-full h-full object-contain p-1" />
                  : <span className="w-full h-full flex items-center justify-center text-xl">{item.emoji}</span>
                }
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-gray-900 text-sm font-semibold leading-snug truncate">{item.name}</p>
                <p className="text-gray-400 text-xs mt-0.5">qty {item.qty} · {item.unit}</p>
              </div>
              <p className="text-pink-600 font-bold text-sm shrink-0">
                ${(Number(item.price) * item.qty).toFixed(2)}
              </p>
              <button
                onClick={() => removeItem(item.id)}
                className="text-gray-300 hover:text-red-500 text-xl transition ml-1 leading-none"
              >
                ×
              </button>
            </div>
          ))}
        </div>

        <div className="bg-white border border-gray-200 shadow-sm rounded-3xl p-5 mb-5 space-y-3">
          <div className="flex justify-between text-sm text-gray-500">
            <span>Subtotal</span><span>${subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm text-gray-500">
            <span>Tax</span><span>$0.00</span>
          </div>
          <div className="flex justify-between text-sm">
            <div className="flex items-center gap-1.5 text-gray-500">
              <span>Delivery</span>
              <span className="text-[10px] bg-pink-100 text-pink-600 px-1.5 py-0.5 rounded-md font-black">FLAT</span>
            </div>
            <span className="text-green-600 font-bold">$2.00</span>
          </div>
          <div className="pt-3 border-t border-gray-200 flex justify-between font-bold text-gray-900 text-base">
            <span>Total</span><span>${(subtotal + 2).toFixed(2)}</span>
          </div>
        </div>

        <div className="bg-pink-50 border border-pink-100 rounded-3xl p-5 mb-8 flex items-center gap-4">
          <span className="text-3xl">⚡</span>
          <div>
            <p className="text-gray-900 font-bold text-sm">Estimated delivery</p>
            <p className="text-pink-600 font-extrabold text-2xl leading-none mt-1">Under 10 min</p>
          </div>
        </div>

        <button
          onClick={() => {
            const email = localStorage.getItem('quickie_email') || '';
            axios.post(`${API}/api/cart/save`, { email, items: cart, total: subtotal + 2 }).catch(() => {});
            setStep(3);
          }}
          className="w-full bg-pink-500 hover:bg-pink-600 text-white font-bold py-4 rounded-2xl text-base transition active:scale-95 shadow-sm"
        >
          Place Demo Order →
        </button>
        <p className="text-center text-gray-400 text-xs mt-3">No payment · No real order · Just a preview</p>
      </div>
    </div>
  );

  /* ═══ STEP 3 — Delivery animation ═══ */
  return (
    <div className={`${base} items-center justify-center px-6 text-center`}>
      <div className="relative z-10 max-w-sm mx-auto w-full animate-slide-up">
        <p className="text-[11px] text-gray-400 uppercase tracking-widest font-bold mb-8">Step 3 of 3</p>
        <div className="relative flex justify-center mb-6">
          <span className="relative text-7xl animate-bounce">{DELIVERY_STAGES[deliveryIdx].icon}</span>
        </div>
        <h2 className="text-3xl font-extrabold tracking-tight mb-2">
          {DELIVERY_STAGES[deliveryIdx].label}
        </h2>
        <p className="text-gray-500 text-sm mb-10">
          {deliveryIdx < 3 ? 'Watching your order come together…' : "Your groceries have arrived. That's Quickie."}
        </p>
        <div className="bg-gray-100 rounded-full h-2.5 mb-8 overflow-hidden">
          <div className="shimmer-bar h-full rounded-full transition-all duration-[1200ms] ease-out" style={{ width: `${deliveryPct}%` }} />
        </div>
        <div className="relative flex justify-between items-start px-1">
          <div className="absolute top-4 left-4 right-4 h-px bg-gray-200 -z-0" />
          {DELIVERY_STAGES.map(({ icon, label }, i) => (
            <div key={label} className="relative z-10 flex flex-col items-center gap-2 w-1/4">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-base transition-all duration-500 ${i <= deliveryIdx ? 'bg-pink-500 shadow-sm scale-110' : 'bg-gray-100'}`}>
                {icon}
              </div>
              <p className={`text-[9px] font-bold uppercase tracking-wide leading-tight text-center transition-colors ${i <= deliveryIdx ? 'text-pink-600' : 'text-gray-300'}`}>
                {label}
              </p>
            </div>
          ))}
        </div>
        {deliveryIdx === 3 && (
          <p className="mt-10 text-gray-500 text-sm animate-slide-up">Heading to your confirmation…</p>
        )}
      </div>
    </div>
  );
}
