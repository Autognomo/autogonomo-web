import React from 'react';
import { ShoppingBasket, Mail, Phone, MapPin, Instagram, Facebook, Twitter } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Footer = () => {
  return (
    <footer className="bg-slate-900 text-white pt-20 pb-10">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          <div className="space-y-6">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="w-10 h-10 bg-gnomo-green rounded-xl flex items-center justify-center text-white shadow-lg group-hover:rotate-12 transition-transform">
                <ShoppingBasket size={24} />
              </div>
              <span className="text-xl font-bold tracking-tight">
                Auto<span className="text-gnomo-green">Gnomo</span>
              </span>
            </Link>
            <p className="text-slate-400 text-sm leading-relaxed">
              Supermercado inteligente con logística rural integrada. 
              Compramos en todos los sitios por ti y te lo llevamos a casa sin que tengas que pensar en nada.
            </p>
            <div className="flex gap-4">
              <a href="#" className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center hover:bg-emerald-600 transition-all">
                <Instagram size={20} />
              </a>
              <a href="#" className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center hover:bg-emerald-600 transition-all">
                <Facebook size={20} />
              </a>
              <a href="#" className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center hover:bg-emerald-600 transition-all">
                <Twitter size={20} />
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-lg mb-6">Servicios</h4>
            <ul className="space-y-4 text-slate-400 text-sm">
              <li><Link to="/catalogo" className="hover:text-gnomo-green transition-colors">Supermercado Unificado</Link></li>
              <li><Link to="/recados" className="hover:text-gnomo-green transition-colors">Recados y Encomiendas</Link></li>
              <li><Link to="/recados" className="hover:text-gnomo-green transition-colors">Recogidas y Gestiones</Link></li>
              <li><Link to="/catalogo" className="hover:text-gnomo-green transition-colors">Productos Locales</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-lg mb-6">Compañía</h4>
            <ul className="space-y-4 text-slate-400 text-sm">
              <li><Link to="/sobre-nosotros" className="hover:text-gnomo-green transition-colors">Sobre Nosotros</Link></li>
              <li><a href="#como-funciona" className="hover:text-gnomo-green transition-colors">Cómo funciona</a></li>
              <li><a href="#rutas" className="hover:text-gnomo-green transition-colors">Zonas de reparto</a></li>
              <li><a href="#contacto" className="hover:text-gnomo-green transition-colors">Contacto</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-lg mb-6">Contacto</h4>
            <ul className="space-y-4 text-slate-400 text-sm">
              <li className="flex items-center gap-3">
                <Phone size={18} className="text-gnomo-green" />
                <a href="https://wa.me/34686796787" target="_blank" rel="noreferrer" className="hover:text-gnomo-green transition-colors">
                  +34 686 796 787
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail size={18} className="text-gnomo-green" />
                <a href="mailto:info@autognomo.es" className="hover:text-gnomo-green transition-colors">
                  info@autognomo.es
                </a>
              </li>
              <li className="flex items-center gap-3">
                <MapPin size={18} className="text-gnomo-green" />
                Zona Rural, España
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-10 border-t border-slate-800 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-slate-500 font-medium">
          <p>© 2026 AutoGnomo.es - Todos los derechos reservados.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-white transition-colors">Privacidad</a>
            <a href="#" className="hover:text-white transition-colors">Términos</a>
            <a href="#" className="hover:text-white transition-colors">Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  );
};
