import { useNavigate } from 'react-router-dom';

const STEPS = [
  { num: 1, label: 'Cart',         path: '/cart'     },
  { num: 2, label: 'Checkout',     path: '/checkout' },
  { num: 3, label: 'Confirmation', path: null         },
];

export default function ProgressStepper({ current }) {
  const navigate = useNavigate();
  return (
    <div className="flex items-center">
      {STEPS.map((step, i) => {
        const done   = step.num < current;
        const active = step.num === current;
        return (
          <div key={step.num} className="flex items-center">
            {i > 0 && (
              <div className={`w-10 sm:w-16 h-px mx-2 transition-colors ${done ? 'bg-pink-500' : 'bg-gray-200'}`} />
            )}
            <button
              onClick={() => done && step.path && navigate(step.path)}
              disabled={!done}
              className="flex items-center gap-2"
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-black border-2 transition-all ${
                done   ? 'bg-pink-500 border-pink-500 text-white' :
                active ? 'border-pink-500 text-pink-600 bg-transparent' :
                         'border-gray-200 text-gray-400 bg-transparent'
              }`}>
                {done ? (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                ) : step.num}
              </div>
              <span className={`text-sm font-semibold hidden sm:block transition-colors ${
                active ? 'text-pink-600' : done ? 'text-gray-500' : 'text-gray-400'
              }`}>
                {step.label}
              </span>
            </button>
          </div>
        );
      })}
    </div>
  );
}
