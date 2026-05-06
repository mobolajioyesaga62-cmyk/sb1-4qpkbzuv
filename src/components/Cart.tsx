import { X, Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { formatCurrency } from '../lib/utils';

interface CartProps {
  isOpen: boolean;
  onClose: () => void;
  onCheckout: () => void;
}

export const Cart = ({ isOpen, onClose, onCheckout }: CartProps) => {
  const { cart, updateQuantity, removeFromCart, getCartTotal } = useCart();

  if (!isOpen) return null;

  const handleCheckout = () => {
    onClose();
    onCheckout();
  };

  return (
    <>
      <div
        className="fixed inset-0 bg-black/50 z-40"
        onClick={onClose}
      />

      <div className="fixed right-0 top-0 h-full w-full md:w-[400px] bg-[#1a1a1a] z-50 shadow-2xl flex flex-col">
        <div className="flex items-center justify-between p-4 border-b border-gray-800">
          <h2 className="text-white font-bold text-xl flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#D4AF37]" />
            Your Cart
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {cart.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <ShoppingBag className="w-16 h-16 text-gray-700 mb-4" />
            <h3 className="text-white font-semibold text-lg mb-2">Your cart is empty</h3>
            <p className="text-gray-400 mb-6">Add some premium equipment to get started</p>
            <button
              onClick={onClose}
              className="bg-gradient-to-r from-[#D4AF37] to-orange-500 text-[#121212] font-semibold py-2 px-6 rounded-lg hover:shadow-lg transition-all"
            >
              Continue Shopping
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {cart.map((item) => (
                <div
                  key={item.product.id}
                  className="bg-gray-900 rounded-lg p-4 border border-gray-800"
                >
                  <div className="flex gap-4">
                    {item.product.image_url ? (
                      <img
                        src={item.product.image_url}
                        alt={item.product.name}
                        className="w-20 h-20 object-cover rounded-lg bg-gray-800"
                      />
                    ) : (
                      <div className="w-20 h-20 bg-gray-800 rounded-lg" />
                    )}

                    <div className="flex-1 min-w-0">
                      <h4 className="text-white font-semibold text-sm mb-1 line-clamp-2">
                        {item.product.name}
                      </h4>
                      <p className="text-[#D4AF37] font-bold">
                        {formatCurrency(item.product.price)}
                      </p>

                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center gap-2 bg-gray-800 rounded-lg p-1">
                          <button
                            onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                            className="text-gray-400 hover:text-white p-1 transition-colors"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="text-white font-semibold px-3">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                            disabled={item.quantity >= item.product.stock_count}
                            className="text-gray-400 hover:text-white p-1 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>

                        <button
                          onClick={() => removeFromCart(item.product.id)}
                          className="text-red-500 hover:text-red-400 p-1 transition-colors"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-gray-800 p-4 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-400 font-medium">Subtotal</span>
                <span className="text-white font-bold text-xl">
                  {formatCurrency(getCartTotal())}
                </span>
              </div>

              <p className="text-gray-400 text-xs text-center">
                Shipping fee will be calculated at checkout
              </p>

              <button
                onClick={handleCheckout}
                className="w-full bg-gradient-to-r from-[#D4AF37] to-orange-500 text-[#121212] font-bold py-4 rounded-lg hover:shadow-lg hover:shadow-orange-500/30 transition-all"
              >
                Proceed to Checkout
              </button>
            </div>
          </>
        )}
      </div>
    </>
  );
};
