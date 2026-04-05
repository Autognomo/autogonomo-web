import React from 'react';
import { Plus, Eye, ArrowLeftRight } from 'lucide-react';
import { Product, Supermarket } from '../types';
import { useCart } from '../CartContext';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

interface ProductCardProps {
  product: Product;
  supermarkets?: Supermarket[];
  onView?: (product: Product) => void;
  onCompare?: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ 
  product, 
  supermarkets = [], 
  onView, 
  onCompare 
}) => {
  const { addToCart } = useCart();
  
  // Buscamos los datos del supermercado (color y nombre) según el proveedor del producto
  const supermarket = supermarkets.find(s => s.id === product.provider);

  return (
    <motion.div 
      whileHover={{ y: -8 }}
      className="bg-white rounded-[2.5rem] overflow-hidden border border-slate-100 shadow-sm hover:shadow-2xl transition-all group flex flex-col h-full relative"
    >
      {/* Contenedor de Imagen y Overlay de Acciones */}
      <div className="relative aspect-square overflow-hidden bg-slate-50">
        <img 
          src={product.image || `https://picsum.photos/seed/${product.id}/400/400`} 
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
          referrerPolicy="no-referrer"
        />
        
        {/* Badges Flotantes */}
        <div className="absolute top-4 left-4 flex flex-wrap gap-2 z-10">
          {supermarket && (
            <span 
              className={cn(
                "px-3 py-1 text-white text-[10px] font-black uppercase tracking-widest rounded-full shadow-lg border border-white/20",
                supermarket.color?.startsWith('bg-') ? supermarket.color : ''
              )} 
              style={supermarket.color && !supermarket.color.startsWith('bg-') ? { backgroundColor: supermarket.color } : {}}
            >
              {supermarket.name}
            </span>
          )}
        </div>

        {/* Capa de interacción (Hover Overlay) */}
        <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center gap-3 backdrop-blur-[2px] z-20">
          {/* Botón Ver Detalles */}
          <button 
            onClick={() => onView?.(product)}
            className="w-12 h-12 bg-white text-slate-900 rounded-2xl flex items-center justify-center hover:bg-gnomo-green hover:text-white transition-all shadow-xl transform translate-y-4 group-hover:translate-y-0 duration-300"
            title="Ver detalles"
          >
            <Eye size={20} />
          </button>
          
          {/* Botón Comparar (Este dispara la lógica que buscabas) */}
          <button 
            onClick={() => onCompare?.(product)}
            className="w-12 h-12 bg-white text-slate-900 rounded-2xl flex items-center justify-center hover:bg-gnomo-blue hover:text-white transition-all shadow-xl transform translate-y-4 group-hover:translate-y-0 duration-500 delay-75"
            title="Comparar con otros proveedores"
          >
            <ArrowLeftRight size={20} />
          </button>
        </div>
      </div>
      
      {/* Cuerpo de la tarjeta */}
      <div className="p-6 flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-2 gap-2">
          <div className="flex-1">
            <h3 className="font-black text-slate-900 text-lg leading-tight group-hover:text-gnomo-green transition-colors line-clamp-2">
              {product.name}
            </h3>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1 inline-block">
              {product.category}
            </span>
          </div>
          <div className="text-right">
            <span className="font-black text-gnomo-green text-xl block">
              {(product.price || 0).toFixed(2)}€
            </span>
          </div>
        </div>

        <p className="text-slate-500 text-sm mb-6 line-clamp-2 h-10 italic mt-2">
          {product.description || "Producto fresco seleccionado por AutoGnomo."}
        </p>
        
        {/* Botón Añadir (Lógica de Carrito) */}
        <div className="mt-auto">
          <button 
            onClick={() => addToCart(product)}
            className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black flex items-center justify-center gap-3 hover:bg-gnomo-green transition-all active:scale-95 shadow-xl shadow-slate-900/10 group-hover:shadow-gnomo-green/20"
          >
            <Plus size={20} />
            Añadir al carrito
          </button>
        </div>
      </div>
    </motion.div>
  );
};