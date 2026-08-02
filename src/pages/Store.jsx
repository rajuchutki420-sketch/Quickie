import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../components/Navbar';
import ProductCard from '../components/ProductCard';
import SkeletonCard from '../components/SkeletonCard';
import FloatingCart from '../components/FloatingCart';
import EmptyState from '../components/EmptyState';

const API = import.meta.env.VITE_API_URL || '';

const CATEGORY_ICONS = {
  'Dairy & Eggs':   '🥛',
  'Fresh Produce':  '🥦',
  'Bakery':         '🍞',
  'Beverages':      '🥤',
  'Snacks':         '🍫',
  'Pantry':         '🫙',
  'Meat & Protein': '🥩',
};

export default function Store() {
  const [products, setProducts]             = useState([]);
  const [cart, setCart]                     = useState({});
  const [loading, setLoading]               = useState(true);
  const [error, setError]                   = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const navigate = useNavigate();

  useEffect(() => {
    axios
      .get(`${API}/api/inventory`)
      .then((r) => setProducts(r.data))
      .catch(() => setError('Could not load inventory. Is the backend running?'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    // Clear cart if it was built from the old placeholder inventory (numeric IDs)
    try {
      const stored = localStorage.getItem('quickie_cart');
      if (stored) {
        const arr = JSON.parse(stored);
        const hasOldIds = arr.some((i) => typeof i.id === 'number');
        if (hasOldIds) {
          localStorage.removeItem('quickie_cart');
          return;
        }
        const map = {};
        arr.forEach((item) => { map[item.id] = item; });
        setCart(map);
      }
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    localStorage.setItem('quickie_cart', JSON.stringify(Object.values(cart)));
  }, [cart]);

  const add = (product) =>
    setCart((prev) => ({
      ...prev,
      [product.id]: { ...product, qty: (prev[product.id]?.qty || 0) + 1 },
    }));

  const remove = (id) =>
    setCart((prev) => {
      const next = { ...prev };
      if (next[id].qty > 1) next[id] = { ...next[id], qty: next[id].qty - 1 };
      else delete next[id];
      return next;
    });

  const cartItems = Object.values(cart);
  const itemCount = cartItems.reduce((s, i) => s + i.qty, 0);
  const subtotal  = cartItems.reduce((s, i) => s + Number(i.price) * i.qty, 0);

  const categories = useMemo(
    () => ['All', ...[...new Set(products.map((p) => p.category))].sort((a, b) => a.localeCompare(b))],
    [products],
  );

  const popularIds = useMemo(() => {
    const seen = new Set();
    const ids  = new Set();
    products.forEach((p) => {
      if (!seen.has(p.category)) { seen.add(p.category); ids.add(p.id); }
    });
    return ids;
  }, [products]);

  const visible = activeCategory === 'All'
    ? products
    : products.filter((p) => p.category === activeCategory);

  return (
    <div className="min-h-screen bg-[#0B1020] text-white font-sans">
      <Navbar cartCount={itemCount} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex gap-8">

        {/* ── Sidebar ── */}
        <aside className="w-56 shrink-0 hidden md:block">
          <div className="sticky top-24">
            <h3 className="font-black text-gray-500 text-xs uppercase tracking-widest mb-4 px-3">
              Categories
            </h3>
            <ul className="space-y-0.5">
              {categories.map((cat) => (
                <li key={cat}>
                  <button
                    onClick={() => setActiveCategory(cat)}
                    className={`sidebar-item w-full text-left px-3 py-2.5 rounded-2xl text-sm font-medium flex items-center gap-2 transition-all ${
                      activeCategory === cat
                        ? 'bg-pink-500 text-white shadow-lg shadow-pink-500/20'
                        : 'text-gray-400 hover:bg-white/5 hover:text-pink-400'
                    }`}
                  >
                    {cat !== 'All' && <span>{CATEGORY_ICONS[cat] || '🛍️'}</span>}
                    <span className="flex-1">{cat}</span>
                    {cat !== 'All' && (
                      <span className={`text-xs ${activeCategory === cat ? 'text-white/60' : 'text-gray-600'}`}>
                        {products.filter((p) => p.category === cat).length}
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ul>

            {/* Reward promo */}
            <div className="mt-8 bg-gradient-to-br from-pink-500/20 to-purple-500/10 border border-pink-500/20 rounded-3xl p-5 text-center">
              <p className="text-gray-400 text-xs uppercase tracking-widest font-bold mb-1">Launch reward</p>
              <p className="text-5xl font-black text-white leading-none mt-2">50</p>
              <p className="text-pink-400 font-black text-lg">Points</p>
              <p className="text-gray-500 text-xs mt-1 mb-4">reserved for early signups</p>
              <button
                onClick={() => navigate('/signup')}
                className="bg-pink-500 hover:bg-pink-600 text-white font-bold text-xs px-4 py-2 rounded-xl transition w-full active:scale-95"
              >
                Claim Now →
              </button>
            </div>
          </div>
        </aside>

        {/* ── Main ── */}
        <main className="flex-1 min-w-0">
          {/* Mobile category pills */}
          <div className="flex gap-2 overflow-x-auto pb-3 mb-5 md:hidden">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`shrink-0 px-4 py-1.5 rounded-full text-xs font-bold border transition ${
                  activeCategory === cat
                    ? 'bg-pink-500 border-pink-500 text-white'
                    : 'border-white/10 text-gray-400 hover:border-pink-500/50 hover:text-pink-400'
                }`}
              >
                {cat !== 'All' && CATEGORY_ICONS[cat]} {cat}
              </button>
            ))}
          </div>

          {/* Page title + cart button */}
          <div className="flex items-end justify-between mb-6">
            <div>
              <p className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-1">
                {activeCategory === 'All' ? 'Browse' : 'Category'}
              </p>
              <h1 className="text-3xl sm:text-4xl font-black text-white uppercase tracking-tighter leading-none">
                {activeCategory === 'All' ? 'ALL PRODUCTS' : activeCategory.toUpperCase()}
              </h1>
              {!loading && (
                <p className="text-gray-600 text-xs mt-1">{visible.length} items</p>
              )}
            </div>
            {itemCount > 0 && (
              <button
                onClick={() => navigate('/cart')}
                className="bg-pink-500 hover:bg-pink-600 text-white font-black text-sm px-5 py-2.5 rounded-2xl transition active:scale-95 shadow-lg shadow-pink-500/20 hidden md:block"
              >
                View Cart ({itemCount}) →
              </button>
            )}
          </div>

          {error && (
            <div className="bg-red-500/10 text-red-400 border border-red-500/20 rounded-2xl p-4 text-sm text-center mb-6">
              {error}
            </div>
          )}

          {loading && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          )}

          {!loading && !error && visible.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {visible.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  qty={cart[product.id]?.qty || 0}
                  onAdd={add}
                  onRemove={remove}
                  popular={popularIds.has(product.id)}
                />
              ))}
            </div>
          )}

          {!loading && !error && visible.length === 0 && (
            <EmptyState
              icon="🛍️"
              title="Nothing in this category"
              description="Try browsing another category or check back later."
            />
          )}
        </main>
      </div>

      <FloatingCart items={cartItems} />

      {/* Mobile sticky cart bar */}
      {itemCount > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-30 bg-[#0B1020]/95 backdrop-blur-md border-t border-white/5 px-4 py-4 lg:hidden">
          <button
            onClick={() => navigate('/cart')}
            className="w-full bg-pink-500 hover:bg-pink-600 text-white font-black py-3.5 rounded-2xl text-sm transition active:scale-95 shadow-lg shadow-pink-500/20"
          >
            View Cart — {itemCount} item{itemCount !== 1 ? 's' : ''} · ${(subtotal + 2).toFixed(2)}
          </button>
        </div>
      )}
      {itemCount > 0 && <div className="h-24 lg:hidden" />}
    </div>
  );
}
