import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { PopupConfig } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ExternalLink } from 'lucide-react';
import { useLocation } from 'react-router-dom';

export const PopupManager = () => {
  const [activePopup, setActivePopup] = useState<any>(null);
  const [isVisible, setIsVisible] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const fetchPopups = async () => {
      try {
        // 1. Consulta a Supabase (isactive y targetpage en minúsculas por Postgres)
        const { data, error } = await supabase
          .from('popups')
          .select('*')
          .eq('isactive', true);

        if (error) throw error;
        if (!data || data.length === 0) return;

        // 2. Determinar la página actual para el filtrado
        const path = location.pathname;
        const currentPage = path === '/' ? 'home' : 
                           path === '/catalogo' ? 'market' : 'other';
        
        // 3. Filtrar por página de destino (targetpage)
        const eligiblePopups = data.filter((p: any) => 
          p.targetpage === 'all' || p.targetpage === currentPage
        );
        
        if (eligiblePopups.length > 0) {
          // Elegimos el primer popup elegible
          const selected = eligiblePopups[0];
          
          // 4. Temporizador basado en displaytime (o 5 seg por defecto)
          const timer = setTimeout(() => {
            setActivePopup(selected);
            setIsVisible(true);
          }, (selected.displaytime || 5) * 1000);
          
          return () => clearTimeout(timer);
        }
      } catch (err) {
        console.error("Error al cargar popups:", err);
      }
    };

    fetchPopups();
  }, [location.pathname]);

  if (!activePopup) return null;

  return (
    <AnimatePresence>
      {isVisible && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative bg-white w-full max-w-lg rounded-[3rem] overflow-hidden shadow-2xl border border-white/20"
          >
            {/* Botón de cerrar (Aspa) */}
            <button 
              onClick={() => setIsVisible(false)}
              className="absolute top-4 right-4 z-10 p-2 bg-white/90 backdrop-blur-md rounded-full text-slate-900 hover:bg-white transition-all shadow-lg active:scale-95"
            >
              <X size={20} />
            </button>

            {/* Imagen del Popup */}
            <div className="relative h-72">
              <img 
                src={activePopup.image} 
                alt={activePopup.title}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              {activePopup.price && (
                <div className="absolute bottom-6 left-6 bg-orange-500 text-white px-5 py-2 rounded-2xl font-black shadow-xl text-lg rotate-[-2deg]">
                  {activePopup.price.toFixed(2)}€
                </div>
              )}
            </div>

            {/* Contenido de texto */}
            <div className="p-10 text-center">
              <h3 className="text-3xl font-black text-slate-900 mb-3 tracking-tight">
                {activePopup.title}
              </h3>
              <p className="text-slate-600 mb-8 font-medium leading-relaxed">
                {activePopup.description}
              </p>
              
              <div className="space-y-4">
                {activePopup.link && (
                  <a 
                    href={activePopup.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-3 w-full bg-emerald-600 text-white py-5 rounded-[1.5rem] font-black text-lg hover:bg-slate-900 transition-all shadow-xl shadow-emerald-200 group"
                  >
                    Ver Oferta
                    <ExternalLink size={20} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                  </a>
                )}
                
                <button 
                  onClick={() => setIsVisible(false)}
                  className="block w-full py-2 text-slate-400 text-sm font-bold hover:text-emerald-600 transition-colors uppercase tracking-widest"
                >
                  Cerrar ventana
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};