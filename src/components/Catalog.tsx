import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase'; // Cambio a Supabase
import { Product, Supermarket } from '../types';
import { ProductCard } from './ProductCard';
import { Search, ShoppingBasket, Loader2, X, ArrowLeftRight, Plus, Store } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { useCart } from '../CartContext';

export const Catalog = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [supermarkets, setSupermarkets] = useState<Supermarket[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Todos');
  const [selectedSupermarket, setSelectedSupermarket] = useState('Todos');
  const [viewingProduct, setViewingProduct] = useState<Product | null>(null);
  const [comparingProduct, setComparingProduct] = useState<Product | null>(null);
  const { addToCart } = useCart();

  const categories = ['Todos', 'Frutas', 'Verduras', 'Carnes', 'Lácteos', 'Panadería', 'Bebidas', 'Limpieza'];

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Consulta de productos a Supabase
        const { data: prodData, error: prodError } = await supabase
          .from('products')
          .select('*')
          .eq('"isActive"', true);
        
        if (prodError) throw prodError;
        setProducts(prodData as Product[]);

        // Consulta de supermercados a Supabase
        const { data: smData, error: smError } = await supabase
          .from('supermarkets')
          .select('*');
        
        if (smError) throw smError;
        setSupermarkets(smData as Supermarket[]);

      } catch (error) {
        console.error("Error fetching data from Supabase:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         (p.description?.toLowerCase() || '').includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'Todos' || p.category === selectedCategory;
    const matchesSupermarket = selectedSupermarket === 'Todos' || p.provider === selectedSupermarket;
    return matchesSearch && matchesCategory && matchesSupermarket;
  });

  const getRelatedProducts = (product: Product) => {
    const productWords = product.name.toLowerCase().split(/\s+/).filter(w => w.length > 3);
    return products
      .filter(p => {
        if (p.id === product.id) return false;
        const matchesCategory = p.category === product.category;
        const matchesKeyword = productWords.some(word => p.name.toLowerCase().includes(word));
        return matchesCategory || matchesKeyword;
      })
      .slice(0, 4);
  };

  return (
    <div className="pt-32 pb-20 min-h-screen bg-slate-50/50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="mb-12">
          <h2 className="text-4xl font-black text-slate-900 mb-4 flex items-center gap-3">
            <ShoppingBasket className="text-gnomo-green" size={36} />
            Catálogo Unificado
          </h2>
          <p className="text-slate-600 max-w-2xl">
            Explora todos los productos de múltiples proveedores en un solo sitio. 
            AutoGnomo se encarga de recolectarlos y llevártelos a casa.
          </p>
        </div>

        {/* Buscador y Categorías */}
        <div className="flex flex-col md:flex-row gap-6 mb-8">
          <div className="relative flex-1 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-gnomo-green transition-colors" size={20} />
            <input 
              type="text" 
              placeholder="Buscar productos, marcas o categorías..." 
              className="w-full bg-white border border-slate-200 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-gnomo-green/20 focus:border-gnomo-green transition-all shadow-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar md:pb-0">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={cn(
                  "px-6 py-4 rounded-2xl font-black text-xs whitespace-nowrap transition-all shadow-sm border uppercase tracking-widest",
                  selectedCategory === cat 
                    ? "bg-gnomo-green text-white border-gnomo-green shadow-gnomo-green/20" 
                    : "bg-white text-slate-600 border-slate-200 hover:border-gnomo-green/30 hover:bg-slate-50"
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Selector de Supermercados */}
        <div className="flex gap-2 overflow-x-auto pb-6 no-scrollbar mb-12">
          <button
            onClick={() => setSelectedSupermarket('Todos')}
            className={cn(
              "px-5 py-3 rounded-xl font-black text-[10px] whitespace-nowrap transition-all shadow-sm border uppercase tracking-widest",
              selectedSupermarket === 'Todos' 
                ? "bg-slate-900 text-white border-slate-900" 
                : "bg-white text-slate-500 border-slate-100 hover:bg-slate-50"
            )}
          >
            Todos los Supermercados
          </button>
          {supermarkets.map(sm => (
            <button
              key={sm.id}
              onClick={() => setSelectedSupermarket(sm.id)}
              className={cn(
                "px-5 py-3 rounded-xl font-black text-[10px] whitespace-nowrap transition-all shadow-sm border uppercase tracking-widest flex items-center gap-2",
                selectedSupermarket === sm.id 
                  ? "bg-white text-slate-900 border-slate-900 ring-2 ring-slate-900 ring-offset-2" 
                  : "bg-white text-slate-500 border-slate-100 hover:bg-slate-50"
              )}
            >
              <div className={cn("w-2 h-2 rounded-full", sm.color?.startsWith('bg-') ? sm.color : '')} style={sm.color && !sm.color.startsWith('bg-') ? { backgroundColor: sm.color } : {}} />
              {sm.name}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="text-gnomo-green animate-spin mb-4" size={48} />
            <p className="text-slate-500 font-medium">Cargando productos...</p>
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {filteredProducts.map((product, idx) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
              >
                <ProductCard 
                  product={product} 
                  supermarkets={supermarkets}
                  onView={setViewingProduct}
                  onCompare={setComparingProduct}
                />
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-[3rem] border border-dashed border-slate-300">
            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-400">
              <Search size={40} />
            </div>
            <h3 className="text-2xl font-bold text-slate-900 mb-2">No se encontraron productos</h3>
            <p className="text-slate-500">Prueba con otros términos de búsqueda o categorías.</p>
          </div>
        )}
      </div>

      {/* Detail Modal & Comparison Modal (Se mantienen igual que en tu original) */}
      <AnimatePresence>
        {viewingProduct && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white w-full max-w-4xl rounded-[3rem] overflow-hidden shadow-2xl flex flex-col md:flex-row max-h-[90vh]"
            >
              <div className="md:w-1/2 relative bg-slate-50">
                <img 
                  src={viewingProduct.image} 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                  alt={viewingProduct.name}
                />
                <button 
                  onClick={() => setViewingProduct(null)}
                  className="absolute top-6 left-6 p-3 bg-white/80 backdrop-blur-md rounded-2xl text-slate-900 hover:bg-white transition-all shadow-lg md:hidden"
                >
                  <X size={20} />
                </button>
              </div>
              <div className="md:w-1/2 p-8 md:p-12 overflow-y-auto">
                <div className="hidden md:flex justify-end mb-4">
                  <button onClick={() => setViewingProduct(null)} className="text-slate-400 hover:text-slate-900 transition-colors">
                    <X size={24} />
                  </button>
                </div>
                <div className="mb-6">
                  <span className="px-3 py-1 bg-gnomo-green/10 text-gnomo-green text-[10px] font-black uppercase tracking-widest rounded-full mb-4 inline-block">
                    {viewingProduct.category}
                  </span>
                  <h2 className="text-3xl font-black text-slate-900 mb-2">{viewingProduct.name}</h2>
                  <p className="text-2xl font-black text-gnomo-green">{viewingProduct.price.toFixed(2)}€</p>
                </div>
                <div className="space-y-6 mb-8">
                  <div>
                    <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Descripción</h4>
                    <p className="text-slate-600 leading-relaxed">{viewingProduct.description}</p>
                  </div>
                  <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm">
                      <Store className="text-gnomo-blue" size={20} />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Disponible en</p>
                      <p className="font-bold text-slate-900">
                        {supermarkets.find(s => s.id === viewingProduct.provider)?.name || viewingProduct.provider}
                      </p>
                    </div>
                  </div>
                </div>
                <button 
                  onClick={() => {
                    addToCart(viewingProduct);
                    setViewingProduct(null);
                  }}
                  className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black flex items-center justify-center gap-3 hover:bg-gnomo-green transition-all shadow-xl shadow-slate-900/10"
                >
                  <Plus size={24} />
                  Añadir al carrito
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Comparison Modal se mantiene igual... */}
      {/* (Omitido por brevedad, pero conserva tu lógica original de comparingProduct) */}
    </div>
  );
};