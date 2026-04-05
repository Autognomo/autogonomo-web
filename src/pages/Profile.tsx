import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  User, Package, Gift, Settings, Users, CheckCircle2, Clock, ChevronRight,
  Share2, Copy, Check, Truck, MessageCircle, Mail, Download, Briefcase, MapPin, ClipboardList, Hammer
} from 'lucide-react';
import { useAuth } from '../AuthContext';
import { supabase } from '../lib/supabase';
import { Order, ServiceRequest } from '../types';
import { cn } from '../lib/utils';
import { generateReceiptPDF } from '../lib/receipt';

export const Profile = () => {
  const { user, profile } = useAuth();
  const [activeTab, setActiveTab] = useState<'orders' | 'loyalty' | 'referrals' | 'settings' | 'work-panel'>('loyalty');
  const [orders, setOrders] = useState<Order[]>([]);
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [assignedOrders, setAssignedOrders] = useState<Order[]>([]);
  const [assignedRequests, setAssignedRequests] = useState<ServiceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  // Determinar si el usuario es Staff o Admin
  const isStaff = profile?.role && ['delivery', 'buyer', 'handyman', 'admin'].includes(profile.role);

  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      setLoading(true);
      try {
        // 1. Pedidos del Cliente
        const { data: oData } = await supabase.from('orders').select('*').eq('userId', user.id).order('createdAt', { ascending: false });
        if (oData) setOrders(oData as Order[]);

        // 2. Solicitudes del Cliente
        const { data: rData } = await supabase.from('requests').select('*').eq('userId', user.id).order('createdAt', { ascending: false });
        if (rData) setRequests(rData as ServiceRequest[]);

        // 3. Tareas Asignadas (Si es Staff)
        if (isStaff) {
          if (profile?.role === 'delivery' || profile?.role === 'admin') {
            const { data } = await supabase.from('orders').select('*').eq('assignedDeliveryId', user.id).neq('status', 'delivered');
            if (data) setAssignedOrders(data as Order[]);
          }
          if (profile?.role === 'handyman' || profile?.role === 'admin') {
            const { data } = await supabase.from('requests').select('*').eq('assignedHandymanId', user.id).neq('status', 'completed');
            if (data) setAssignedRequests(data as ServiceRequest[]);
          }
        }
      } catch (error) {
        console.error("Error al cargar datos del perfil:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user?.id, profile?.role]);

  // Acción: Copiar Código de Referido
  const copyReferralCode = () => {
    if (profile?.referralCode) {
      navigator.clipboard.writeText(profile.referralCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (!user) return <div className="pt-40 text-center font-bold">Inicia sesión para acceder.</div>;

  // Lógica de Fidelidad (Límites: 10, 20, 30)
  const loyaltyMilestones = [10, 20, 30];
  const currentPoints = profile?.loyaltyPoints || 0;
  const progress = Math.min((currentPoints / 30) * 100, 100);

  return (
    <div className="pt-32 pb-20 bg-slate-50 min-h-screen font-sans">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid lg:grid-cols-4 gap-8">
          
          {/* Sidebar de Navegación */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm sticky top-32">
              <div className="flex flex-col items-center text-center mb-8">
                <div className="w-20 h-20 bg-emerald-600 rounded-3xl flex items-center justify-center text-white shadow-lg mb-4">
                  <User size={40} />
                </div>
                <h2 className="text-xl font-black text-slate-900">{profile?.name || 'Usuario'}</h2>
                <span className="mt-2 px-4 py-1 bg-emerald-100 text-emerald-700 rounded-full text-[10px] font-black uppercase tracking-widest">
                  {profile?.role}
                </span>
              </div>

              <nav className="space-y-2">
                {[
                  { id: 'loyalty', label: 'Fidelidad', icon: Gift, show: true },
                  { id: 'orders', label: 'Historial', icon: Package, show: true },
                  { id: 'work-panel', label: 'Panel Trabajo', icon: Briefcase, show: isStaff },
                  { id: 'referrals', label: 'Referidos', icon: Users, show: true },
                  { id: 'settings', label: 'Ajustes', icon: Settings, show: true },
                ].filter(tab => tab.show).map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={cn(
                      "w-full flex items-center gap-3 px-6 py-4 rounded-2xl font-bold transition-all",
                      activeTab === tab.id ? "bg-emerald-600 text-white shadow-lg shadow-emerald-200" : "text-slate-600 hover:bg-slate-50"
                    )}
                  >
                    <tab.icon size={20} /> {tab.label}
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* Contenido Principal */}
          <div className="lg:col-span-3">
            <AnimatePresence mode="wait">
              
              {/* TAB: FIDELIDAD (10, 20, 30) */}
              {activeTab === 'loyalty' && (
                <motion.div key="loyalty" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="space-y-8">
                  <div className="bg-white rounded-[3rem] p-10 border border-slate-100 shadow-sm relative overflow-hidden">
                    <div className="flex justify-between items-end mb-8 relative z-10">
                      <div>
                        <h3 className="text-3xl font-black text-slate-900 mb-2">Mis Puntos</h3>
                        <p className="text-slate-500">Cada servicio completado suma 1 punto.</p>
                      </div>
                      <div className="text-right">
                        <p className="text-5xl font-black text-orange-500">{currentPoints}</p>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Puntos</p>
                      </div>
                    </div>

                    <div className="h-4 bg-slate-100 rounded-full overflow-hidden mb-12">
                      <motion.div initial={{ width: 0 }} animate={{ width: `${progress}%` }} className="h-full bg-emerald-500" />
                    </div>

                    <div className="grid sm:grid-cols-3 gap-6">
                      {loyaltyMilestones.map((m, idx) => (
                        <div key={m} className={cn("p-6 rounded-3xl border-2 transition-all", currentPoints >= m ? "bg-emerald-50 border-emerald-200 shadow-sm" : "bg-slate-50 border-slate-100 opacity-60")}>
                          <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center mb-4", currentPoints >= m ? "bg-emerald-600 text-white shadow-md" : "bg-slate-200 text-slate-400")}>
                            <Gift size={24} />
                          </div>
                          <h4 className="font-black text-slate-900 mb-1">{m} Servicios</h4>
                          <p className="text-xs text-slate-500">{idx === 0 ? 'Envío Gratis' : idx === 1 ? '15% Descuento' : 'Regalo Premium'}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* TAB: HISTORIAL (PEDIDOS Y RECADOS) */}
              {activeTab === 'orders' && (
                <motion.div key="orders" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                  <h3 className="text-2xl font-black text-slate-900 mb-6">Actividad Reciente</h3>
                  {orders.length === 0 && requests.length === 0 ? (
                    <div className="bg-white p-20 rounded-[3rem] text-center border-2 border-dashed border-slate-100 text-slate-400 font-bold italic">
                      No hay actividad registrada todavía.
                    </div>
                  ) : (
                    <>
                      {orders.map(order => (
                        <div key={order.id} className="bg-white p-6 rounded-[2rem] border border-slate-100 flex items-center justify-between hover:shadow-md transition-shadow">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400"><Package /></div>
                            <div>
                              <p className="font-black text-slate-900">Pedido #{order.id.slice(-4)}</p>
                              <p className="text-xs text-slate-400 font-bold">{new Date(order.createdAt).toLocaleDateString()} • {order.total.toFixed(2)}€</p>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <button onClick={() => generateReceiptPDF(order)} className="p-3 bg-slate-50 rounded-xl hover:bg-emerald-600 hover:text-white transition-colors" title="Descargar Recibo"><Download size={18} /></button>
                          </div>
                        </div>
                      ))}
                      {requests.map(req => (
                        <div key={req.id} className="bg-white p-6 rounded-[2rem] border border-slate-100 flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center text-orange-500"><Truck /></div>
                            <div>
                              <p className="font-black text-slate-900">{req.type}</p>
                              <p className="text-xs text-slate-400 font-bold">{req.status.toUpperCase()} • {new Date(req.createdAt).toLocaleDateString()}</p>
                            </div>
                          </div>
                          <button className="p-3 bg-slate-50 rounded-xl hover:bg-orange-500 hover:text-white transition-colors"><ChevronRight size={18} /></button>
                        </div>
                      ))}
                    </>
                  )}
                </motion.div>
              )}

              {/* TAB: PANEL DE TRABAJO (ACCIONES DE STAFF) */}
              {activeTab === 'work-panel' && (
                <motion.div key="work" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
                  <div className="bg-white rounded-[3rem] p-10 border border-slate-100 shadow-sm">
                    <div className="flex items-center gap-4 mb-8">
                      <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center"><Briefcase /></div>
                      <h3 className="text-2xl font-black text-slate-900">Tareas Pendientes</h3>
                    </div>
                    <div className="space-y-4">
                      {assignedOrders.length === 0 && assignedRequests.length === 0 && (
                        <p className="text-slate-400 font-medium italic">No tienes tareas asignadas en este momento.</p>
                      )}
                      {assignedOrders.map(order => (
                        <div key={order.id} className="p-6 bg-emerald-50 rounded-[2rem] border border-emerald-100 flex justify-between items-center group">
                          <div>
                            <p className="font-black text-emerald-900">ENTREGA: #{order.id.slice(-4)}</p>
                            <p className="text-xs text-emerald-700 font-medium">{order.address}</p>
                          </div>
                          <span className="px-4 py-1.5 bg-white text-emerald-600 rounded-full text-[10px] font-black uppercase shadow-sm">Pendiente</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* TAB: REFERIDOS (COMPARTIR CÓDIGO) */}
              {activeTab === 'referrals' && (
                <motion.div key="referrals" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white rounded-[3rem] p-10 shadow-sm border border-slate-100">
                  <h3 className="text-3xl font-black text-slate-900 mb-6">Invita y Gana</h3>
                  <p className="text-slate-500 mb-8 leading-relaxed">Comparte tu código personal. Cuando tus amigos realicen su primer servicio, recibiréis una sorpresa.</p>
                  <div className="bg-slate-50 p-6 rounded-[2.5rem] flex items-center justify-between border border-slate-100">
                    <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Tu código exclusivo</p>
                      <p className="text-2xl font-black text-slate-900 tracking-wider">{profile?.referralCode || 'GNOMO-2026'}</p>
                    </div>
                    <button 
                      onClick={copyReferralCode} 
                      className={cn("flex items-center gap-2 px-8 py-4 rounded-2xl font-black transition-all shadow-md", copied ? "bg-emerald-600 text-white" : "bg-white text-slate-900 hover:border-emerald-500 border border-transparent")}
                    >
                      {copied ? <Check size={18} /> : <Copy size={18} />}
                      {copied ? '¡Copiado!' : 'Copiar'}
                    </button>
                  </div>
                </motion.div>
              )}

              {/* TAB: AJUSTES (FORMULARIO) */}
              {activeTab === 'settings' && (
                <motion.div key="settings" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="bg-white rounded-[3rem] p-10 border border-slate-100 shadow-sm space-y-8">
                  <h3 className="text-3xl font-black text-slate-900">Ajustes de Perfil</h3>
                  <div className="grid md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-4">Dirección Habitual</label>
                      <input type="text" defaultValue={profile?.address} className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-5 outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all font-bold text-slate-700" placeholder="Calle, número..." />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-4">Teléfono Móvil</label>
                      <input type="text" defaultValue={profile?.phone} className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-5 outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all font-bold text-slate-700" placeholder="+34 600 000 000" />
                    </div>
                  </div>
                  <div className="p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100 flex items-center justify-between group">
                    <div>
                      <h4 className="font-black text-slate-900 mb-1">Notificaciones Push</h4>
                      <p className="text-sm text-slate-500 font-medium">Avisarme cuando cambie el estado de mi pedido.</p>
                    </div>
                    <div className={cn("w-14 h-7 rounded-full relative cursor-pointer transition-colors shadow-inner", profile?.preferences?.notificationSettings ? "bg-emerald-500" : "bg-slate-300")}>
                      <div className={cn("absolute top-1 w-5 h-5 bg-white rounded-full shadow-md transition-all", profile?.preferences?.notificationSettings ? "right-1" : "left-1")} />
                    </div>
                  </div>
                  <button className="w-full bg-slate-900 text-white py-5 rounded-[2rem] font-black hover:bg-emerald-600 transition-all shadow-xl active:scale-[0.98]">
                    Actualizar Información
                  </button>
                </motion.div>
              )}

            </AnimatePresence>
          </div>
        </div>
      </div>
   {/* ... después del cierre del </nav> ... */}

<div className="pt-8 mt-4 border-t border-slate-100 space-y-4">
  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-6 mb-2">
    Soporte AutoGnomo
  </p>
  
  {/* Botón WhatsApp */}
  <a 
    href="https://wa.me/34686796787" 
    target="_blank" 
    rel="noopener noreferrer"
    className="flex items-center gap-3 px-6 py-4 rounded-2xl font-bold text-slate-600 hover:bg-emerald-50 hover:text-emerald-600 transition-all group"
  >
    <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center group-hover:bg-white group-hover:shadow-sm transition-all">
      <MessageCircle size={20} className="text-emerald-500" />
    </div>
    <div className="flex flex-col">
      <span className="text-sm">WhatsApp</span>
      <span className="text-[10px] text-slate-400">Respuesta rápida</span>
    </div>
  </a>

  {/* Botón Email */}
  <a 
    href="mailto:visiondigitalsas@gmail.com"
    className="flex items-center gap-3 px-6 py-4 rounded-2xl font-bold text-slate-600 hover:bg-blue-50 hover:text-blue-600 transition-all group"
  >
    <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center group-hover:bg-white group-hover:shadow-sm transition-all">
      <Mail size={20} className="text-blue-500" />
    </div>
    <div className="flex flex-col">
      <span className="text-sm">Email</span>
      <span className="text-[10px] text-slate-400">Consultas formales</span>
    </div>
  </a>
</div>

{/* ... antes del cierre del último </div> del Sidebar ... */}</div>
  );
};