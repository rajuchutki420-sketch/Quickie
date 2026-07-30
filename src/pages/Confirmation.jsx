import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import ProgressStepper from '../components/ProgressStepper';
import RewardCard from '../components/RewardCard';

const COLORS = ['#EC4899', '#9333EA', '#F59E0B', '#10B981', '#3B82F6', '#F97316', '#EF4444', '#8B5CF6'];

function Confetti() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setVisible(false), 5500);
    return () => clearTimeout(t);
  }, []);

  const pieces = useMemo(
    () =>
      Array.from({ length: 40 }, (_, i) => ({
        id: i,
        left:     Math.random() * 100,
        delay:    Math.random() * 3,
        duration: 3 + Math.random() * 2.5,
        color:    COLORS[i % COLORS.length],
        width:    6 + Math.floor(Math.random() * 8),
        aspect:   0.4 + Math.random() * 0.4,
        rotate:   Math.floor(Math.random() * 360),
      })),
    [],
  );

  if (!visible) return null;

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-50" aria-hidden>
      {pieces.map((p) => (
        <div
          key={p.id}
          className="absolute rounded-sm animate-confetti"
          style={{
            left:              `${p.left}%`,
            top:               '-12px',
            width:             `${p.width}px`,
            height:            `${Math.round(p.width * p.aspect)}px`,
            backgroundColor:   p.color,
            animationDelay:    `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            transform:         `rotate(${p.rotate}deg)`,
          }}
        />
      ))}
    </div>
  );
}

const NEXT_STEPS = [
  { icon: '📧',     title: "       We'll email you when we launch" },
  { icon: '🔗', title: 'No app download needed'},
  { icon: '⚡', title: 'Order in seconds',              },
];

export default function Confirmation() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-white text-gray-900 font-sans">
      <Confetti />
      <Navbar hideCta>
        <ProgressStepper current={4} />
      </Navbar>

      <div className="max-w-3xl mx-auto px-6 py-16 pb-24">

        {/* Celebrating mascot logo */}
        <div className="flex justify-center mb-6">
          <img
            src="/logo.png"
            alt="Quickie celebrating"
            className="relative h-24 w-auto animate-logo-celebrate drop-shadow-sm"
          />
        </div>

        {/* Success checkmark */}
        <div className="flex justify-center mb-4">
          <div className="relative">
            <div className="relative w-14 h-14 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center shadow-lg">
              <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>
            </div>
          </div>
        </div>

        {/* Launch points pill */}
        <div className="flex justify-center mb-6">
          <span className="inline-flex items-center gap-2 bg-pink-50 border border-pink-100 text-pink-600 text-xs font-bold px-4 py-2 rounded-full">
            🎁 50 launch points reserved
          </span>
        </div>

        {/* Headline */}
        <div className="text-center mb-12">
          <p className="text-pink-600 text-xs font-bold uppercase tracking-[0.2em] mb-3">You're in</p>
          <h1 className="text-5xl sm:text-6xl font-extrabold text-gray-900 tracking-tight leading-[1.05] mb-5">
            You're on<br />
            <span className="text-pink-600">the list.</span>
          </h1>
          <p className="text-gray-500 text-base leading-relaxed max-w-md mx-auto">
            50 bonus points are reserved for you. We'll email you the moment Quickie launches in your area.
          </p>
        </div>

        {/* Email notice */}
        <div className="flex items-center gap-3 bg-blue-50 border border-blue-200 rounded-2xl px-5 py-4 mb-8 max-w-md mx-auto">
          <span className="text-2xl shrink-0">📬</span>
          <p className="text-blue-700 text-sm leading-snug">
            <span className="font-bold">Check your inbox</span> for a confirmation from us.{' '}
            <span className="text-blue-600/70">If you don't see it, check your spam folder.</span>
          </p>
        </div>

        {/* Reward + next steps */}
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-4 mb-10">
          <div className="sm:col-span-2">
            <RewardCard />
          </div>

          <div className="sm:col-span-3 bg-white border border-gray-200 shadow-sm rounded-3xl p-6">
            <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mb-5">What happens next</p>
            <ul className="space-y-4">
              {NEXT_STEPS.map(({ icon, title, sub }) => (
                <li key={title} className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-gray-50 border border-gray-100 rounded-2xl flex items-center justify-center text-xl shrink-0">
                    {icon}
                  </div>
                  <div>
                    <p className="font-bold text-gray-900 text-sm">{title}</p>
                    <p className="text-gray-400 text-xs mt-0.5 leading-relaxed">{sub}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Referral */}
        <div className="bg-pink-50 border border-pink-100 rounded-3xl p-8 text-center mb-10">
          <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mb-3">Spread the word</p>
          <h2 className="text-2xl font-extrabold text-gray-900 leading-tight mb-3">
            Know someone nearby?<br />
            <span className="text-pink-600">Tell them about Quickie.</span>
          </h2>
          <p className="text-gray-500 text-sm leading-relaxed max-w-sm mx-auto">
            The more demand we see, the faster we launch.
          </p>
        </div>

        {/* Actions */}
        <div className="flex justify-center">
          <button
            onClick={() => navigate('/')}
            className="bg-pink-500 hover:bg-pink-600 text-white font-bold px-10 py-3.5 rounded-2xl text-sm transition active:scale-95 shadow-sm"
          >
            ← Back to Home
          </button>
        </div>
      </div>
    </div>
  );
}
