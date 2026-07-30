import { useState } from 'react';

export default function ProductCard({ product, qty, onAdd, onRemove }) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="rounded-2xl bg-white border border-gray-200 hover:border-gray-300 hover:shadow-md transition-all duration-300 overflow-hidden group relative flex flex-col">

      {/* Product image */}
      <div className="relative h-44 overflow-hidden bg-gray-50 shrink-0">
        {product.image && !imgFailed ? (
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-contain p-3 group-hover:scale-105 transition-transform duration-500"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-pink-50 to-purple-50">
            <span className="text-6xl select-none">{product.emoji || '🛍️'}</span>
          </div>
        )}

        {/* Slide-up add button on hover */}
        {qty === 0 && (
          <button
            onClick={() => onAdd(product)}
            className="absolute bottom-0 left-0 right-0 bg-pink-500/95 backdrop-blur-sm text-white text-sm font-bold py-2.5 translate-y-full group-hover:translate-y-0 transition-transform duration-300"
          >
            Add to Cart
          </button>
        )}
      </div>

      {/* Info */}
      <div className="p-4 flex flex-col flex-1">
        <p className="text-pink-500/80 text-[10px] font-bold uppercase tracking-wider mb-0.5 truncate">
          {product.brand}
        </p>
        <p className="font-semibold text-gray-900 text-sm leading-snug mb-1 line-clamp-2 flex-1">
          {product.name}
        </p>
        <p className="text-gray-400 text-xs mb-3">{product.unit}</p>

        <div className="flex items-center justify-between">
          <p className="text-gray-900 font-bold text-base">${Number(product.price).toFixed(2)}</p>

          {qty > 0 ? (
            <div className="flex items-center gap-1 bg-gray-100 rounded-xl px-1 py-0.5">
              <button
                onClick={() => onRemove(product.id)}
                className="w-7 h-7 flex items-center justify-center text-gray-500 hover:text-pink-600 font-bold text-xl leading-none transition-colors"
              >
                −
              </button>
              <span className="text-gray-900 font-bold text-sm w-5 text-center">{qty}</span>
              <button
                onClick={() => onAdd(product)}
                className="w-7 h-7 flex items-center justify-center text-gray-500 hover:text-pink-600 font-bold text-xl leading-none transition-colors"
              >
                +
              </button>
            </div>
          ) : (
            <button
              onClick={() => onAdd(product)}
              className="w-8 h-8 bg-pink-500 hover:bg-pink-600 text-white rounded-full flex items-center justify-center text-xl font-bold transition active:scale-95 shadow-sm"
            >
              +
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
