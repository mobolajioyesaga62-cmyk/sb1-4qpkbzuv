import { ShoppingCart, AlertCircle } from 'lucide-react';
import { Product } from '../lib/supabase';
import { formatCurrency } from '../lib/utils';
import { useCart } from '../contexts/CartContext';
import { useState } from 'react';

interface ProductCardProps {
  product: Product;
}

export const ProductCard = ({ product }: ProductCardProps) => {
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);

  const isOutOfStock = product.stock_count === 0;
  const isLowStock = product.stock_count > 0 && product.stock_count <= 5;

  const handleAddToCart = () => {
    if (isOutOfStock) return;

    setIsAdding(true);
    addToCart(product, quantity);

    setTimeout(() => {
      setIsAdding(false);
      setQuantity(1);
    }, 500);
  };

  return (
    <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl overflow-hidden border border-gray-700 hover:border-[#D4AF37] transition-all hover:shadow-lg hover:shadow-[#D4AF37]/10">
      <div className="relative aspect-square bg-gray-800">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <AlertCircle className="w-12 h-12 text-gray-600" />
          </div>
        )}

        {isOutOfStock && (
          <div className="absolute inset-0 bg-black/80 flex items-center justify-center">
            <span className="bg-red-500 text-white px-6 py-2 rounded-full font-bold text-lg">
              SOLD OUT
            </span>
          </div>
        )}

        {isLowStock && !isOutOfStock && (
          <div className="absolute top-3 right-3 bg-orange-500 text-white px-3 py-1 rounded-full text-xs font-bold">
            Only {product.stock_count} left!
          </div>
        )}
      </div>

      <div className="p-4">
        <h3 className="text-white font-semibold text-lg mb-2 line-clamp-2">
          {product.name}
        </h3>

        {product.description && (
          <p className="text-gray-400 text-sm mb-3 line-clamp-2">
            {product.description}
          </p>
        )}

        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="text-[#D4AF37] font-bold text-2xl">
              {formatCurrency(product.price)}
            </div>
            <div className="text-gray-500 text-xs">
              {isOutOfStock ? 'Out of stock' : `${product.stock_count} in stock`}
            </div>
          </div>
        </div>

        {!isOutOfStock && (
          <div className="flex gap-2">
            <select
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              className="bg-gray-800 text-white border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#D4AF37]"
            >
              {Array.from({ length: Math.min(10, product.stock_count) }, (_, i) => i + 1).map(
                (num) => (
                  <option key={num} value={num}>
                    {num}
                  </option>
                )
              )}
            </select>

            <button
              onClick={handleAddToCart}
              disabled={isAdding}
              className="flex-1 bg-gradient-to-r from-[#D4AF37] to-orange-500 text-[#121212] font-semibold py-2 px-4 rounded-lg hover:shadow-lg hover:shadow-orange-500/30 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <ShoppingCart className="w-4 h-4" />
              {isAdding ? 'Added!' : 'Add to Cart'}
            </button>
          </div>
        )}

        {isOutOfStock && (
          <button
            disabled
            className="w-full bg-gray-700 text-gray-500 font-semibold py-2 px-4 rounded-lg cursor-not-allowed"
          >
            Out of Stock
          </button>
        )}
      </div>
    </div>
  );
};
