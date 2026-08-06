import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../components/Navbar';
import ProgressStepper from '../components/ProgressStepper';
import OrderSummary from '../components/OrderSummary';
import { getCartTotals } from '../lib/pricing';

const API = import.meta.env.VITE_API_URL || '';

const FIELDS = [
  { key: 'name',  label: 'Full Name',    type: 'text',  placeholder: 'Jane Smith',      required: true },
  { key: 'email', label: 'Email Address', type: 'email', placeholder: 'you@example.com', required: true },
];

const DELIVERY_STATS = [
  { icon: '⚡', val: '<10 min',  lbl: 'Delivery time' },
  { icon: '💰', val: '$2.00',   lbl: 'Delivery fee'  },
  { icon: '📦', val: 'No min.', lbl: 'Order minimum' },
];

export default function Checkout() {
  const [cart, setCart]       = useState([]);
  const [form, setForm]       = useState({ name: '', email: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    try {
      const stored = localStorage.getItem('quickie_cart');
      if (stored) setCart(JSON.parse(stored));
    } catch { /* ignore */ }
    const savedEmail = localStorage.getItem('quickie_email');
    const savedName  = localStorage.getItem('quickie_name');
    setForm((p) => ({
      ...p,
      ...(savedEmail ? { email: savedEmail } : {}),
      ...(savedName  ? { name: savedName }   : {}),
    }));
  }, []);

  useEffect(() => {
    if (!loading && cart.length === 0) {
      try {
        const stored = localStorage.getItem('quickie_cart');
        if (!stored || JSON.parse(stored).length === 0) navigate('/store');
      } catch { navigate('/store'); }
    }
  }, [cart, loading, navigate]);

  const field = (key) => (e) => setForm((p) => ({ ...p, [key]: e.target.value }));
  const { subtotal, delivery, tax, total } = getCartTotals(cart);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    localStorage.setItem('quickie_last_order', JSON.stringify({ items: cart, subtotal, delivery, tax, total }));
    try {
      if (form.email) {
        localStorage.setItem('quickie_email', form.email);
        localStorage.setItem('quickie_name', form.name);
        try { await axios.post(`${API}/api/emails`, { name: form.name, email: form.email }); } catch { /* ok if duplicate */ }
      }
      await axios.post(`${API}/api/cart/save`, { email: form.email, name: form.name, items: cart, subtotal, delivery, tax, total });
      localStorage.removeItem('quickie_cart');
      navigate('/confirmation');
    } catch {
      localStorage.removeItem('quickie_cart');
      navigate('/confirmation');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B1020] text-white font-sans">
      <Navbar cartCount={cart.reduce((s, i) => s + i.qty, 0)}>
        <ProgressStepper current={2} />
      </Navbar>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 pb-20">

        <div className="mb-10">
          <p className="text-pink-400 text-xs font-bold uppercase tracking-[0.3em] mb-2">Almost there</p>
          <h1 className="text-4xl sm:text-5xl font-black text-white uppercase tracking-tighter leading-[0.9] mb-3">
            Reserve your spot.
          </h1>
          <p className="text-gray-400 text-base max-w-md">
            You're helping us validate demand before launch. No payment required.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          <form onSubmit={handleSubmit} className="lg:col-span-2 space-y-5">

            {/* Contact info */}
            <div className="bg-white/5 border border-white/10 rounded-3xl p-6 sm:p-8">
              <h2 className="font-black text-white text-base uppercase tracking-tight mb-5">
                Contact Information
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {FIELDS.map(({ key, label, type, placeholder, required }) => (
                  <div key={key}>
                    <label htmlFor={key} className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1.5">
                      {label} {required && <span className="text-pink-400">*</span>}
                    </label>
                    <input
                      id={key}
                      type={type}
                      required={required}
                      placeholder={placeholder}
                      value={form[key]}
                      onChange={field(key)}
                      className="w-full bg-white/5 border-2 border-white/10 focus:border-pink-500 focus:ring-4 focus:ring-pink-500/10 outline-none rounded-2xl px-4 py-3 text-white placeholder-gray-600 text-sm transition-all"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Delivery details */}
            <div className="bg-white/5 border border-white/10 rounded-3xl p-6 sm:p-8">
              <h2 className="font-black text-white text-base uppercase tracking-tight mb-4">
                Delivery Details
              </h2>
              <div className="flex items-start gap-3 mb-5">
                <div className="w-10 h-10 bg-pink-500/10 border border-pink-500/20 rounded-2xl flex items-center justify-center text-xl shrink-0">🏠</div>
                <div>
                  <p className="font-bold text-white text-sm">Dexter Park, Boston, MA</p>
                  <p className="text-gray-400 text-xs mt-0.5 leading-relaxed">
                    We'll deliver to your unit. Estimated under 10 minutes from your order.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {DELIVERY_STATS.map(({ icon, val, lbl }) => (
                  <div
                    key={lbl}
                    className="bg-white/5 border border-white/8 rounded-2xl p-3 text-center hover:border-pink-500/30 transition-colors"
                  >
                    <p className="text-xl mb-1">{icon}</p>
                    <p className="font-black text-white text-sm">{val}</p>
                    <p className="text-gray-500 text-xs mt-0.5">{lbl}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Pre-launch notice */}
            <div className="bg-amber-500/5 border border-amber-500/20 rounded-3xl p-5 flex items-start gap-4">
              <div className="w-10 h-10 bg-amber-500/10 rounded-2xl flex items-center justify-center text-xl shrink-0">🚧</div>
              <div>
                <p className="font-black text-white text-sm mb-1">Pre-launch mode — no payment yet</p>
                <p className="text-gray-400 text-xs leading-relaxed">
                  We're validating demand before going live. Placing this order saves your cart so we know you want this.
                  <strong className="text-gray-300"> No payment information required.</strong>
                </p>
              </div>
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-2xl px-4 py-3">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-pink-500 hover:bg-pink-600 disabled:opacity-60 text-white font-black py-4 rounded-2xl text-base transition active:scale-95 shadow-lg shadow-pink-500/20 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                  </svg>
                  Saving…
                </>
              ) : `Reserve My Spot — $${total.toFixed(2)} →`}
            </button>
          </form>

          <div>
            <OrderSummary items={cart} showItems showReward />
          </div>
        </div>
      </div>
    </div>
  );
}
