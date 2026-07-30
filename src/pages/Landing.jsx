import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Reveal from '../components/Reveal';

const API = import.meta.env.VITE_API_URL || '';
const BOOST = 3;

/* ── data ─────────────────────────────────────────────────── */

const FLOAT_CARDS = [
  { emoji: '💰', stat: '$2 flat',      sub: 'Delivery fee',     },
  { emoji: '📍', stat: 'Hyperlocal',   sub: 'Your area first',  },
  { emoji: '🎁', stat: '50 pts',       sub: 'Launch bonus',     },
];

const HOW_STEPS = [
  { num: '01', title: 'Join the Waitlist',        body: "Sign up with your email. We'll verify your area before launch."    },
  { num: '02', title: 'Shop Everyday Essentials', body: 'Browse a curated selection of groceries priced exactly as in-store.'  },
  { num: '03', title: 'Get Delivery in Minutes',  body: 'A local runner picks and delivers your order in under 10 minutes.'     },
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
      className={`bg-pink-500 hover:bg-pink-600 text-white font-bold rounded-2xl transition active:scale-95 shadow-sm hover:shadow-md ${
        large ? 'px-12 py-5 text-lg' : 'px-10 py-4 text-base'
      }`}
    >
      {label}
    </button>
  );
}

function WaitlistBar({ current = 0, goal = 350 }) {
  const animated = useCount(current, 1800);
  const pct = Math.round((animated / goal) * 100);
  return (
    <div className="w-full max-w-xs mx-auto">
      <div className="flex justify-between text-xs font-bold mb-2.5">
        <span className="text-gray-600">
          🏘️ <span className="tabular-nums">{animated}</span> signed up
        </span>
        <span className="text-gray-400">Goal: {goal}</span>
      </div>
      <div className="bg-gray-100 rounded-full h-2.5 overflow-hidden">
        <div
          className="shimmer-bar h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="text-gray-400 text-[11px] mt-2 text-center tracking-wide">
        Launching at {goal} signups · <span className="text-pink-600 font-bold">{goal - animated} spots left</span>
      </p>
    </div>
  );
}

function LogoHero() {
  return (
    <div className="flex flex-col items-center gap-3 mb-8">
      <img
        src="/logo-icon.png"
        alt=""
        className="h-20 w-auto animate-logo-float drop-shadow-sm"
      />
      <span className="font-extrabold text-gray-900 text-2xl tracking-tight">Quickie</span>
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
    <div className="bg-white text-gray-900 font-sans overflow-x-hidden">

      {/* ══════════════════════════════════════ HERO */}
      <section className="flex flex-col items-center justify-center relative overflow-hidden px-6 pt-20 pb-24 text-center">

        {/* Soft background tint */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[500px] bg-pink-50 rounded-full blur-[100px] pointer-events-none" />

        <div className="relative z-10 max-w-2xl mx-auto">
          <LogoHero />

          {/* Beta badge */}
          <span className="inline-flex items-center gap-2 bg-pink-50 border border-pink-100 text-pink-600 text-xs font-bold px-4 py-2 rounded-full mb-8 tracking-wide">
            🔒 Invite-only beta · Boston
          </span>

          {/* Headline */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-[1.05] mb-6 text-gray-900">
            Groceries delivered<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-purple-500">
              before you find
            </span><br />
            your keys.
          </h1>

          {/* Subheadline */}
          <p className="text-gray-500 text-lg leading-relaxed max-w-md mx-auto mb-4">
            Store pricing. No hidden markups.<br />
            Delivered in minutes by your local network.
          </p>

          {/* Stat cards */}
          <div className="grid grid-cols-3 gap-2 sm:gap-3 max-w-sm mx-auto my-8 sm:my-10">
            {FLOAT_CARDS.map(({ emoji, stat, sub }) => (
              <div
                key={stat}
                className="bg-white border border-gray-200 shadow-sm rounded-2xl px-4 py-4 text-center"
              >
                <p className="text-2xl mb-1">{emoji}</p>
                <p className="font-bold text-gray-900 text-sm leading-none">{stat}</p>
                <p className="text-gray-400 text-xs mt-1">{sub}</p>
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
              className="text-gray-500 hover:text-gray-900 text-sm underline underline-offset-4 transition-colors"
            >
              Browse our products first →
            </button>
          </div>

          {/* Trust row */}
          <div className="flex justify-center gap-6 mt-6">
            {['No spam', 'No password', '30 seconds'].map((t) => (
              <span key={t} className="text-gray-400 text-xs flex items-center gap-1.5">
                <span className="text-green-600 font-bold">✓</span> {t}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════ HOW IT WORKS */}
      <section className="border-t border-gray-100 px-6 py-24">
        <div className="max-w-3xl mx-auto">
          <Reveal>
            <p className="text-pink-600 text-xs font-bold uppercase tracking-[0.2em] text-center mb-3">Simple by design</p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-center mb-16 leading-tight text-gray-900">
              How It Works
            </h2>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {HOW_STEPS.map(({ num, title, body }, i) => (
              <Reveal key={num} delay={i * 100}>
                <div className="group relative bg-white border border-gray-200 rounded-3xl p-8 hover:border-pink-200 hover:shadow-md transition-all duration-300 h-full">
                  <p className="text-5xl font-extrabold text-gray-100 group-hover:text-pink-100 transition-colors mb-5 leading-none">
                    {num}
                  </p>
                  <h3 className="font-bold text-gray-900 text-base mb-3">{title}</h3>
                  <p className="text-gray-500 text-sm leading-relaxed">{body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════ SOCIAL PROOF */}
      <section className="border-t border-gray-100 px-6 py-20 text-center bg-gray-50">
        <div className="max-w-lg mx-auto">
          <Reveal>
            <p className="text-gray-400 text-xs font-bold uppercase tracking-[0.2em] mb-10">
              Already validating demand near you
            </p>

            {/* Animated counters */}
            <div className="grid grid-cols-3 gap-0 bg-white border border-gray-200 shadow-sm rounded-3xl overflow-hidden mb-8 mx-auto max-w-xs sm:max-w-sm">
              <div className="px-4 py-6 sm:px-8 sm:py-8 border-r border-gray-100">
                <CounterStat target={signupCount} label="Signups"  color="text-gray-900"    />
              </div>
              <div className="px-4 py-6 sm:px-8 sm:py-8 border-r border-gray-100">
                <CounterStat target={1}   label="Area"   color="text-pink-600" />
              </div>
              <div className="px-4 py-6 sm:px-8 sm:py-8">
                <CounterStat target={0}   label="Markups"    color="text-purple-600" prefix="$" />
              </div>
            </div>

            {/* Progress bar */}
            <div className="mb-10">
              <WaitlistBar current={signupCount} />
            </div>

            <p className="text-gray-500 text-base leading-relaxed max-w-sm mx-auto">
              We're testing real demand before going live — your signup tells us you want this.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ══════════════════════════════════════ FOOTER */}
      <footer className="border-t border-gray-100 px-6 py-10">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-center gap-4">
          <p className="text-gray-400 text-xs text-center">
            © {new Date().getFullYear()} Quickie · Boston, MA.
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
      <p className={`text-3xl sm:text-5xl font-extrabold leading-none tabular-nums ${color}`}>
        {prefix}{val}
      </p>
      <p className="text-gray-400 text-[10px] sm:text-xs mt-1.5 uppercase tracking-wider">{label}</p>
    </div>
  );
}
