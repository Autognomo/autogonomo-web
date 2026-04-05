import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Truck, Package, MapPin, Calendar, AlertCircle, Loader2, CheckCircle2, History, ShoppingBasket, Settings } from 'lucide-react';
import { useAuth } from '../AuthContext';
// Importamos Supabase
import { supabase } from '../lib/supabase';
import { ServiceRequest, Priority, RequestType } from '../types';
import { cn } from '../lib/utils';

export const Recados = () => {
  const { user, profile } = useAuth();
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Form state
  const [type, setType] = useState<RequestType>('recado');
  const [description, setDescription] = useState('');
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [date, setDate] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');

  // 1. Cargar historial de solicitudes desde Supabase
  const fetchRequests = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('requests')
        .select('*')
        .eq('userId', user.id) // En Supabase Auth es .id, no .uid
        .order('createdAt', { ascending: false });

      if (error) throw error;
      setRequests(data as any[]);
    } catch (error) {
      console.error("Error fetching requests from Supabase", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [user]);

  // 2. Enviar nueva solicitud a Supabase
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      alert("Inicia sesión para solicitar un recado.");
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await supabase
        .from('requests')
        .insert([{
          userId: user.id,
          userName: profile?.name || user.email,
          type,
          description,
          origin,
          destination,
          date,
          priority,
          status: 'pending'
        }]);

      if (error) throw error;
      
      setIsSuccess(true);
      setDescription('');
      setOrigin('');
      setDestination('');
      setDate('');
      
      // Refrescar la lista automáticamente
      fetchRequests();
      
      setTimeout(() => setIsSuccess(false), 5000);
    } catch (error) {
      console.error("Error submitting request to Supabase", error);
      alert("Error al enviar la solicitud.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const types = [
    { id: 'recado', label: 'Recado', icon: Truck },
    { id: 'encomienda', label: 'Encomienda', icon: Package },
    { id: 'recogida', label: 'Recogida', icon: MapPin },
    { id: 'gestion', label: 'Gestión', icon: Calendar },
    { id: 'lavanderia', label: 'Lavandería', icon: ShoppingBasket },
    { id: 'aseo', label: 'Aseo', icon: CheckCircle2 },
    { id: 'manitas', label: 'Manitas', icon: Settings },
  ];

  return (
    <div className="pt-32 pb-20 min-h-screen bg-slate-50/50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12">
          
          {/* Form Section */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-[3rem] p-8 shadow-xl shadow-slate-200/50 border border-slate-100"
          >
            <div className="mb-8">
              <h2 className="text-3xl font-black text-slate-900 mb-2 flex items-center gap-3">
                <Truck className="text-emerald-600" size={32} />
                Recados y Encomiendas
              </h2>
              <p className="text-slate-500">
                AutoGnomo se encarga como si estuvieras tú. Solicita cualquier gestión o transporte rural.
              </p>
            </div>

            {isSuccess ? (
              <div className="py-12 text-center">
                <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 mx-auto mb-6">
                  <CheckCircle2 size={48} />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-2">¡Solicitud enviada!</h3>
                <p className="text-slate-500 mb-8">Un gestor de AutoGnomo revisará tu solicitud pronto.</p>
                <button 
                  onClick={() => setIsSuccess(false)}
                  className="bg-emerald-600 text-white px-8 py-3 rounded-2xl font-bold hover:bg-emerald-700 transition-all"
                >
                  Nueva solicitud
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {types.map(t => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setType(t.id as RequestType)}
                      className={cn(
                        "flex flex-col items-center gap-2 p-4 rounded-2xl border transition-all",
                        type === t.id 
                          ? "bg-emerald-600 text-white border-emerald-600 shadow-lg shadow-emerald-100" 
                          : "bg-slate-50 text-slate-600 border-slate-100 hover:bg-white hover:border-emerald-200"
                      )}
                    >
                      <t.icon size={24} />
                      <span className="text-[10px] font-bold uppercase tracking-wider">{t.label}</span>
                    </button>
                  ))}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">Descripción del servicio</label>
                  <textarea 
                    required
                    placeholder="Ej: Recoger medicinas en la farmacia..."
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 min-h-[120px] focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <input 
                    type="text" placeholder="Origen"
                    className="bg-slate-50 border border-slate-100 rounded-2xl p-4 focus:ring-2 focus:ring-emerald-500/20 outline-none"
                    value={origin} onChange={(e) => setOrigin(e.target.value)}
                  />
                  <input 
                    type="text" placeholder="Destino"
                    className="bg-slate-50 border border-slate-100 rounded-2xl p-4 focus:ring-2 focus:ring-emerald-500/20 outline-none"
                    value={destination} onChange={(e) => setDestination(e.target.value)}
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <input 
                    required type="date"
                    className="bg-slate-50 border border-slate-100 rounded-2xl p-4 outline-none"
                    value={date} onChange={(e) => setDate(e.target.value)}
                  />
                  <select 
                    className="bg-slate-50 border border-slate-100 rounded-2xl p-4 outline-none"
                    value={priority} onChange={(e) => setPriority(e.target.value as Priority)}
                  >
                    <option value="low">Baja (Sin prisa)</option>
                    <option value="medium">Media (Normal)</option>
                    <option value="high">Alta (Urgente)</option>
                  </select>
                </div>

                <button 
                  disabled={isSubmitting}
                  className="w-full bg-emerald-600 text-white py-5 rounded-[2rem] font-black text-lg hover:bg-emerald-700 transition-all shadow-xl disabled:opacity-50 flex items-center justify-center gap-3"
                >
                  {isSubmitting ? <Loader2 className="animate-spin" /> : "Solicitar ahora"}
                </button>
              </form>
            )}
          </motion.div>

          {/* History Section */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <h3 className="text-2xl font-bold text-slate-900 flex items-center gap-3">
              <History className="text-slate-400" size={24} />
              Mis Solicitudes
            </h3>

            {loading ? (
              <div className="flex justify-center py-20">
                <Loader2 className="text-emerald-600 animate-spin" size={32} />
              </div>
            ) : requests.length > 0 ? (
              <div className="space-y-4">
                {requests.map(req => (
                  <div key={req.id} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-all">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-600">
                           {/* Icono dinámico según el tipo */}
                           {(() => {
                             const typeInfo = types.find(t => t.id === req.type);
                             const Icon = typeInfo?.icon || Truck;
                             return <Icon size={20} />;
                           })()}
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900 capitalize">{req.type}</h4>
                          <p className="text-[10px] text-slate-400 font-bold uppercase">
                            {new Date(req.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <span className={cn(
                        "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                        req.status === 'pending' ? "bg-amber-100 text-amber-700" :
                        req.status === 'completed' ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600"
                      )}>
                        {req.status}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 mb-4">{req.description}</p>
                    <div className="flex items-center gap-4 text-[10px] font-black text-slate-400 uppercase">
                      <div className="flex items-center gap-1"><Calendar size={14} /> {req.date}</div>
                      <div className="flex items-center gap-1"><AlertCircle size={14} /> {req.priority}</div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-white rounded-[3rem] border border-dashed border-slate-200">
                <p className="text-slate-400 font-medium italic">No hay solicitudes registradas.</p>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
};