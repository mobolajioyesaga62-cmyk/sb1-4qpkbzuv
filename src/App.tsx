import { useState } from 'react';
import { Header } from './components/Header';
import { ProductList } from './components/ProductList';
import { Cart } from './components/Cart';
import { Checkout } from './components/Checkout';
import { GlobalSourcing } from './components/GlobalSourcing';
import { Footer } from './components/Footer';
import { WhatsAppButton } from './components/WhatsAppButton';
import { CartProvider } from './contexts/CartContext';

type Page = 'home' | 'sourcing' | 'checkout';

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [isCartOpen, setIsCartOpen] = useState(false);

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return (
          <div className="container mx-auto px-4 py-8">
            <ProductList />
          </div>
        );
      case 'sourcing':
        return <GlobalSourcing />;
      case 'checkout':
        return <Checkout onBack={() => setCurrentPage('home')} />;
      default:
        return null;
    }
  };

  return (
    <CartProvider>
      <div className="min-h-screen bg-[#121212] flex flex-col">
        <Header
          onNavigate={(page) => setCurrentPage(page as Page)}
          onOpenCart={() => setIsCartOpen(true)}
          currentPage={currentPage}
        />

        <main className="flex-1">
          {renderPage()}
        </main>

        <Footer />

        <Cart
          isOpen={isCartOpen}
          onClose={() => setIsCartOpen(false)}
          onCheckout={() => setCurrentPage('checkout')}
        />

        <WhatsAppButton />
      </div>
    </CartProvider>
  );
}

export default App;
