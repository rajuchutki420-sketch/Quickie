import { useState } from 'react';

export default function ProductCard({ product, qty, onAdd, onRemove }) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="rounded-3xl bg-white/5 border border-white/8 hover:border-pink-500/40 hover:bg-white/8 hover:-translate-y-1 transition-all duration-300 overflow-hidden group relative flex flex-col">

      {/* Product image */}
      <div className="relative h-44 overflow-hidden bg-white shrink-0">
        {product.image && !imgFailed ? (
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-contain p-3 group-hover:scale-105 transition-transform duration-500"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-pink-500/10 via-white/3 to-purple-500/10">
            <span className="text-6xl select-none">{product.emoji || '🛍️'}</span>
          </div>
        )}

        {/* Gradient overlay for readability */}
        <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-black/40 to-transparent pointer-events-none" />

        {/* Slide-up add button on hover */}
        {qty === 0 && (
          <button
            onClick={() => onAdd(product)}
            className="absolute bottom-0 left-0 right-0 bg-pink-500/90 backdrop-blur-sm text-white text-sm font-bold py-2.5 translate-y-full group-hover:translate-y-0 transition-transform duration-300"
          >
            Add to Cart
          </button>
        )}
      </div>

      {/* Info */}
      <div className="p-4 flex flex-col flex-1">
        <p className="text-pink-400/70 text-[10px] font-bold uppercase tracking-wider mb-0.5 truncate">
          {product.brand}
        </p>
        <p className="font-bold text-white text-sm leading-snug mb-1 line-clamp-2 flex-1">
          {product.name}
        </p>
        <p className="text-gray-600 text-xs mb-3">{product.unit}</p>

        <div className="flex items-center justify-between">
          <p className="text-pink-400 font-black text-base">${Number(product.price).toFixed(2)}</p>

          {qty > 0 ? (
            <div className="flex items-center gap-1 bg-white/10 rounded-xl px-1 py-0.5">
              <button
                onClick={() => onRemove(product.id)}
                className="w-7 h-7 flex items-center justify-center text-gray-400 hover:text-pink-400 font-bold text-xl leading-none transition-colors"
              >
                −
              </button>
              <span className="text-white font-black text-sm w-5 text-center">{qty}</span>
              <button
                onClick={() => onAdd(product)}
                className="w-7 h-7 flex items-center justify-center text-gray-400 hover:text-pink-400 font-bold text-xl leading-none transition-colors"
              >
                +
              </button>
            </div>
          ) : (
            <button
              onClick={() => onAdd(product)}
              className="w-8 h-8 bg-pink-500 hover:bg-pink-600 text-white rounded-full flex items-center justify-center text-xl font-bold transition active:scale-95 shadow-lg shadow-pink-500/30"
            >
              +
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
