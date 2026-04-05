import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, ShoppingCart } from 'lucide-react';
import { Product } from '../types';
import { useCart } from '../CartContext';
import { cn } from '../lib/utils';

interface ProductCarouselProps {
  products: Product[];
}

export const ProductCarousel: React.FC<ProductCarouselProps> = ({ products }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const { addToCart } = useCart();

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % products.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [products.length]);

  const next = () => setCurrentIndex((prev) => (prev + 1) % products.length);
  const prev = () => setCurrentIndex((prev) => (prev - 1 + products.length) % products.length);

  if (products.length === 0) return null;

  const currentProduct = products[currentIndex];

  return (
    <div className="relative w-full max-w-5xl mx-auto h-[400px] md:h-[500px] bg-white rounded-[3rem] overflow-hidden shadow-2xl border border-slate-100 group">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentProduct.id}
          initial={{ opacity: 0, x: 100 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -100 }}
          transition={{ duration: 0.5 }}
          className="absolute inset-0 flex flex-col md:flex-row items-center"
        >
          <div className="w-full md:w-1/2 h-1/2 md:h-full relative">
            <img 
              src={currentProduct.image} 
              alt={currentProduct.name} 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
          </div>
          
          <div className="w-full md:w-1/2 p-8 md:p-12 flex flex-col justify-center">
            <span className="text-emerald-600 font-black text-xs uppercase tracking-widest mb-2">
              Destacado de la semana
            </span>
            <h3 className="text-3xl md:text-4xl font-black text-slate-900 mb-4 leading-tight">
              {currentProduct.name}
            </h3>
            <p className="text-slate-500 mb-8 line-clamp-3 leading-relaxed">
              {currentProduct.description}
            </p>
            <div className="flex items-center justify-between mt-auto">
              <span className="text-3xl font-black text-slate-900">
                {currentProduct.price.toFixed(2)}€
              </span>
              <button 
                onClick={() => addToCart(currentProduct)}
                className="bg-emerald-600 text-white px-8 py-4 rounded-2xl font-bold flex items-center gap-2 hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-100 active:scale-95"
              >
                <ShoppingCart size={20} />
                Añadir al carrito
              </button>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Controls */}
      <button 
        onClick={prev}
        className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/90 backdrop-blur-md rounded-full flex items-center justify-center text-gnomo-blue shadow-lg hover:bg-white transition-all z-20 active:scale-95"
      >
        <ChevronLeft size={24} />
      </button>
      <button 
        onClick={next}
        className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/90 backdrop-blur-md rounded-full flex items-center justify-center text-gnomo-blue shadow-lg hover:bg-white transition-all z-20 active:scale-95"
      >
        <ChevronRight size={24} />
      </button>

      {/* Indicators */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-20">
        {products.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentIndex(idx)}
            className={cn(
              "w-2 h-2 rounded-full transition-all",
              currentIndex === idx ? "w-8 bg-gnomo-green" : "bg-slate-300"
            )}
          />
        ))}
      </div>
    </div>
  );
};
