import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  User, 
  Mail, 
  Lock, 
  Phone, 
  MapPin, 
  ArrowRight, 
  Loader2, 
  CheckCircle2, 
  ChevronLeft, 
  XCircle
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { UserProfile } from '../types';
import { cn } from '../lib/utils';

export const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // 1. Registro en Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: name,
          }
        }
      });

      if (authError) throw authError;

      if (authData.user) {
        // 2. Preparar el perfil para la tabla 'users'
        const profile: UserProfile = {
          uid: authData.user.id,
          name,
          email,
          role: 'client', // Por defecto todos son clientes
          address,
          phone,
          loyaltyPoints: 0,
          referralCode: `GNOMO-${authData.user.id.slice(0, 4).toUpperCase()}`,
          preferences: {
            notificationSettings: true
          }
        };

        // 3. Insertar en la base de datos pública
        const { error: profileError } = await supabase
          .from('users')
          .insert([profile]);

        if (profileError) throw profileError;

        setSuccess(true);
        
        // Redirección tras 2 segundos de éxito
        setTimeout(() => {
          // Si es un registro nuevo, lo mandamos al catálogo para que empiece a comprar
          navigate('/catalogo');
        }, 2000);
      }
    } catch (err: any) {
      console.error("Error en el registro:", err);
      setError(err.message || "Ocurrió un error inesperado");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-32 pb-20 min-h-screen bg-slate-50 flex items-center justify-center px-4 relative overflow-hidden">
      {/* Elementos decorativos de fondo */}
      <div className="absolute top-0 left-0 w-full h-64 bg-gradient-to-b from-emerald-100/50 to-transparent -z-10" />
      <div className="absolute -top-24 -right-24 w-96 h-96 bg-emerald-200/20 rounded-full blur-3xl -z-10" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-xl bg-white rounded-[3.5rem] p-8 md:p-12 shadow-2xl shadow-emerald-950/5 border border-slate-100 relative z-10"
      >
        {/* Botón Volver */}
        <Link to="/" className="inline-flex items-center gap-2 text-slate-400 hover:text-emerald-600 transition-colors mb-8 font-bold text-sm">
          <ChevronLeft size={16} /> Volver al inicio
        </Link>

        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-emerald-600 rounded-[2rem] flex items-center justify-center text-white mx-auto mb-6 shadow-xl shadow-emerald-200 rotate-3">
            <User size={40} />
          </div>
          <h1 className="text-4xl font-black text-slate-900 mb-3 tracking-tight">Crea tu cuenta</h1>
          <p className="text-slate-500 font-medium">Únete a la revolución del suministro rural.</p>
        </div>

        <AnimatePresence mode="wait">
          {success ? (
            <motion.div 
              key="success"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="py-12 text-center"
            >
              <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 mx-auto mb-8">
                <CheckCircle2 size={56} className="animate-bounce" />
              </div>
              <h3 className="text-3xl font-black text-slate-900 mb-3">¡Bienvenido a bordo!</h3>
              <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Preparando tu despensa gnomo...</p>
            </motion.div>
          ) : (
            <motion.form 
              key="form"
              onSubmit={handleRegister} 
              className="space-y-5"
            >
              {error && (
                <div className="p-4 bg-red-50 border border-red-100 text-red-600 rounded-2xl text-sm font-bold flex items-center gap-3">
                  <XCircle size={18} /> {error}
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-2">Nombre Completo</label>
                  <div className="relative">
                    <User className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
                    <input 
                      required
                      type="text" 
                      placeholder="Ej. Juan Pérez"
                      className="w-full bg-slate-50 border border-slate-100 rounded-[1.5rem] py-4 pl-14 pr-6 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all font-bold text-slate-700"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-2">Teléfono móvil</label>
                  <div className="relative">
                    <Phone className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
                    <input 
                      required
                      type="tel" 
                      placeholder="600 000 000"
                      className="w-full bg-slate-50 border border-slate-100 rounded-[1.5rem] py-4 pl-14 pr-6 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all font-bold text-slate-700"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-2">Correo Electrónico</label>
                <div className="relative">
                  <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
                  <input 
                    required
                    type="email" 
                    placeholder="tu@email.com"
                    className="w-full bg-slate-50 border border-slate-100 rounded-[1.5rem] py-4 pl-14 pr-6 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all font-bold text-slate-700"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-2">Contraseña Segura</label>
                <div className="relative">
                  <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
                  <input 
                    required
                    type="password" 
                    placeholder="Mínimo 6 caracteres"
                    className="w-full bg-slate-50 border border-slate-100 rounded-[1.5rem] py-4 pl-14 pr-6 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all font-bold text-slate-700"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-2">Dirección Rural de Entrega</label>
                <div className="relative">
                  <MapPin className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
                  <input 
                    required
                    type="text" 
                    placeholder="Calle, número, pueblo o coordenadas"
                    className="w-full bg-slate-50 border border-slate-100 rounded-[1.5rem] py-4 pl-14 pr-6 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all font-bold text-slate-700"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                  />
                </div>
              </div>

              <button 
                disabled={loading}
                className="w-full bg-emerald-600 text-white py-5 rounded-[2rem] font-black text-lg hover:bg-slate-900 transition-all shadow-xl shadow-emerald-200 disabled:opacity-50 flex items-center justify-center gap-3 group mt-4"
              >
                {loading ? <Loader2 className="animate-spin" /> : (
                  <>
                    Crear mi cuenta 
                    <ArrowRight size={22} className="group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>

              <p className="text-center text-sm font-bold text-slate-400 pt-4">
                ¿Ya eres parte de la familia? <Link to="/login" className="text-emerald-600 hover:underline">Inicia sesión aquí</Link>
              </p>
            </motion.form>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};