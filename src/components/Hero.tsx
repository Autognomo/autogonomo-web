import React from 'react';
import { motion } from 'motion/react';
import { ShoppingBag, Truck, ShieldCheck, MapPin, User } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Hero = () => {
  return (
    <div className="relative pt-32 pb-20 overflow-hidden bg-emerald-50/50">
      <div className="max-w-7xl mx-auto px-4 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-block px-4 py-1.5 rounded-full bg-emerald-100 text-emerald-700 text-sm font-bold mb-6 tracking-wide uppercase">
              Supermercado Inteligente Rural
            </span>
            <h1 className="text-5xl lg:text-7xl font-extrabold text-slate-900 leading-[1.1] mb-6">
              Compra todo en un solo sitio. <br />
              <span className="text-emerald-600">AutoGnomo lo consigue por ti.</span>
            </h1>
            <p className="text-lg text-slate-600 mb-10 max-w-lg leading-relaxed">
              Olvídate de ir a múltiples supermercados o preocuparte por la logística rural. 
              Nosotros gestionamos tus compras y te las llevamos a la puerta de tu casa.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link 
                to="/catalogo" 
                className="bg-emerald-600 text-white px-8 py-5 rounded-2xl font-black text-xl hover:bg-emerald-700 transition-all shadow-2xl shadow-emerald-200 flex items-center justify-center gap-3 active:scale-95"
              >
                <ShoppingBag size={24} />
                Empezar compra
              </Link>
              <Link 
                to="/registro" 
                className="bg-white text-slate-900 border-2 border-slate-900 px-8 py-5 rounded-2xl font-black text-xl hover:bg-slate-900 hover:text-white transition-all flex items-center justify-center gap-3 active:scale-95"
              >
                <User size={24} />
                Crear cuenta
              </Link>
            </div>
            
            <div className="mt-12 grid grid-cols-3 gap-6">
              <div className="flex items-center gap-2 text-slate-600 font-medium">
                <ShieldCheck className="text-emerald-500" size={20} />
                <span className="text-sm">Garantía total</span>
              </div>
              <div className="flex items-center gap-2 text-slate-600 font-medium">
                <MapPin className="text-emerald-500" size={20} />
                <span className="text-sm">Entrega rural</span>
              </div>
              <div className="flex items-center gap-2 text-slate-600 font-medium">
                <Truck className="text-emerald-500" size={20} />
                <span className="text-sm">Rutas diarias</span>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative hidden lg:block"
          >
            <div className="absolute -top-12 -left-12 w-64 h-64 bg-emerald-200/30 rounded-full blur-3xl" />
            <div className="absolute -bottom-12 -right-12 w-64 h-64 bg-emerald-400/20 rounded-full blur-3xl" />
            <img 
              src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=1000" 
              alt="Supermercado fresco" 
              className="rounded-[2.5rem] shadow-2xl relative z-10 object-cover aspect-[4/5] w-full max-w-md mx-auto"
              referrerPolicy="no-referrer"
            />
            <div className="absolute -bottom-6 -left-6 bg-white p-6 rounded-3xl shadow-xl z-20 flex items-center gap-4 border border-slate-100">
              <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center text-emerald-600">
                <ShoppingBag size={24} />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">+500 Productos</p>
                <p className="text-xs text-slate-500">De múltiples proveedores</p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};
