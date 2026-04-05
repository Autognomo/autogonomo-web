import React from 'react';
import { motion } from 'motion/react';
import { Shield, Scale, FileText, Lock } from 'lucide-react';

export const Legal = () => {
  return (
    <div className="pt-32 pb-20 min-h-screen bg-slate-50/50">
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-black text-slate-900 mb-4">Información Legal</h1>
          <p className="text-slate-500">Cumplimiento normativo y protección de datos según la legislación española.</p>
        </div>

        <div className="space-y-12">
          <section className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600">
                <FileText size={24} />
              </div>
              <h2 className="text-2xl font-bold text-slate-900">Aviso Legal</h2>
            </div>
            <div className="prose prose-slate max-w-none text-slate-600 leading-relaxed space-y-4">
              <p>En cumplimiento del artículo 10 de la Ley 34/2002, de 11 de julio, de Servicios de la Sociedad de la Información y Comercio Electrónico (LSSICE), se exponen los siguientes datos identificativos:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li><strong>Titular:</strong> AutoGnomo Soluciones Rurales S.L.</li>
                <li><strong>NIF:</strong> B-12345678</li>
                <li><strong>Domicilio:</strong> Calle Real 1, 28000 Madrid</li>
                <li><strong>Email:</strong> legal@autognomo.es</li>
                <li><strong>Inscripción:</strong> Registro Mercantil de Madrid, Tomo 1234, Folio 56, Hoja M-78910.</li>
              </ul>
            </div>
          </section>

          <section className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center text-emerald-600">
                <Shield size={24} />
              </div>
              <h2 className="text-2xl font-bold text-slate-900">Política de Privacidad</h2>
            </div>
            <div className="prose prose-slate max-w-none text-slate-600 leading-relaxed space-y-4">
              <p>De acuerdo con el Reglamento (UE) 2016/679 (RGPD) y la Ley Orgánica 3/2018 (LOPDGDD), informamos que sus datos serán tratados por AutoGnomo para la gestión de sus pedidos y servicios.</p>
              <h4 className="font-bold text-slate-900">Finalidad del tratamiento</h4>
              <p>Gestionar la relación comercial, el envío de productos y la prestación de servicios de recados solicitados.</p>
              <h4 className="font-bold text-slate-900">Sus derechos</h4>
              <p>Puede ejercer sus derechos de acceso, rectificación, supresión y portabilidad enviando un correo a legal@autognomo.es.</p>
            </div>
          </section>

          <section className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 bg-amber-100 rounded-2xl flex items-center justify-center text-amber-600">
                <Scale size={24} />
              </div>
              <h2 className="text-2xl font-bold text-slate-900">Términos y Condiciones</h2>
            </div>
            <div className="prose prose-slate max-w-none text-slate-600 leading-relaxed space-y-4">
              <p>Las presentes condiciones regulan el uso de la plataforma AutoGnomo y la contratación de sus servicios de compra delegada y logística rural.</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Los precios mostrados incluyen el IVA correspondiente.</li>
                <li>El servicio de gestión de compra tiene una tarifa fija por pedido.</li>
                <li>Las entregas se realizarán en los días y franjas horarias establecidas para cada zona rural.</li>
              </ul>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
