import React from 'react';
import { motion } from 'motion/react';
import { Tag, ShoppingCart, Clock } from 'lucide-react';
import { Product } from '../types';
import { useCart } from '../CartContext';

interface OfferOfWeekProps {
  product: Product;
}

export const OfferOfWeek: React.FC<OfferOfWeekProps> = ({ product }) => {
  const { addToCart } = useCart();

  return (
    <section className="py-24 bg-emerald-600 rounded-[4rem] mx-4 overflow-hidden relative">
      <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 blur-[120px] rounded-full" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-black/10 blur-[120px] rounded-full" />
      
      <div className="max-w-7xl mx-auto px-8 relative z-10">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-md rounded-full text-white font-black text-xs uppercase tracking-widest mb-8">
              <Tag size={16} />
              Oferta de la semana
            </div>
            <h2 className="text-5xl lg:text-7xl font-black text-white mb-6 leading-tight">
              ¡Ahorra un 30% en <br />
              <span className="text-emerald-200">{product.name}!</span>
            </h2>
            <p className="text-emerald-50 text-lg mb-10 max-w-lg leading-relaxed">
              Esta semana traemos directamente de la huerta lo mejor para tu mesa. 
              Calidad suprema a un precio imbatible. ¡Solo hasta el domingo!
            </p>
            
            <div className="flex items-center gap-8 mb-10">
              <div>
                <p className="text-emerald-200 text-sm font-bold uppercase tracking-widest mb-1">Antes</p>
                <p className="text-2xl text-emerald-100 line-through font-bold">{(product.price * 1.3).toFixed(2)}€</p>
              </div>
              <div>
                <p className="text-white text-sm font-bold uppercase tracking-widest mb-1">Ahora</p>
                <p className="text-5xl text-white font-black">{product.price.toFixed(2)}€</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <button 
                onClick={() => addToCart(product)}
                className="bg-white text-emerald-600 px-10 py-5 rounded-2xl font-black text-xl hover:bg-emerald-50 transition-all shadow-2xl shadow-black/20 flex items-center justify-center gap-3"
              >
                <ShoppingCart size={24} />
                Añadir al carrito
              </button>
              <div className="flex items-center gap-3 text-emerald-100 font-bold">
                <Clock size={20} />
                <span>Termina en 3 días</span>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative"
          >
            <div className="absolute inset-0 bg-white/20 blur-3xl rounded-full scale-75" />
            <img 
              src={product.image} 
              alt={product.name} 
              className="relative z-10 w-full max-w-md mx-auto rounded-[3rem] shadow-2xl rotate-3 hover:rotate-0 transition-transform duration-500"
              referrerPolicy="no-referrer"
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
};
