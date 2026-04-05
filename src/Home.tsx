import React, { useState, useEffect } from 'react';
import { Hero } from './components/Hero';
import { motion } from 'motion/react';
import { ShoppingBag, Truck, ShieldCheck, MapPin, ArrowRight, CheckCircle2, Sparkles, WashingMachine, Hammer } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from './lib/utils';
// Importación de Supabase en lugar de Firebase
import { supabase } from './lib/supabase';
import { HomeSettings, Product, Label } from './types';
import { ProductCarousel } from './components/ProductCarousel';
import { OfferOfWeek } from './components/OfferOfWeek';
import { WeeklyRoutes } from './components/WeeklyRoutes';

export const Home = () => {
  const [settings, setSettings] = useState<HomeSettings>({
    showHero: true,
    showCarousel: true,
    showOfferOfWeek: true,
    showHowItWorks: true,
    showServices: true,
    showWeeklyRoutes: true
  });
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [offerProduct, setOfferProduct] = useState<Product | null>(null);
  const [labels, setLabels] = useState<Label[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHomeData = async () => {
      // Intentamos obtener los datos de Supabase
      try {
        // 1. Obtener ajustes de la Home
        const { data: settingsData, error: settingsError } = await supabase
          .from('settings')
          .select('*')
          .eq('id', 'home')
          .single();

        if (!settingsError && settingsData) {
          setSettings(settingsData as HomeSettings);
        }

        // 2. Obtener productos destacados para el carrusel
        const { data: productsData, error: productsError } = await supabase
          .from('products')
          .select('*')
          .eq('isActive', true)
          .limit(5);

        if (productsError) throw productsError;

        // Si no hay productos en la DB, usamos los Mock Data para no perder funcionalidad visual
        if (!productsData || productsData.length === 0) {
          const mockProducts: Product[] = [
            {
              id: '1',
              name: 'Tomates de la Huerta',
              price: 2.50,
              category: 'Verduras',
              provider: 'Local',
              image: 'https://images.unsplash.com/photo-1546097338-57aa6ce95ce3?auto=format&fit=crop&q=80&w=400',
              isActive: true,
              description: 'Tomates frescos de temporada.',
              tags: ['Fresco', 'Local']
            },
            {
              id: '2',
              name: 'Pan Artesano',
              price: 1.20,
              category: 'Panadería',
              provider: 'Tahona Local',
              image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&q=80&w=400',
              isActive: true,
              description: 'Pan recién horneado.',
              tags: ['Artesano']
            }
          ];
          setFeaturedProducts(mockProducts);
          setOfferProduct(mockProducts[0]);
        } else {
          setFeaturedProducts(productsData as Product[]);
          
          // 3. Lógica del producto en oferta
          if (settingsData?.offerProductId) {
            const { data: offerData } = await supabase
              .from('products')
              .select('*')
              .eq('id', settingsData.offerProductId)
              .single();
            if (offerData) setOfferProduct(offerData as Product);
          } else {
            setOfferProduct(productsData[0] as Product);
          }
        }

        // 4. Obtener Etiquetas (Labels)
        const { data: labelsData } = await supabase
          .from('labels')
          .select('*');
        if (labelsData) setLabels(labelsData as Label[]);

      } catch (error) {
        console.error("Error fetching home data from Supabase:", error);
        // En caso de error crítico, podrías setear datos por defecto aquí
      } finally {
        setLoading(false);
      }
    };

    fetchHomeData();
  }, []);

  const steps = [
    { 
      title: 'Añades productos', 
      desc: 'Elige lo que necesites de nuestro catálogo unificado de múltiples proveedores.',
      icon: ShoppingBag,
      color: 'bg-gnomo-blue/10 text-gnomo-blue'
    },
    { 
      title: 'AutoGnomo los consigue', 
      desc: 'Nuestro sistema agrupa y optimiza la compra en los diferentes orígenes.',
      icon: ShieldCheck,
      color: 'bg-gnomo-green/10 text-gnomo-green'
    },
    { 
      title: 'Te lo llevamos', 
      desc: 'Organizamos la ruta logística rural para entregarlo en tu puerta.',
      icon: Truck,
      color: 'bg-gnomo-orange/10 text-gnomo-orange'
    }
  ];

  const services = [
    { title: 'Lavandería', icon: WashingMachine, color: 'bg-gnomo-blue/10 text-gnomo-blue', desc: 'Ropa limpia y doblada sin esfuerzo.' },
    { title: 'Aseos', icon: Sparkles, color: 'bg-purple-100 text-purple-600', desc: 'Limpieza profesional de confianza.' },
    { title: 'Manitas', icon: Hammer, color: 'bg-gnomo-orange/10 text-gnomo-orange', desc: 'Reparaciones y mantenimiento rural.' },
  ];

  const defaultOrder = ['hero', 'carousel', 'offer', 'routes', 'howItWorks', 'services'];
  const sectionOrder = settings.sectionOrder || defaultOrder;

  const renderSection = (sectionId: string) => {
    switch (sectionId) {
      case 'hero':
        return settings.showHero && <Hero key="hero" />;
      case 'carousel':
        return settings.showCarousel && featuredProducts.length > 0 && (
          <section key="carousel" className="py-24 bg-white">
            <div className="max-w-7xl mx-auto px-4">
              <div className="text-center mb-16">
                <h2 className="text-4xl font-black text-slate-900 mb-4">Nuestras Recomendaciones</h2>
                <p className="text-slate-500">Los productos más frescos y valorados por nuestros vecinos.</p>
              </div>
              <ProductCarousel products={featuredProducts} />
            </div>
          </section>
        );
      case 'offer':
        return settings.showOfferOfWeek && offerProduct && (
          <OfferOfWeek key="offer" product={offerProduct} />
        );
      case 'routes':
        return settings.showWeeklyRoutes && (
          <div key="routes" id="rutas">
            <WeeklyRoutes />
          </div>
        );
      case 'howItWorks':
        return settings.showHowItWorks && (
          <section key="howItWorks" id="como-funciona" className="py-24 bg-white">
            <div className="max-w-7xl mx-auto px-4">
              <div className="text-center mb-16">
                <h2 className="text-4xl font-black text-slate-900 mb-4">¿Cómo funciona AutoGnomo?</h2>
                <p className="text-slate-500 max-w-xl mx-auto">
                  Simplificamos tu vida rural gestionando todo el proceso de compra y logística por ti.
                </p>
              </div>
              
              <div className="grid md:grid-cols-3 gap-12 relative">
                <div className="hidden md:block absolute top-1/2 left-0 right-0 h-0.5 bg-slate-100 -translate-y-1/2 z-0" />
                
                {steps.map((step, idx) => (
                  <motion.div 
                    key={idx}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: idx * 0.2 }}
                    className="relative z-10 bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all text-center group"
                  >
                    <div className={cn(
                      "w-20 h-20 rounded-[2rem] flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform",
                      step.color
                    )}>
                      <step.icon size={32} />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-3">{step.title}</h3>
                    <p className="text-slate-500 text-sm leading-relaxed">{step.desc}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>
        );
      case 'services':
        return settings.showServices && (
          <section key="services" id="servicios" className="py-24 bg-slate-50">
            <div className="max-w-7xl mx-auto px-4">
              <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
                <div className="text-left">
                  <h2 className="text-4xl font-black text-slate-900 mb-4">Más que un supermercado</h2>
                  <p className="text-slate-500 max-w-xl">
                    Ofrecemos servicios integrales para que no tengas que preocuparte por nada en tu día a día.
                  </p>
                </div>
                <Link to="/servicios" className="flex items-center gap-2 text-gnomo-green font-black hover:gap-4 transition-all">
                  Ver todos los servicios <ArrowRight size={20} />
                </Link>
              </div>

              <div className="grid md:grid-cols-3 gap-8">
                {services.map((service, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, scale: 0.95 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: idx * 0.1 }}
                    className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-lg transition-all"
                  >
                    <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center mb-6", service.color)}>
                      <service.icon size={28} />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-2">{service.title}</h3>
                    <p className="text-slate-500 text-sm mb-6">{service.desc}</p>
                    <Link to="/servicios" className="text-xs font-black uppercase tracking-widest text-slate-400 hover:text-gnomo-green transition-colors">
                      Saber más
                    </Link>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>
        );
      case 'labels':
        const featuredLabels = labels.filter(l => settings.featuredLabels?.includes(l.id));
        if (featuredLabels.length === 0) return null;
        return (
          <section key="labels" className="py-24 bg-slate-50">
            <div className="max-w-7xl mx-auto px-8">
              <div className="text-center mb-16">
                <h2 className="text-4xl font-black text-slate-900 mb-4">Explora por categorías</h2>
                <p className="text-slate-500">Encuentra lo que buscas rápidamente entre nuestras secciones destacadas.</p>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {featuredLabels.map((label, idx) => (
                  <motion.div
                    key={label.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: idx * 0.1 }}
                    className="group cursor-pointer"
                  >
                    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all text-center">
                      <div className="w-16 h-16 rounded-2xl mx-auto mb-6 flex items-center justify-center" style={{ backgroundColor: `${label.color}15` }}>
                        <div className="w-6 h-6 rounded-full" style={{ backgroundColor: label.color }} />
                      </div>
                      <h3 className="text-lg font-bold text-slate-900 group-hover:text-gnomo-green transition-colors">{label.name}</h3>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>
        );
      default:
        const customSection = settings.customSections?.find(s => s.id === sectionId);
        if (customSection && customSection.isActive) {
          return (
            <section key={customSection.id} className="py-24 bg-white">
              <div className="max-w-7xl mx-auto px-4">
                <div className={cn(
                  "flex flex-col gap-12 items-center",
                  customSection.image ? "lg:flex-row" : "text-center"
                )}>
                  {customSection.image && (
                    <div className="w-full lg:w-1/2">
                      <img 
                        src={customSection.image} 
                        alt={customSection.title} 
                        className="rounded-[3rem] shadow-2xl w-full object-cover h-[400px]"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  )}
                  <div className={cn("w-full", customSection.image ? "lg:w-1/2" : "max-w-3xl mx-auto")}>
                    <h2 className="text-4xl font-black text-slate-900 mb-6">{customSection.title}</h2>
                    <div className="text-slate-500 leading-relaxed whitespace-pre-wrap">
                      {customSection.content}
                    </div>
                  </div>
                </div>
              </div>
            </section>
          );
        }
        return null;
    }
  };

  return (
    <div className="overflow-hidden">
      {sectionOrder.map(sectionId => renderSection(sectionId))}
      
      {/* Value Proposition (Always at bottom) */}
      <section id="contacto" className="py-24 bg-slate-900 text-white rounded-[4rem] mx-4 mb-24 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gnomo-green/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-gnomo-blue/10 blur-[120px] rounded-full" />
        
        <div className="max-w-7xl mx-auto px-8 relative z-10">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-4xl lg:text-5xl font-black mb-8 leading-tight">
                La logística rural <br />
                <span className="text-gnomo-green">reimaginada para ti.</span>
              </h2>
              <div className="space-y-6">
                {[
                  "Ahorro de tiempo real en desplazamientos.",
                  "Acceso a productos locales y de grandes superficies.",
                  "Entregas planificadas en zonas de difícil acceso.",
                  "Sistema multi-proveedor invisible para el usuario."
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-4">
                    <div className="w-6 h-6 bg-gnomo-green/20 rounded-full flex items-center justify-center text-gnomo-green">
                      <CheckCircle2 size={16} />
                    </div>
                    <p className="text-slate-300 font-medium">{item}</p>
                  </div>
                ))}
              </div>
              <Link 
                to="/catalogo" 
                className="mt-12 inline-flex items-center gap-3 bg-gnomo-green text-white px-10 py-5 rounded-2xl font-black text-lg hover:bg-gnomo-green/90 transition-all shadow-xl shadow-gnomo-green/20"
              >
                Empezar ahora
                <ArrowRight size={22} />
              </Link>
            </div>
            <div className="relative">
              <img 
                src="https://images.unsplash.com/photo-1580674684081-7617fbf3d745?auto=format&fit=crop&q=80&w=1000" 
                alt="Logística rural" 
                className="rounded-[3rem] shadow-2xl border border-white/10"
                referrerPolicy="no-referrer"
              />
              <div className="absolute -bottom-8 -right-8 bg-gnomo-green p-8 rounded-[2.5rem] shadow-2xl text-white hidden sm:block">
                <p className="text-4xl font-black mb-1">100%</p>
                <p className="text-xs font-bold uppercase tracking-widest opacity-80">Eficiencia Rural</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};