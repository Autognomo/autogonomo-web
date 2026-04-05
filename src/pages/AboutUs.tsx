import React from 'react';
import { motion } from 'motion/react';
import { Users, Target, Heart, ShieldCheck, MapPin } from 'lucide-react';

export const AboutUs = () => {
  const values = [
    { title: 'Cercanía', desc: 'Conocemos a nuestros vecinos y sus necesidades.', icon: Heart, color: 'bg-red-100 text-red-600' },
    { title: 'Calidad', desc: 'Solo seleccionamos los mejores productos locales.', icon: ShieldCheck, color: 'bg-emerald-100 text-emerald-600' },
    { title: 'Eficiencia', desc: 'Logística inteligente para el mundo rural.', icon: Target, color: 'bg-blue-100 text-blue-600' },
  ];

  return (
    <div className="pt-32 pb-20 min-h-screen bg-slate-50/50">
      <div className="max-w-7xl mx-auto px-4">
        {/* Hero Section */}
        <div className="grid lg:grid-cols-2 gap-16 items-center mb-24">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <span className="inline-block px-4 py-1.5 rounded-full bg-emerald-100 text-emerald-700 text-sm font-bold mb-6 tracking-wide uppercase">
              Nuestra Historia
            </span>
            <h1 className="text-5xl lg:text-6xl font-black text-slate-900 mb-8 leading-tight">
              Nacidos para servir al <br />
              <span className="text-emerald-600">corazón de lo rural.</span>
            </h1>
            <p className="text-lg text-slate-600 mb-8 leading-relaxed">
              AutoGnomo nació de una necesidad real: la dificultad de acceder a una compra completa y variada en zonas rurales sin tener que dedicar horas a desplazamientos.
            </p>
            <p className="text-lg text-slate-600 mb-8 leading-relaxed">
              Nuestra misión es simple: queremos que vivir en el pueblo no signifique renunciar a la comodidad de un supermercado moderno. Nosotros hacemos el trabajo duro por ti, recolectando productos de múltiples proveedores y entregándolos en tu puerta.
            </p>
            <div className="flex items-center gap-4 p-6 bg-white rounded-3xl border border-slate-100 shadow-sm">
              <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center text-emerald-600">
                <MapPin size={24} />
              </div>
              <div>
                <p className="font-bold text-slate-900">Sede Central</p>
                <p className="text-sm text-slate-500">Sierra de Guadarrama, España</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative"
          >
            <img 
              src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&q=80&w=1000" 
              alt="Paisaje rural" 
              className="rounded-[3rem] shadow-2xl"
              referrerPolicy="no-referrer"
            />
            <div className="absolute -bottom-8 -right-8 bg-white p-8 rounded-[2.5rem] shadow-2xl border border-slate-100">
              <div className="flex items-center gap-4 mb-2">
                <div className="flex -space-x-3">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="w-10 h-10 rounded-full border-2 border-white bg-slate-200 overflow-hidden">
                      <img src={`https://i.pravatar.cc/100?u=${i}`} alt="Avatar" />
                    </div>
                  ))}
                </div>
                <p className="text-sm font-bold text-slate-900">+1,000 Clientes</p>
              </div>
              <p className="text-xs text-slate-500">Confiando en nosotros a diario</p>
            </div>
          </motion.div>
        </div>

        {/* Values */}
        <div className="grid md:grid-cols-3 gap-8">
          {values.map((value, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.2 }}
              className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all"
            >
              <div className={cn("w-16 h-16 rounded-2xl flex items-center justify-center mb-6", value.color)}>
                <value.icon size={32} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-4">{value.title}</h3>
              <p className="text-slate-500 leading-relaxed">{value.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

import { cn } from '../lib/utils';
