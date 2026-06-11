import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API = import.meta.env.VITE_API_URL || '';
const BOOST = 3;

/* ── data ─────────────────────────────────────────────────── */

const FLOAT_CARDS = [
  { emoji: '⚡', stat: '8 min',         sub: 'Avg delivery',          cls: 'animate-float-a' },
  { emoji: '💰', stat: '$2 flat',       sub: 'Delivery fee',          cls: 'animate-float-b' },
  { emoji: '🏠', stat: 'Building-only', sub: 'Your complex only',     cls: 'animate-float-c' },
  { emoji: '🎁', stat: '50 pts',        sub: 'Launch bonus',          cls: 'animate-float-d' },
];

const HOW_STEPS = [
  { num: '01', title: 'Join Your Building',      body: "Sign up with your email. We'll verify your building before launch."    },
  { num: '02', title: 'Shop Essentials',         body: 'Browse a curated selection of groceries priced exactly as in-store.'   },
  { num: '03', title: 'Get Delivery in Minutes', body: 'A local runner picks and delivers your order in under 10 minutes.'     },
];

/* floating grocery emojis — positioned around the hero (percentage-based) */
const FLOATING_GROCERIES = [
  { g: '🥛', p: 'top-[10%] right-[8%]',    cls: 'animate-float-a text-5xl opacity-[0.18]'  },
  { g: '🍌', p: 'top-[30%] left-[5%]',     cls: 'animate-float-b text-4xl opacity-[0.14]'  },
  { g: '🥚', p: 'top-[58%] right-[5%]',    cls: 'animate-float-c text-4xl opacity-[0.14]'  },
  { g: '🍫', p: 'bottom-[22%] left-[8%]',  cls: 'animate-float-d text-3xl opacity-[0.18]'  },
  { g: '🛵', p: 'bottom-[38%] right-[9%]', cls: 'animate-float-b text-4xl opacity-[0.16]'  },
  { g: '🍞', p: 'top-[45%] left-[2%]',     cls: 'animate-float-a text-3xl opacity-[0.10]'  },
];

/* ── hooks ────────────────────────────────────────────────── */

function useCount(target, duration = 1600) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let start = null;
    const raf = (ts) => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / duration, 1);
      setVal(Math.floor(p * target));
      if (p < 1) requestAnimationFrame(raf);
    };
    const id = requestAnimationFrame(raf);
    return () => cancelAnimationFrame(id);
  }, [target, duration]);
  return val;
}

/* ── sub-components ───────────────────────────────────────── */

function GlowCTA({ label, onClick, large }) {
  return (
    <button
      onClick={onClick}
      className={`animate-glow bg-pink-500 hover:bg-pink-600 text-white font-black rounded-2xl transition active:scale-95 ${
        large ? 'px-12 py-5 text-lg' : 'px-10 py-4 text-base'
      }`}
    >
      {label}
    </button>
  );
}

function WaitlistBar({ current = 0, goal = 250 }) {
  const animated = useCount(current, 1800);
  const pct = Math.round((animated / goal) * 100);
  return (
    <div className="w-full max-w-xs mx-auto">
      <div className="flex justify-between text-xs font-bold mb-2.5">
        <span className="text-gray-300">
          🏘️ <span className="tabular-nums">{animated}</span> residents joined
        </span>
        <span className="text-gray-600">Goal: {goal}</span>
      </div>
      <div className="bg-white/10 rounded-full h-2.5 overflow-hidden">
        <div
          className="shimmer-bar h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="text-gray-600 text-[11px] mt-2 text-center tracking-wide">
        Launching at {goal} residents · <span className="text-pink-500 font-bold">{goal - animated} spots left</span>
      </p>
    </div>
  );
}

/* Logo enters then loops with float */
function LogoHero() {
  const [entered, setEntered] = useState(false);
  return (
    <div className="flex justify-center mb-8">
      <div className="relative">
        {/* Layered glow rings */}
        <div className="absolute inset-0 bg-pink-500/20 rounded-full blur-3xl scale-[2]   animate-glow" />
        <div className="absolute inset-0 bg-purple-500/10 rounded-full blur-2xl scale-[2.8]" />
        {/* Expanding ring pulse */}
        <div className="absolute inset-0 rounded-full bg-pink-500/20 animate-glow-ring" />
        <img
          src="/logo.png"
          alt="Quickie"
          className={`relative mix-blend-screen h-40 w-auto ${entered ? 'animate-logo-float' : 'animate-logo-enter'}`}
          onAnimationEnd={() => { if (!entered) setEntered(true); }}
        />
      </div>
    </div>
  );
}

/* ── page ─────────────────────────────────────────────────── */

export default function Landing() {
  const navigate = useNavigate();
  const [signupCount, setSignupCount] = useState(0);

  useEffect(() => {
    axios.get(`${API}/api/count`)
      .then((res) => setSignupCount((res.data.count || 0) + BOOST))
      .catch(() => setSignupCount(BOOST));
  }, []);

  return (
    <div className="bg-[#0B1020] text-white font-sans overflow-x-hidden">

      {/* ══════════════════════════════════════ HERO */}
      <section className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden px-6 py-24 text-center">

        {/* Background glows */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[700px] bg-pink-600/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-purple-700/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-blue-700/5 rounded-full blur-[80px] pointer-events-none" />

        {/* Floating grocery decorations */}
        {FLOATING_GROCERIES.map(({ g, p, cls }) => (
          <div key={g} className={`absolute ${p} ${cls} pointer-events-none select-none`}>{g}</div>
        ))}

        {/* Q-tail decorative SVG — draws itself on load */}
        <svg
          viewBox="0 0 600 90"
          className="absolute bottom-16 left-1/2 -translate-x-1/2 w-[480px] sm:w-[560px] opacity-25 pointer-events-none"
          fill="none"
          aria-hidden
        >
          <path
            d="M 40 65 Q 180 8 320 48 Q 430 72 560 28"
            stroke="url(#qtailGrad)"
            strokeWidth="20"
            strokeLinecap="round"
            className="animate-tail-draw animate-tail-shimmer"
          />
          <defs>
            <linearGradient id="qtailGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#8B5CF6" />
              <stop offset="100%" stopColor="#EC4899" />
            </linearGradient>
          </defs>
        </svg>

        <div className="relative z-10 max-w-2xl mx-auto">
          {/* Logo — entrance then idle float */}
          <LogoHero />

          {/* Beta badge */}
          <span className="inline-flex items-center gap-2 bg-white/5 border border-white/10 text-gray-400 text-xs font-bold px-4 py-2 rounded-full mb-8 tracking-widest uppercase">
            🔒 Invite-only beta · Dexter Park, Boston
          </span>

          {/* Headline */}
          <h1 className="text-4xl sm:text-5xl md:text-7xl font-black uppercase tracking-tighter leading-[0.85] mb-6">
            Your apartment's<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-purple-400">
              private grocery
            </span><br />
            store.
          </h1>

          {/* Subheadline */}
          <p className="text-gray-400 text-lg leading-relaxed max-w-md mx-auto mb-4">
            Store pricing. No hidden markups.<br />
            Delivered in minutes by your building network.
          </p>

          {/* Floating stat cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 max-w-lg mx-auto my-8 sm:my-10">
            {FLOAT_CARDS.map(({ emoji, stat, sub, cls }) => (
              <div
                key={stat}
                className={`${cls} bg-white/5 border border-white/10 backdrop-blur-sm rounded-2xl px-4 py-4 text-center`}
              >
                <p className="text-2xl mb-1">{emoji}</p>
                <p className="font-black text-white text-sm leading-none">{stat}</p>
                <p className="text-gray-500 text-xs mt-1">{sub}</p>
              </div>
            ))}
          </div>

          {/* Waitlist progress */}
          <div className="mb-8">
            <WaitlistBar current={signupCount} />
          </div>

          {/* Single CTA */}
          <GlowCTA label="Get Early Access →" onClick={() => navigate('/signup')} large />

          {/* Secondary store link */}
          <div className="mt-4">
            <button
              onClick={() => navigate('/store')}
              className="text-gray-400 hover:text-white text-sm underline underline-offset-4 transition-colors"
            >
              Browse our products first →
            </button>
          </div>

          {/* Trust row */}
          <div className="flex justify-center gap-6 mt-6">
            {['No spam', 'No password', '30 seconds'].map((t) => (
              <span key={t} className="text-gray-600 text-xs flex items-center gap-1.5">
                <span className="text-green-500 font-black">✓</span> {t}
              </span>
            ))}
          </div>
        </div>

        {/* Scroll hint */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-bounce opacity-30">
          <span className="text-gray-400 text-xs uppercase tracking-widest">Scroll</span>
          <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </section>

      {/* ══════════════════════════════════════ HOW IT WORKS */}
      <section className="border-t border-white/5 px-6 py-24">
        <div className="max-w-3xl mx-auto">
          <p className="text-pink-500 text-xs font-bold uppercase tracking-[0.3em] text-center mb-3">Simple by design</p>
          <h2 className="text-4xl sm:text-5xl font-black uppercase tracking-tighter text-center mb-16 leading-tight">
            How It Works
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {HOW_STEPS.map(({ num, title, body }) => (
              <div
                key={num}
                className="group relative bg-white/3 border border-white/8 rounded-3xl p-8 hover:border-pink-500/30 hover:bg-white/5 transition-all duration-300"
              >
                <p className="text-5xl font-black text-white/8 group-hover:text-pink-500/20 transition-colors mb-5 leading-none">
                  {num}
                </p>
                <h3 className="font-black text-white text-base uppercase tracking-tight mb-3">{title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════ SOCIAL PROOF */}
      <section className="border-t border-white/5 px-6 py-20 text-center">
        <div className="max-w-lg mx-auto">
          <p className="text-gray-500 text-xs font-bold uppercase tracking-[0.3em] mb-10">
            Already validating demand in Dexter Park
          </p>

          {/* Animated counters */}
          <div className="grid grid-cols-3 gap-0 bg-white/3 border border-white/8 rounded-3xl overflow-hidden mb-8 mx-auto max-w-xs sm:max-w-sm">
            <div className="px-4 py-6 sm:px-8 sm:py-8 border-r border-white/8">
              <CounterStat target={signupCount} label="Residents"  color="text-white"    />
            </div>
            <div className="px-4 py-6 sm:px-8 sm:py-8 border-r border-white/8">
              <CounterStat target={1}   label="Building"   color="text-pink-400" />
            </div>
            <div className="px-4 py-6 sm:px-8 sm:py-8">
              <CounterStat target={0}   label="Markups"    color="text-purple-400" prefix="$" />
            </div>
          </div>

          {/* Progress bar */}
          <div className="mb-10">
            <WaitlistBar current={signupCount} />
          </div>

          <p className="text-gray-400 text-base leading-relaxed max-w-sm mx-auto">
            We're testing real demand before going live — your signup tells us you want this.
          </p>
        </div>
      </section>

      {/* ══════════════════════════════════════ FOOTER */}
      <footer className="border-t border-white/5 px-6 py-10">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-center gap-4">
          <img src="/logo.png" alt="Quickie" className="mix-blend-screen h-10 w-auto opacity-60" />
          <p className="text-gray-600 text-xs text-center">
            © {new Date().getFullYear()} Quickie · Boston, MA · Launching first at Dexter Park.
          </p>
        </div>
      </footer>

    </div>
  );
}

function CounterStat({ target, label, color, prefix = '' }) {
  const val = useCount(target, 1800);
  return (
    <div className="text-center">
      <p className={`text-3xl sm:text-5xl font-black leading-none tabular-nums ${color}`}>
        {prefix}{val}
      </p>
      <p className="text-gray-500 text-[10px] sm:text-xs mt-1.5 uppercase tracking-wider">{label}</p>
    </div>
  );
}
