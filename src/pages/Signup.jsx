import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../components/Navbar';
import RewardCard from '../components/RewardCard';

const API   = import.meta.env.VITE_API_URL || '';
const BOOST = 3;

function WavingLogo() {
  const [waving, setWaving] = useState(false);

  const handleHover = () => {
    if (waving) return;
    setWaving(false);
    requestAnimationFrame(() => requestAnimationFrame(() => setWaving(true)));
  };

  const handleAnimEnd = () => setWaving(false);

  return (
    <button
      type="button"
      aria-label="Wave at the Quickie mascot"
      className="relative block cursor-pointer bg-transparent border-0 p-0"
      onMouseEnter={handleHover}
      onClick={handleHover}
    >
      {/* Ambient glow */}
      <span className="absolute inset-0 bg-pink-500/20 rounded-full blur-3xl scale-[2] pointer-events-none" />
      {/* Burst ring on wave */}
      {waving && (
        <span className="absolute inset-0 rounded-full bg-pink-500/25 animate-glow-ring pointer-events-none" />
      )}

      <img
        src="/logo.png"
        alt="Quickie mascot"
        className={`relative mix-blend-screen h-44 w-auto transition-none ${
          waving ? 'animate-logo-wave' : 'animate-logo-float'
        }`}
        onAnimationEnd={handleAnimEnd}
      />

    </button>
  );
}

const BENEFITS = [
  { icon: '🎁', title: '50 bonus points',  sub: 'Redeemable on your first order'  },
  { icon: '⚡', title: 'Under 10 minutes', sub: 'From store shelf to your door'    },
  { icon: '💰', title: 'Zero markups',     sub: 'Store prices + flat $2 delivery'  },
];

export default function Signup() {
  const [name, setName]             = useState('');
  const [email, setEmail]           = useState('');
  const [loading, setLoading]       = useState(false);
  const [loadingMsg, setLoadingMsg] = useState('Saving…');
  const [error, setError]           = useState('');
  const [residentCount, setResidentCount] = useState(BOOST);
  const navigate                    = useNavigate();

  useEffect(() => {
    axios.get(`${API}/api/emails/count`)
      .then((res) => setResidentCount((res.data.count || 0) + BOOST))
      .catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    setLoadingMsg('Saving…');
    try {
      await axios.post(`${API}/api/emails`, { name: name.trim(), email });
      setLoadingMsg("You're in!");
      localStorage.setItem('quickie_email', email);
      localStorage.setItem('quickie_name', name.trim());
      navigate('/demo');
    } catch (err) {
      if (err.response?.status === 409) {
        localStorage.setItem('quickie_email', email);
        localStorage.setItem('quickie_name', name.trim());
        navigate('/demo');
      } else if (err.response?.status === 422) {
        setError("That email doesn't look real. Please use an address you actually check.");
      } else {
        setError(err.response?.data?.error || 'Something went wrong. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0B1020] text-white font-sans">
      <Navbar hideCta />

      {/* Background glows */}
      <div className="fixed top-0 right-0 w-[500px] h-[500px] bg-pink-600/8 rounded-full blur-[120px] pointer-events-none -translate-y-1/4 translate-x-1/4" />
      <div className="fixed bottom-0 left-0 w-[400px] h-[400px] bg-purple-700/8 rounded-full blur-[100px] pointer-events-none" />

      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-10 sm:py-16 relative z-10">
        <div className="max-w-5xl w-full grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center">

          {/* ── Left: info — shows BELOW form on mobile ── */}
          <div className="order-2 md:order-1">
            <WavingLogo />
            <p className="text-pink-400 text-xs font-bold uppercase tracking-[0.3em] mt-6 mb-4">You're early</p>
            <h1 className="text-4xl sm:text-5xl font-black text-white uppercase tracking-tighter leading-[0.88] mb-7">
              Get first{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-purple-400">
                access.
              </span>
            </h1>

            <div className="space-y-3 mb-7">
              {BENEFITS.map(({ icon, title, sub }) => (
                <div key={title} className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-pink-500/10 border border-pink-500/20 flex items-center justify-center text-2xl shrink-0">
                    {icon}
                  </div>
                  <div>
                    <p className="font-black text-white text-sm">{title}</p>
                    <p className="text-gray-400 text-xs mt-0.5">{sub}</p>
                  </div>
                </div>
              ))}
            </div>

            <RewardCard />
          </div>

          {/* ── Right: form — shows FIRST on mobile ── */}
          <div className="order-1 md:order-2 bg-white/5 border border-white/10 rounded-3xl p-6 sm:p-10 backdrop-blur-sm">
            <h2 className="text-2xl font-black text-white tracking-tight mb-7">Reserve Your Spot</h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="name" className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1.5">
                  Full Name
                </label>
                <input
                  id="name"
                  type="text"
                  required
                  autoFocus
                  placeholder="Jane Smith"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-white/5 border-2 border-white/10 focus:border-pink-500 focus:ring-4 focus:ring-pink-500/10 outline-none rounded-2xl px-4 py-3.5 text-white placeholder-gray-600 text-sm transition-all"
                />
              </div>
              <div>
                <label htmlFor="email" className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1.5">
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white/5 border-2 border-white/10 focus:border-pink-500 focus:ring-4 focus:ring-pink-500/10 outline-none rounded-2xl px-4 py-3.5 text-white placeholder-gray-600 text-sm transition-all"
                />
              </div>

              {error && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-2xl px-4 py-3">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-pink-500 hover:bg-pink-600 disabled:opacity-60 text-white font-black text-base py-3.5 rounded-2xl transition active:scale-95 shadow-lg shadow-pink-500/20 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                    </svg>
                    {loadingMsg}
                  </>
                ) : 'Get My Spot →'}
              </button>

            </form>

            <div className="mt-6 pt-5 border-t border-white/8 space-y-3">
              <p className="text-gray-500 text-sm text-center">👥 {residentCount} residents already joined</p>
              <div className="flex justify-center gap-5">
                {['No password', 'No spam', '30 seconds'].map((t) => (
                  <div key={t} className="flex items-center gap-1 text-gray-500 text-xs">
                    <span className="text-green-500 font-bold">✓</span> {t}
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
