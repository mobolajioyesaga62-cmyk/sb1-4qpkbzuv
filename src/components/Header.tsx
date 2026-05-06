import { ShoppingCart, Package } from 'lucide-react';
import { useCart } from '../contexts/CartContext';

interface HeaderProps {
  onNavigate: (page: string) => void;
  onOpenCart: () => void;
  currentPage: string;
}

export const Header = ({ onNavigate, onOpenCart, currentPage }: HeaderProps) => {
  const { getCartItemCount } = useCart();
  const itemCount = getCartItemCount();

  return (
    <header className="bg-[#121212] border-b border-gray-800 sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div
            className="flex items-center gap-3 cursor-pointer"
            onClick={() => onNavigate('home')}
          >
            <div className="bg-gradient-to-br from-[#D4AF37] to-orange-500 p-2 rounded-lg">
              <Package className="text-[#121212] w-6 h-6" />
            </div>
            <div>
              <h1 className="text-white font-bold text-xl">Importsale NG</h1>
              <p className="text-gray-400 text-xs">Premium Catering Equipment</p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-6">
            <button
              onClick={() => onNavigate('home')}
              className={`text-sm font-medium transition-colors ${
                currentPage === 'home'
                  ? 'text-[#D4AF37]'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Shop
            </button>
            <button
              onClick={() => onNavigate('sourcing')}
              className={`text-sm font-medium transition-colors ${
                currentPage === 'sourcing'
                  ? 'text-[#D4AF37]'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Global Sourcing
            </button>
          </nav>

          <button
            onClick={onOpenCart}
            className="relative bg-gradient-to-br from-[#D4AF37] to-orange-500 p-3 rounded-lg hover:shadow-lg hover:shadow-orange-500/20 transition-all"
          >
            <ShoppingCart className="w-5 h-5 text-[#121212]" />
            {itemCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs w-6 h-6 rounded-full flex items-center justify-center font-bold">
                {itemCount}
              </span>
            )}
          </button>
        </div>

        <nav className="md:hidden flex items-center gap-4 mt-4">
          <button
            onClick={() => onNavigate('home')}
            className={`flex-1 text-sm font-medium py-2 px-4 rounded-lg transition-colors ${
              currentPage === 'home'
                ? 'bg-[#D4AF37] text-[#121212]'
                : 'bg-gray-800 text-gray-400'
            }`}
          >
            Shop
          </button>
          <button
            onClick={() => onNavigate('sourcing')}
            className={`flex-1 text-sm font-medium py-2 px-4 rounded-lg transition-colors ${
              currentPage === 'sourcing'
                ? 'bg-[#D4AF37] text-[#121212]'
                : 'bg-gray-800 text-gray-400'
            }`}
          >
            Global Sourcing
          </button>
        </nav>
      </div>
    </header>
  );
};
