import React, { useState, useEffect } from 'react';
import { 
  ShoppingBasket, 
  User as UserIcon, 
  Menu, 
  X, 
  LogOut, 
  LayoutDashboard, 
  Truck,
  Database,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { supabase } from '../lib/supabase';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

// ─────────────────────────────────────────────
//  CONFIGURACIÓN DEL SITIO — edita aquí
// ─────────────────────────────────────────────
const SITE_CONFIG = {
  name: 'AutoGnomo',
  nameSuffix: '.es',
  logoSrc: '/logo.png',       // Logo en /public/logo.png
  faviconSrc: '/favicon.png', // Favicon en /public/favicon.png
  logoAlt: 'AutoGnomo logo',
};
// ─────────────────────────────────────────────

export const Navbar = () => {
  const { user, profile, isStaff } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [dbStatus, setDbStatus] = useState<'checking' | 'online' | 'offline'>('checking');
  const [logoError, setLogoError] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  // 1. Efecto scroll
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // 2. Verificación conexión Supabase
  useEffect(() => {
    const checkConnection = async () => {
      try {
        const { error } = await supabase.auth.getSession();
        if (error) throw error;
        setDbStatus('online');
      } catch (err) {
        console.error('Error de comunicación con Supabase:', err);
        setDbStatus('offline');
      }
    };
    checkConnection();
  }, []);

  // 3. Login
  const handleLogin = () => {
    setIsOpen(false);
    navigate('/login');
  };

  // 4. Logout
  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      localStorage.clear();
      sessionStorage.clear();
      window.location.href = '/';
    } catch (error) {
      console.error('Error al salir:', error);
    }
  };

  const navLinks = [
    { name: 'Catálogo', path: '/catalogo', icon: ShoppingBasket },
    { name: 'Recados', path: '/recados', icon: Truck },
    ...(isStaff ? [{ name: 'Admin', path: '/admin', icon: LayoutDashboard }] : [])
  ];

  const showLogoImage = SITE_CONFIG.logoSrc && !logoError;

  return (
    <nav className={cn(
      'fixed top-0 left-0 right-0 z-50 transition-all duration-300 px-4 py-3',
      scrolled ? 'bg-white/90 backdrop-blur-md shadow-md' : 'bg-transparent'
    )}>
      <div className="max-w-7xl mx-auto flex items-center justify-between">

        {/* ── Logo ── */}
        <Link to="/" className="flex items-center gap-2 group">
         <div className="relative flex items-center justify-center transition-transform group-hover:scale-105">
    {!logoError ? (<img
        src={SITE_CONFIG.logoSrc}
        alt={SITE_CONFIG.logoAlt}
        /* Hemos quitado w-12 h-12 y puesto un ancho mayor forzado */
        className="w-20 h-auto min-w-[80px] object-contain" 
        onError={() => setLogoError(true)}
      />
    ) : (
      <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center text-white shadow-lg">
        <ShoppingBasket size={24} />
      </div>
    )}
  </div>
        <span className="text-2xl font-black tracking-tighter flex items-center">
    <span style={{ color: '#1a568d' }}>Auto</span>
    <span style={{ color: '#3b7a30' }}>Gnomo</span>
    <span style={{ color: '#f48120' }}>.es</span>
  </span>
</Link>

        {/* ── Desktop Nav Links ── */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={cn(
                'text-sm font-bold transition-colors hover:text-emerald-500 flex items-center gap-2',
                location.pathname === link.path ? 'text-emerald-500' : 'text-slate-600'
              )}
            >
              <link.icon size={18} />
              {link.name}
            </Link>
          ))}
        </div>

        {/* ── Acciones derecha ── */}
        <div className="flex items-center gap-4">

          {/* Indicador DB */}
          <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 bg-slate-100/50 rounded-full border border-slate-200/50">
            {dbStatus === 'online' ? (
              <CheckCircle size={14} className="text-emerald-500" />
            ) : dbStatus === 'offline' ? (
              <XCircle size={14} className="text-red-500" />
            ) : (
              <Database size={14} className="text-slate-400 animate-pulse" />
            )}
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-tighter">
              {dbStatus === 'online' ? 'Conectado' : dbStatus === 'offline' ? 'Error DB' : 'Verificando'}
            </span>
          </div>

          {user ? (
            <div className="flex items-center gap-3">
              <Link
                to="/perfil"
                className="hidden sm:flex items-center gap-2 text-sm font-bold text-slate-700 hover:text-emerald-500 bg-white/50 p-1 pr-3 rounded-full border border-slate-100"
              >
                <div className="w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500">
                  <UserIcon size={16} />
                </div>
                <span className="max-w-[100px] truncate">{profile?.name || 'Mi Perfil'}</span>
              </Link>
              <button
                onClick={handleLogout}
                className="p-2 text-slate-400 hover:text-red-600 transition-colors bg-white/50 rounded-full border border-slate-100"
                title="Cerrar sesión"
              >
                <LogOut size={20} />
              </button>
            </div>
          ) : (
            <button
              onClick={handleLogin}
              className="bg-emerald-500 text-white px-6 py-2.5 rounded-full text-sm font-black hover:bg-slate-900 transition-all shadow-lg shadow-emerald-500/20"
            >
              Iniciar sesión
            </button>
          )}

          <button
            className="md:hidden p-2 text-slate-600 bg-white/50 rounded-lg"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* ── Menú móvil ── */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="absolute top-full left-0 right-0 bg-white/95 backdrop-blur-lg border-t border-slate-100 shadow-2xl p-4 flex flex-col gap-2 md:hidden overflow-hidden"
          >
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setIsOpen(false)}
                className={cn(
                  'flex items-center gap-3 p-4 rounded-2xl transition-all font-bold',
                  location.pathname === link.path
                    ? 'bg-emerald-500/10 text-emerald-500'
                    : 'text-slate-700 hover:bg-slate-50'
                )}
              >
                <link.icon size={20} />
                {link.name}
              </Link>
            ))}
            {!user && (
              <button
                onClick={handleLogin}
                className="w-full mt-2 bg-emerald-500 text-white p-4 rounded-2xl font-black text-center"
              >
                Iniciar sesión
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};