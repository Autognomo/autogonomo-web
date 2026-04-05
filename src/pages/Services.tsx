import React from 'react';
import { motion } from 'motion/react';
import { WashingMachine, Sparkles, Hammer, Zap, Wrench, Lock, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Services = () => {
  const services = [
    {
      id: 'lavanderia',
      title: 'Servicio de Lavandería',
      desc: 'Recogemos tu ropa, la lavamos, secamos y doblamos. Te la devolvemos impecable en 48 horas.',
      icon: WashingMachine,
      color: 'bg-blue-100 text-blue-600',
      features: ['Lavado ecológico', 'Secado delicado', 'Entrega a domicilio']
    },
    {
      id: 'aseo',
      title: 'Servicio de Aseos',
      desc: 'Limpieza profesional para tu hogar o negocio. Personal de confianza y productos de alta calidad.',
      icon: Sparkles,
      color: 'bg-purple-100 text-purple-600',
      features: ['Limpieza general', 'Desinfección', 'Mantenimiento']
    },
    {
      id: 'manitas',
      title: 'Servicio de Manitas',
      desc: 'Reparaciones menores, electricidad, fontanería y cerrajería. Soluciones rápidas para el día a día.',
      icon: Hammer,
      color: 'bg-amber-100 text-amber-600',
      features: ['Electricidad', 'Fontanería', 'Cerrajería 24h']
    }
  ];

  return (
    <div className="pt-32 pb-20 min-h-screen bg-slate-50/50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-16">
          <span className="inline-block px-4 py-1.5 rounded-full bg-emerald-100 text-emerald-700 text-sm font-bold mb-6 tracking-wide uppercase">
            Más que un supermercado
          </span>
          <h1 className="text-5xl font-black text-slate-900 mb-6">Otros Servicios AutoGnomo</h1>
          <p className="text-slate-500 max-w-2xl mx-auto">
            Queremos hacer tu vida rural más fácil. Por eso ofrecemos servicios adicionales de confianza para cubrir todas tus necesidades.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 mb-24">
          {services.map((service, idx) => (
            <motion.div
              key={service.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.2 }}
              className="bg-white rounded-[3rem] p-10 border border-slate-100 shadow-sm hover:shadow-2xl transition-all flex flex-col"
            >
              <div className={cn("w-16 h-16 rounded-2xl flex items-center justify-center mb-8", service.color)}>
                <service.icon size={32} />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-4">{service.title}</h3>
              <p className="text-slate-500 mb-8 leading-relaxed flex-1">
                {service.desc}
              </p>
              <ul className="space-y-3 mb-10">
                {service.features.map((f, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm font-medium text-slate-600">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    {f}
                  </li>
                ))}
              </ul>
              <Link 
                to="/recados" 
                className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-emerald-600 transition-all"
              >
                Solicitar servicio
                <ArrowRight size={18} />
              </Link>
            </motion.div>
          ))}
        </div>

        {/* Specific Details Section */}
        <div className="bg-white rounded-[4rem] p-12 border border-slate-100 shadow-sm">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-3xl font-black text-slate-900 mb-8">¿Necesitas un Manitas?</h2>
              <div className="grid sm:grid-cols-2 gap-6">
                <div className="flex gap-4">
                  <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center text-amber-600 flex-shrink-0">
                    <Zap size={20} />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 mb-1">Electricidad</h4>
                    <p className="text-xs text-slate-500">Enchufes, lámparas, cuadros eléctricos.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 flex-shrink-0">
                    <Wrench size={20} />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 mb-1">Reparaciones</h4>
                    <p className="text-xs text-slate-500">Persianas, muebles, grifos, pintura.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-600 flex-shrink-0">
                    <Lock size={20} />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 mb-1">Cerrajería</h4>
                    <p className="text-xs text-slate-500">Cambio de bombines, llaves, cerraduras.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center text-emerald-600 flex-shrink-0">
                    <Sparkles size={20} />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 mb-1">Y mucho más</h4>
                    <p className="text-xs text-slate-500">Pregúntanos por cualquier gestión.</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="relative">
              <img 
                src="https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&q=80&w=1000" 
                alt="Servicio profesional" 
                className="rounded-[3rem] shadow-xl"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

import { cn } from '../lib/utils';
