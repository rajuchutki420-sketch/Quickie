import { useNavigate } from 'react-router-dom';

export default function EmptyState({
  icon = '🛒',
  title = 'Nothing here yet',
  description,
  actionPath,
  actionLabel = 'Browse Store →',
}) {
  const navigate = useNavigate();
  return (
    <div className="rounded-3xl bg-gray-50 border border-gray-200 flex flex-col items-center justify-center py-24 px-8 text-center">
      <div className="text-6xl mb-5 select-none">{icon}</div>
      <h3 className="font-bold text-gray-900 text-xl mb-2">{title}</h3>
      {description && (
        <p className="text-gray-500 text-sm mb-8 max-w-xs leading-relaxed">{description}</p>
      )}
      {actionPath && (
        <button
          onClick={() => navigate(actionPath)}
          className="bg-pink-500 hover:bg-pink-600 text-white font-black px-8 py-3 rounded-2xl text-sm transition active:scale-95"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
