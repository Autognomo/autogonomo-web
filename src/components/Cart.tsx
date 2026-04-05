import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, X, Trash2, Plus, Minus, ArrowRight, CheckCircle2, ShoppingBasket, Smartphone, CreditCard, Loader2 } from 'lucide-react';
import { useCart } from '../CartContext';
import { cn } from '../lib/utils';
import { useAuth } from '../AuthContext';
import { supabase } from '../lib/supabase';
import { calculateDistanceFromSalamanca, calculateDeliveryFee } from '../lib/distance';
import { HomeSettings } from '../types';

export const Cart = ({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) => {
  const { items, removeFromCart, updateQuantity, total, clearCart } = useCart();
  const { user, profile } = useAuth();
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [address, setAddress] = useState(profile?.address || '');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'bizum'>('card');
  const [deliveryFee, setDeliveryFee] = useState(0);
  const [taxAmount, setTaxAmount] = useState(0);
  const [settings, setSettings] = useState<HomeSettings | null>(null);
  const [calculatingDistance, setCalculatingDistance] = useState(false);

  // --- CARGA DE CONFIGURACIÓN ---
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const { data } = await supabase.from('settings').select('*').eq('id', 'home').maybeSingle();
        if (data) setSettings(data as HomeSettings);
      } catch (error) {
        console.error("Error cargando configuración:", error);
      }
    };
    fetchSettings();
  }, []);

  // --- CÁLCULO DE ENVÍO ÚNICO E IMPUESTOS ---
  useEffect(() => {
    const updateFees = async () => {
      // Si no hay dirección o productos, reseteamos valores
      if (!address || !settings || items.length === 0) {
        setDeliveryFee(0);
        setTaxAmount(0);
        return;
      }
      
      setCalculatingDistance(true);
      try {
        // Cálculo basado en la ubicación, UN SOLO cargo por pedido
        const distance = await calculateDistanceFromSalamanca(address);
        const fee = calculateDeliveryFee(distance, settings.deliveryBaseFee, settings.deliveryKmFee);
        setDeliveryFee(fee);
        
        if (settings.showTax && settings.taxPercentage) {
          // Impuesto discriminado sobre la suma de productos y envío
          setTaxAmount((total + fee) * (settings.taxPercentage / 100));
        } else {
          setTaxAmount(0);
        }
      } catch (error) {
        console.error("Error calculando tasas de entrega:", error);
      } finally {
        setCalculatingDistance(false);
      }
    };
    
    const timer = setTimeout(updateFees, 800); // Debounce para evitar sobrecarga
    return () => clearTimeout(timer);
  }, [address, settings, total, items.length]);

  const finalTotal = total + deliveryFee + taxAmount;

  // --- PROCESO DE COMPRA ---
  const handleCheckout = async () => {
    if (!user) return alert("Inicia sesión para completar tu compra.");
    if (!address) return alert("Por favor, introduce una dirección de entrega.");

    setIsCheckingOut(true);
    try {
      const orderData = {
        userId: user.id,
        userName: profile?.name || 'Cliente Gnomo',
        products: items,
        subtotal: total,           // Coincide con columna "subtotal"
        deliveryFee: deliveryFee,   // Coincide con columna "deliveryFee"
        taxAmount: taxAmount,       // Coincide con columna "taxAmount"
        total: finalTotal,          // Coincide con columna "total"
        status: 'pending',
        address,
        paymentMethod,
        createdAt: new Date().toISOString(),
        deliveryDate: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Coincide con columna "deliveryDate"
      };

      const { error } = await supabase.from('orders').insert([orderData]);
      
      if (error) throw error;
      
      if (paymentMethod === 'bizum') {
        const message = `Hola AutoGnomo, nuevo pedido Bizum. Total: ${finalTotal.toFixed(2)}€. Dir: ${address}`;
        window.open(`https://wa.me/34686796787?text=${encodeURIComponent(message)}`, '_blank');
      }

      setIsSuccess(true);
      clearCart();
    } catch (error: any) {
      console.error("Error en checkout:", error);
      alert(`Error al procesar el pedido: ${error.message || 'Inténtalo de nuevo'}`);
    } finally {
      setIsCheckingOut(false); // Siempre liberamos el estado de carga
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[60]" />
          <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} className="fixed top-0 right-0 bottom-0 w-full max-w-md bg-white z-[70] shadow-2xl flex flex-col">
             
             {/* Cabecera */}
             <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                   <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center text-emerald-600"><ShoppingCart size={22} /></div>
                   <h2 className="text-xl font-bold text-slate-900">Tu Carrito</h2>
                </div>
                <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors"><X size={24} className="text-slate-400" /></button>
             </div>
             
             {/* Lista de productos */}
             <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {isSuccess ? (
                   <div className="h-full flex flex-col items-center justify-center text-center p-8">
                      <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 mb-8 shadow-xl shadow-emerald-100"><CheckCircle2 size={56} /></div>
                      <h3 className="text-3xl font-black text-slate-900 mb-4">¡Pedido realizado!</h3>
                      <button onClick={() => { setIsSuccess(false); onClose(); }} className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-black shadow-lg hover:bg-emerald-700 transition-colors">Cerrar</button>
                   </div>
                ) : items.length > 0 ? (
                   items.map(item => (
                      <div key={item.id} className="flex gap-4 group">
                         <img src={item.image} className="w-20 h-20 rounded-2xl object-cover bg-slate-50" />
                         <div className="flex-1">
                            <div className="flex justify-between font-bold text-slate-900">
                               <span>{item.name}</span>
                               <button onClick={() => removeFromCart(item.id)} className="text-slate-300 hover:text-red-500 transition-colors"><Trash2 size={16}/></button>
                            </div>
                            <div className="flex justify-between mt-2 items-center">
                               <div className="flex gap-3 bg-slate-50 px-2 py-1 rounded-lg border border-slate-100">
                                  <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="hover:text-emerald-600 transition-colors"><Minus size={14} /></button>
                                  <span className="font-bold text-sm w-4 text-center">{item.quantity}</span>
                                  <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="hover:text-emerald-600 transition-colors"><Plus size={14} /></button>
                               </div>
                               <span className="font-bold text-slate-900">{(item.price * item.quantity).toFixed(2)}€</span>
                            </div>
                         </div>
                      </div>
                   ))
                ) : (
                   <div className="h-full flex flex-col items-center justify-center text-center opacity-40">
                      <ShoppingBasket size={64} className="mb-4 text-slate-300" />
                      <p className="font-medium text-slate-500">Carrito vacío</p>
                   </div>
                )}
             </div>

             {/* Resumen Discriminado y Checkout */}
             {items.length > 0 && !isSuccess && (
                <div className="p-6 bg-slate-50 border-t border-slate-100 space-y-4">
                   <div className="space-y-4">
                      {/* Métodos de Pago */}
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Método de Pago</label>
                        <div className="grid grid-cols-2 gap-3">
                          <button onClick={() => setPaymentMethod('card')} className={cn("flex items-center justify-center gap-2 p-3 rounded-xl border-2 transition-all font-bold text-sm", paymentMethod === 'card' ? "border-emerald-500 bg-emerald-50 text-emerald-600" : "border-slate-100 text-slate-400 hover:border-slate-200")}>
                            <CreditCard size={18} /> Tarjeta
                          </button>
                          <button onClick={() => setPaymentMethod('bizum')} className={cn("flex items-center justify-center gap-2 p-3 rounded-xl border-2 transition-all font-bold text-sm", paymentMethod === 'bizum' ? "border-emerald-500 bg-emerald-50 text-emerald-600" : "border-slate-100 text-slate-400 hover:border-slate-200")}>
                            <Smartphone size={18} /> Bizum
                          </button>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Dirección de entrega</label>
                        <div className="relative">
                          <input 
                              type="text" 
                              placeholder="Calle, número, pueblo..." 
                              className="w-full p-4 bg-white rounded-2xl border border-slate-200 text-sm font-bold focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                              value={address}
                              onChange={(e) => setAddress(e.target.value)}
                          />
                          {calculatingDistance && <Loader2 className="absolute right-4 top-4 animate-spin text-emerald-500" size={18} />}
                        </div>
                      </div>

                      {/* Desglose Discriminado */}
                      <div className="space-y-2 py-2 border-t border-slate-200/60">
                        <div className="flex justify-between text-sm">
                           <span className="text-slate-500">Subtotal productos</span>
                           <span className="font-bold text-slate-900">{total.toFixed(2)}€</span>
                        </div>
                        <div className="flex justify-between text-sm">
                           <span className="text-slate-500">Gastos de envío (Pedido)</span>
                           <span className="font-bold text-slate-900">{deliveryFee.toFixed(2)}€</span>
                        </div>
                        {settings?.showTax && (
                          <div className="flex justify-between text-sm">
                             <span className="text-slate-500">IVA ({settings.taxPercentage}%)</span>
                             <span className="font-bold text-slate-900">{taxAmount.toFixed(2)}€</span>
                          </div>
                        )}
                      </div>

                      <div className="flex justify-between items-center pt-2">
                         <span className="font-black text-slate-900">Total a pagar</span>
                         <span className="text-3xl font-black text-emerald-600">{finalTotal.toFixed(2)}€</span>
                      </div>

                      <button 
                         disabled={isCheckingOut || calculatingDistance}
                         onClick={handleCheckout}
                         className="w-full bg-emerald-600 text-white py-5 rounded-[2rem] font-black shadow-xl hover:bg-emerald-700 disabled:opacity-50 flex items-center justify-center gap-3 transition-all"
                      >
                         {isCheckingOut ? (
                           <><Loader2 className="animate-spin" /> Procesando...</>
                         ) : (
                           <>Confirmar Pedido <ArrowRight size={20} /></>
                         )}
                      </button>
                   </div>
                </div>
             )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};