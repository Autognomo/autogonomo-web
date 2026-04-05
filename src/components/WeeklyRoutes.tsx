import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion'; // Ajustado a framer-motion para estabilidad
import { Calendar, Truck, ArrowRight, Navigation } from 'lucide-react';
import { supabase } from '../lib/supabase'; // Importación de Supabase
import { WeeklyRoute } from '../types';

export const WeeklyRoutes = () => {
  const [routes, setRoutes] = useState<WeeklyRoute[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRoutes = async () => {
      setLoading(true);
      try {
        // Consulta directa a la tabla 'routes' de Supabase
        const { data, error } = await supabase
          .from('routes')
          .select('*')
          .eq('isActive', true); // Filtramos solo las rutas activas

        if (error) throw error;

        if (data) {
          setRoutes(data as WeeklyRoute[]);
        }
      } catch (error) {
        console.error("Error fetching routes from Supabase:", error);
        
        // Datos de respaldo en caso de que la tabla esté vacía o haya error
        // Esto evita que la sección quede en blanco mientras configuras la DB
        setRoutes([
          { id: '1', day: 'Lunes', route: 'Ruta Norte', destinations: ['Pueblo A', 'Aldea B'], isActive: true, estimatedTime: '09:00 - 14:00' },
          { id: '2', day: 'Miércoles', route: 'Ruta Sur', destinations: ['Villa X', 'Pueblo Y'], isActive: true, estimatedTime: '10:00 - 16:00' },
        ] as any);
      } finally {
        setLoading(false);
      }
    };

    fetchRoutes();
  }, []);

  if (loading) return (
    <div className="py-24 text-center text-slate-400 font-bold animate-pulse">
      Cargando rutas logísticas...
    </div>
  );

  return (
    <section className="py-24 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-16">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-100 text-emerald-600 font-bold text-sm mb-4"
          >
            <Navigation size={16} />
            Logística Inteligente
          </motion.div>
          <h2 className="text-4xl font-black text-slate-900 mb-4">Rutas de la Semana</h2>
          <p className="text-slate-500 max-w-2xl mx-auto">
            Consulta los días y destinos de nuestras rutas logísticas. Planifica tus pedidos según la ruta que pase por tu zona.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {routes.map((route, idx) => (
            <motion.div
              key={route.id}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm hover:shadow-xl transition-all group"
            >
              <div className="flex justify-between items-start mb-6">
                <div className="w-14 h-14 bg-emerald-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-emerald-500/20 group-hover:rotate-6 transition-transform">
                  <Calendar size={28} />
                </div>
                <span className="px-4 py-1.5 rounded-full bg-slate-100 text-slate-600 text-xs font-black uppercase tracking-widest">
                  {route.day}
                </span>
              </div>

              <h3 className="text-2xl font-black text-slate-900 mb-2">{route.route}</h3>
              <p className="text-emerald-600 font-bold text-sm mb-6 flex items-center gap-2">
                <Truck size={16} />
                {route.estimatedTime || 'Horario a confirmar'}
              </p>

              <div className="space-y-3 mb-8">
                <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Destinos:</p>
                {route.destinations && route.destinations.map((dest, i) => (
                  <div key={i} className="flex items-center gap-3 text-slate-600">
                    <div className="w-1.5 h-1.5 rounded-full bg-orange-400" />
                    <span className="font-medium">{dest}</span>
                  </div>
                ))}
              </div>

              <button className="w-full py-4 rounded-2xl bg-slate-50 text-slate-900 font-bold hover:bg-emerald-600 hover:text-white transition-all flex items-center justify-center gap-2 group/btn">
                Hacer pedido para esta ruta
                <ArrowRight size={18} className="group-hover/btn:translate-x-1 transition-transform" />
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};