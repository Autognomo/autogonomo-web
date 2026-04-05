import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext';
import { CartProvider } from './CartContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { Home } from './Home';
import { Catalog } from './components/Catalog';
import { Recados } from './components/Recados';
import { AdminPanel } from './components/AdminPanel';
import { Cart } from './components/Cart';
import { AboutUs } from './pages/AboutUs';
import { Services } from './pages/Services';
import { Legal } from './pages/Legal';
import { Register } from './pages/Register';
import { Login } from './pages/Login';
import { Profile } from './pages/Profile';
import { ResetPassword } from './pages/ResetPassword'; // <--- Nueva página de recuperación
import { ShoppingCart, ArrowUp, Loader2, RefreshCw } from 'lucide-react';
import { useCart } from './CartContext';
import { motion, AnimatePresence } from 'framer-motion';

import { ScrollToTop } from './components/ScrollToTop';
import { PopupManager } from './components/PopupManager';

// --- 1. COMPONENTE PROTECTOR DE RUTA ADMIN (OPTIMIZADO) ---
const AdminRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAdmin, loading, user } = useAuth();

  // Si termina de cargar y no hay ni siquiera un usuario logueado
  if (!loading && !user) {
    return <Navigate to="/login" replace />;
  }

  // Pantalla de verificación con opción de reintento manual
  if (loading) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-slate-50 p-6 text-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          className="text-emerald-600 mb-4"
        >
          <Loader2 size={48} />
        </motion.div>
        <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-2">
          Verificando credenciales
        </h2>
        <p className="text-xs text-slate-400 max-w-[250px] leading-relaxed">
          Estamos confirmando tu nivel de acceso con la base de datos...
        </p>
        
        <button 
          onClick={() => window.location.reload()}
          className="mt-8 flex items-center gap-2 text-[10px] font-bold text-emerald-600 hover:text-slate-900 transition-colors uppercase tracking-tighter"
        >
          <RefreshCw size={12} />
          ¿Tarda demasiado? Reintentar
        </button>
      </div>
    );
  }

  // Si ya cargó y no es Admin, lo mandamos al Home
  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

// --- COMPONENTES AUXILIARES DE UI ---
const ScrollToTopButton = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const toggleVisibility = () => {
      if (window.pageYOffset > 300) setIsVisible(true);
      else setIsVisible(false);
    };
    window.addEventListener('scroll', toggleVisibility);
    return () => window.removeEventListener('scroll', toggleVisibility);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.button
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0 }}
          onClick={scrollToTop}
          className="fixed bottom-28 right-8 z-50 w-12 h-12 bg-white text-blue-600 rounded-xl shadow-xl flex items-center justify-center hover:bg-blue-600 hover:text-white transition-all border border-slate-100"
        >
          <ArrowUp size={24} />
        </motion.button>
      )}
    </AnimatePresence>
  );
};

const CartButton = ({ onClick }: { onClick: () => void }) => {
  const { itemCount } = useCart();
  return (
    <motion.button
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      onClick={onClick}
      className="fixed bottom-8 right-8 z-50 w-16 h-16 bg-emerald-500 text-white rounded-2xl shadow-2xl shadow-emerald-500/20 flex items-center justify-center group"
    >
      <ShoppingCart size={28} />
      <AnimatePresence>
        {itemCount > 0 && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            className="absolute -top-2 -right-2 w-7 h-7 bg-slate-900 text-white text-[10px] font-black rounded-full flex items-center justify-center border-2 border-white"
          >
            {itemCount}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
};

// --- CONTENIDO PRINCIPAL ---
function AppContent() {
  const [isCartOpen, setIsCartOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col font-sans text-slate-900 bg-white">
      <ScrollToTop />
      <PopupManager />
      <Navbar />
      
      <main className="flex-1">
        <Routes>
          {/* Rutas Públicas */}
          <Route path="/" element={<Home />} />
          <Route path="/catalogo" element={<Catalog />} />
          <Route path="/recados" element={<Recados />} />
          <Route path="/sobre-nosotros" element={<AboutUs />} />
          <Route path="/servicios" element={<Services />} />
          <Route path="/legal" element={<Legal />} />
          
          {/* Autenticación */}
          <Route path="/registro" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/perfil" element={<Profile />} />
          
          {/* Ruta Protegida Admin */}
          <Route 
            path="/admin/*" 
            element={
              <AdminRoute>
                <AdminPanel />
              </AdminRoute>
            } 
          />

          {/* 404 - Redirección al Home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <Footer />

      {/* Flotantes */}
      <CartButton onClick={() => setIsCartOpen(true)} />
      <Cart isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
      <ScrollToTopButton />
    </div>
  );
}

// --- ROOT APP ---
export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <AppContent />
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}