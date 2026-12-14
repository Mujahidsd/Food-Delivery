import { useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Navbar } from './components/Navbar';
import { CartSidebar } from './components/CartSidebar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { RestaurantListPage } from './pages/RestaurantListPage';
import { RestaurantDetailPage } from './pages/RestaurantDetailPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrdersPage } from './pages/OrdersPage';
import { OrderDetailPage } from './pages/OrderDetailPage';
import { TrackingPage } from './pages/TrackingPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { useCartStore, useUserStore } from './store';
import { api } from './services/api';
import toast from 'react-hot-toast';

function PageTransition({ children }) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={window.location.pathname}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

function App() {
  const { isCartOpen, closeCart } = useCartStore();
  const setCart = useCartStore((state) => state.setCart);
  const setCartLoading = useCartStore((state) => state.setCartLoading);
  const userId = useUserStore((state) => state.userId);

  useEffect(() => {
    let active = true;
    api.setUserId(userId);
    setCartLoading(true);

    const syncCart = async () => {
      const cart = await api.getCart();
      const restaurant = cart?.restaurantId
        ? await api.getRestaurant(cart.restaurantId)
        : null;
      if (active) setCart(cart, restaurant);
    };

    syncCart().catch((error) => {
      if (active) {
        setCartLoading(false);
        toast.error(`Could not sync your cart: ${error.message}`);
      }
    });

    return () => { active = false; };
  }, [setCart, setCartLoading, userId]);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />
      <main className="flex-1">
        <PageTransition>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/restaurants" element={<RestaurantListPage />} />
            <Route path="/restaurants/:id" element={<RestaurantDetailPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/orders" element={<OrdersPage />} />
            <Route path="/orders/:id" element={<OrderDetailPage />} />
            <Route path="/tracking/:orderNumber" element={<TrackingPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </PageTransition>
      </main>
      <Footer />
      <CartSidebar isOpen={isCartOpen} onClose={closeCart} />
    </div>
  );
}

export default App;