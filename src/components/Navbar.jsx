import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Navbar({ cartCount = 0, hideCta = false, children }) {
  const navigate  = useNavigate();
  const prevCount = useRef(cartCount);
  const [bounce, setBounce] = useState(false);

  useEffect(() => {
    if (cartCount > prevCount.current) {
      setBounce(false);
      requestAnimationFrame(() => requestAnimationFrame(() => setBounce(true)));
      const t = setTimeout(() => setBounce(false), 600);
      prevCount.current = cartCount;
      return () => clearTimeout(t);
    }
    prevCount.current = cartCount;
  }, [cartCount]);

  return (
    <header className="bg-[#0B1020]/90 backdrop-blur-md border-b border-white/5 sticky top-0 z-50 shrink-0">
      <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between gap-4">

        {/* Logo — idle float + bounce on cart add */}
        <button onClick={() => navigate('/')} className="shrink-0 relative" aria-label="Home">
          {bounce && (
            <span className="absolute inset-0 rounded-full bg-pink-500/30 animate-glow-ring pointer-events-none" />
          )}
          <img
            src="/logo.png"
            alt="Quickie"
            className={`mix-blend-screen h-14 w-auto transition-none ${
              bounce ? 'animate-logo-bounce' : 'animate-logo-float'
            }`}
          />
        </button>

        {children && (
          <div className="flex-1 flex justify-center">{children}</div>
        )}

        <div className="flex items-center gap-3 shrink-0">
          {cartCount > 0 && (
            <button
              onClick={() => navigate('/cart')}
              className="relative p-2 text-gray-400 hover:text-pink-400 transition-colors"
              aria-label="View cart"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <span
                key={cartCount}
                className="absolute -top-0.5 -right-0.5 bg-pink-500 text-white text-xs font-black w-4 h-4 rounded-full flex items-center justify-center leading-none animate-badge-pop"
              >
                {cartCount > 9 ? '9+' : cartCount}
              </span>
            </button>
          )}
          {!hideCta && (
            <button
              onClick={() => navigate('/signup')}
              className="bg-pink-500 hover:bg-pink-600 text-white text-sm font-bold px-3 sm:px-5 py-2.5 rounded-xl transition active:scale-95"
            >
              <span className="hidden sm:inline">Get Early Access</span>
              <span className="sm:hidden">Join →</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
