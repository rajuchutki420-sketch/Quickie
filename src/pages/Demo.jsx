import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API = import.meta.env.VITE_API_URL || '';

const DEMO_IDS = ['f7','f1','f6','v18','v4','d1','d4','bv1'];

const DELIVERY_STAGES = [
  { icon: '📋', label: 'Order placed'       },
  { icon: '🛒', label: 'Picking items'      },
  { icon: '🏃', label: 'Runner on the way'  },
  { icon: '🎉', label: 'Delivered!'         },
];

const DELIVERY_DELAYS = [0, 1200, 3000, 4800];

const base = 'min-h-screen bg-[#0B1020] text-white font-sans flex flex-col';

export default function Demo() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [cart, setCart] = useState([]);
  const [ghosts, setGhosts] = useState([]);
  const [badgeKey, setBadgeKey] = useState(0);
  const [deliveryIdx, setDeliveryIdx] = useState(0);
  const [deliveryPct, setDeliveryPct] = useState(0);
  const [demoItems, setDemoItems] = useState([]);

  useEffect(() => {
    axios.get(`${API}/api/inventory`).then((res) => {
      const all = res.data;
      const picked = DEMO_IDS.map((id) => all.find((p) => p.id === id)).filter(Boolean);
      setDemoItems(picked.length >= 4 ? picked : all.slice(0, 8));
    }).catch(() => {});
  }, []);

  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  const subtotal  = cart.reduce((s, i) => s + i.price * i.qty, 0);

  /* ── item add (with fly animation) ── */
  const handleTapItem = (item, e) => {
    const rect    = e.currentTarget.getBoundingClientRect();
    const startX  = rect.left + rect.width / 2;
    const startY  = rect.top  + rect.height / 2;
    const targetX = window.innerWidth - 64;
    const targetY = 50;
    const ghost = {
      id:    `${item.id}-${Date.now()}`,
      emoji: item.emoji,
      image: item.image,
      x:     startX,
      y:     startY,
      dx:    targetX - startX,
      dy:    targetY - startY,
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

  /* ── delivery animation (step 3) ── */
  useEffect(() => {
    if (step !== 3) return;
    const timers = DELIVERY_DELAYS.map((delay, i) =>
      setTimeout(() => {
        setDeliveryIdx(i);
        setDeliveryPct(Math.round((i / (DELIVERY_STAGES.length - 1)) * 100));
      }, delay),
    );
    const navTimer = setTimeout(() => navigate('/confirmation'), 6200);
    return () => { timers.forEach(clearTimeout); clearTimeout(navTimer); };
  }, [step, navigate]);

  /* ═══ STEP 0 — Welcome ═══ */
  if (step === 0) return (
    <div className={`${base} items-center justify-center px-6 text-center`}>
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-pink-600/8 rounded-full blur-[120px] pointer-events-none" />

      <div className="relative z-10 max-w-md mx-auto animate-slide-up">
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center text-4xl mx-auto mb-8 shadow-xl shadow-pink-500/30">
          🛍️
        </div>
        <p className="text-pink-500 text-xs font-bold uppercase tracking-[0.3em] mb-4">Interactive preview</p>
        <h1 className="text-4xl sm:text-5xl font-black uppercase tracking-tighter leading-[0.88] mb-5">
          See how<br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-purple-400">
            Quickie works
          </span>
        </h1>
        <p className="text-gray-400 text-base leading-relaxed mb-10 max-w-sm mx-auto">
          Add a few groceries, watch your cart update live, and see how fast we can deliver — all before we launch.
        </p>
        <button
          onClick={() => setStep(1)}
          className="animate-glow bg-pink-500 hover:bg-pink-600 text-white font-black px-12 py-4 rounded-2xl text-base transition active:scale-95"
        >
          Start Demo →
        </button>
        <p className="text-gray-600 text-xs mt-5">Takes about 30 seconds</p>
      </div>
    </div>
  );

  /* ═══ STEP 1 — Add items ═══ */
  if (step === 1) return (
    <div className={base}>
      {/* Ghost fly elements */}
      {ghosts.map((g) => (
        <div
          key={g.id}
          className="fixed z-[100] w-10 h-10 pointer-events-none"
          style={{
            left: g.x,
            top:  g.y,
            '--dx': `${g.dx}px`,
            '--dy': `${g.dy}px`,
            transform: 'translate(-50%, -50%)',
            animation: 'flyCart 0.65s cubic-bezier(0.32, 0.72, 0, 1) forwards',
          }}
        >
          {g.image
            ? <img src={g.image} alt="" className="w-full h-full object-contain bg-white rounded-xl p-1" />
            : <span className="text-3xl">{g.emoji}</span>
          }
        </div>
      ))}

      {/* Top bar */}
      <div className="sticky top-0 z-20 bg-[#0B1020]/90 backdrop-blur-md border-b border-white/5 px-6 py-4 flex items-center justify-between">
        <div>
          <p className="text-[11px] text-gray-500 uppercase tracking-widest font-bold">Step 1 of 3</p>
          <p className="text-white font-black text-sm">Pick some groceries</p>
        </div>
        {cartCount > 0 ? (
          <button
            onClick={() => setStep(2)}
            className="bg-pink-500 hover:bg-pink-600 text-white font-black text-sm px-5 py-2.5 rounded-xl transition active:scale-95 flex items-center gap-2"
          >
            <span
              key={badgeKey}
              className="animate-badge-pop bg-white/20 text-white text-xs font-black px-1.5 py-0.5 rounded-md"
            >
              {cartCount}
            </span>
            View Cart →
          </button>
        ) : (
          <div className="w-10 h-10 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center text-gray-600 text-lg">
            🛒
          </div>
        )}
      </div>

      <div className="flex-1 max-w-2xl mx-auto w-full px-5 py-8">
        <p className="text-gray-500 text-sm mb-6 text-center">Tap items to add them to your cart</p>

        {demoItems.length === 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="bg-white/5 border border-white/8 rounded-2xl h-36 animate-pulse" />
            ))}
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {demoItems.map((item) => {
            const inCart = cart.find((c) => c.id === item.id);
            return (
              <button
                key={item.id}
                onClick={(e) => handleTapItem(item, e)}
                className={`relative border rounded-2xl overflow-hidden text-center transition-all duration-200 active:scale-95 ${
                  inCart
                    ? 'border-pink-500/60 shadow-lg shadow-pink-500/10'
                    : 'border-white/8 hover:border-white/20'
                }`}
              >
                <div className="bg-white h-28 w-full flex items-center justify-center">
                  {item.image
                    ? <img src={item.image} alt={item.name} className="h-full w-full object-contain p-2" />
                    : <span className="text-4xl">{item.emoji}</span>
                  }
                </div>
                <div className={`px-2 py-2 ${inCart ? 'bg-pink-500/10' : 'bg-white/5'}`}>
                  <p className="text-white text-[11px] font-bold leading-snug mb-0.5 line-clamp-1">{item.name}</p>
                  <p className="text-pink-400 font-black text-sm">${Number(item.price).toFixed(2)}</p>
                </div>
                {inCart && (
                  <div
                    key={`badge-${item.id}-${inCart.qty}`}
                    className="absolute top-1.5 right-1.5 w-6 h-6 bg-pink-500 rounded-full flex items-center justify-center text-white text-xs font-black shadow-lg animate-badge-pop"
                  >
                    {inCart.qty}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {cartCount === 0 && demoItems.length > 0 && (
          <p className="text-center text-gray-600 text-xs mt-8">Add at least one item to continue</p>
        )}
      </div>
    </div>
  );

  /* ═══ STEP 2 — Cart summary ═══ */
  if (step === 2) return (
    <div className={base}>
      <div className="sticky top-0 z-20 bg-[#0B1020]/90 backdrop-blur-md border-b border-white/5 px-6 py-4 flex items-center justify-between">
        <div>
          <p className="text-[11px] text-gray-500 uppercase tracking-widest font-bold">Step 2 of 3</p>
          <p className="text-white font-black text-sm">Your cart</p>
        </div>
        <button onClick={() => setStep(1)} className="text-gray-500 hover:text-gray-300 text-sm transition">
          ← Edit
        </button>
      </div>

      <div className="flex-1 max-w-md mx-auto w-full px-5 py-8 animate-slide-up">

        {/* Cart items */}
        <div className="bg-white/5 border border-white/8 rounded-3xl overflow-hidden mb-5">
          {cart.map((item) => (
            <div key={item.id} className="flex items-center gap-3 px-5 py-4 border-b border-white/5 last:border-0">
              <span className="text-2xl">{item.emoji}</span>
              <div className="flex-1 min-w-0">
                <p className="text-white text-sm font-semibold leading-snug truncate">{item.name}</p>
                <p className="text-gray-500 text-xs mt-0.5">qty {item.qty}</p>
              </div>
              <p className="text-pink-400 font-black text-sm shrink-0">
                ${(item.price * item.qty).toFixed(2)}
              </p>
              <button
                onClick={() => removeItem(item.id)}
                className="text-gray-700 hover:text-red-400 text-xl transition ml-1 leading-none"
                aria-label="Remove"
              >
                ×
              </button>
            </div>
          ))}
        </div>

        {/* Pricing */}
        <div className="bg-white/5 border border-white/8 rounded-3xl p-5 mb-5 space-y-3">
          <div className="flex justify-between text-sm text-gray-400">
            <span>Subtotal</span>
            <span>${subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm text-gray-400">
            <span>Tax</span>
            <span>$0.00</span>
          </div>
          <div className="flex justify-between text-sm">
            <div className="flex items-center gap-1.5 text-gray-400">
              <span>Delivery</span>
              <span className="text-[10px] bg-pink-500/20 text-pink-400 px-1.5 py-0.5 rounded-md font-black">FLAT</span>
            </div>
            <span className="text-green-400 font-bold">$2.00</span>
          </div>
          <div className="pt-3 border-t border-white/8 flex justify-between font-black text-white text-base">
            <span>Total</span>
            <span>${(subtotal + 2).toFixed(2)}</span>
          </div>
        </div>

        {/* ETA */}
        <div className="bg-gradient-to-r from-pink-500/15 to-purple-500/10 border border-pink-500/20 rounded-3xl p-5 mb-8 flex items-center gap-4">
          <span className="text-3xl">⚡</span>
          <div>
            <p className="text-white font-black text-sm">Estimated delivery</p>
            <p className="text-pink-400 font-black text-2xl leading-none mt-1">Under 10 min</p>
          </div>
        </div>

        <button
          onClick={() => {
            const email = localStorage.getItem('quickie_email') || '';
            const total = subtotal + 2;
            axios.post(`${API}/api/cart/save`, { email, items: cart, total }).catch(() => {});
            setStep(3);
          }}
          className="animate-glow w-full bg-pink-500 hover:bg-pink-600 text-white font-black py-4 rounded-2xl text-base transition active:scale-95"
        >
          Place Demo Order →
        </button>
        <p className="text-center text-gray-600 text-xs mt-3">No payment · No real order · Just a preview</p>
      </div>
    </div>
  );

  /* ═══ STEP 3 — Delivery animation ═══ */
  return (
    <div className={`${base} items-center justify-center px-6 text-center`}>
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-purple-600/8 rounded-full blur-[120px] pointer-events-none" />

      <div className="relative z-10 max-w-sm mx-auto w-full animate-slide-up">
        <p className="text-[11px] text-gray-500 uppercase tracking-widest font-bold mb-8">Step 3 of 3</p>

        {/* Animated stage icon */}
        <div className="relative flex justify-center mb-6">
          <div className="absolute inset-0 bg-pink-500/15 rounded-full blur-3xl" />
          <span className="relative text-7xl animate-bounce">{DELIVERY_STAGES[deliveryIdx].icon}</span>
        </div>

        <h2 className="text-3xl font-black uppercase tracking-tighter mb-2">
          {DELIVERY_STAGES[deliveryIdx].label}
        </h2>
        <p className="text-gray-500 text-sm mb-10">
          {deliveryIdx < 3 ? 'Watching your order come together…' : "Your groceries have arrived. That's Quickie."}
        </p>

        {/* Progress bar */}
        <div className="bg-white/8 rounded-full h-2.5 mb-8 overflow-hidden">
          <div
            className="shimmer-bar h-full rounded-full transition-all duration-[1200ms] ease-out"
            style={{ width: `${deliveryPct}%` }}
          />
        </div>

        {/* Stage track */}
        <div className="relative flex justify-between items-start px-1">
          {/* connecting line */}
          <div className="absolute top-4 left-4 right-4 h-px bg-white/8 -z-0" />
          {DELIVERY_STAGES.map(({ icon, label }, i) => (
            <div key={label} className="relative z-10 flex flex-col items-center gap-2 w-1/4">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-base transition-all duration-500 ${
                  i <= deliveryIdx
                    ? 'bg-pink-500 shadow-lg shadow-pink-500/50 scale-110'
                    : 'bg-white/8'
                }`}
              >
                {icon}
              </div>
              <p className={`text-[9px] font-bold uppercase tracking-wide leading-tight text-center transition-colors ${
                i <= deliveryIdx ? 'text-pink-400' : 'text-gray-700'
              }`}>
                {label}
              </p>
            </div>
          ))}
        </div>

        {deliveryIdx === 3 && (
          <p className="mt-10 text-gray-400 text-sm animate-slide-up">
            Heading to your confirmation…
          </p>
        )}
      </div>
    </div>
  );
}
