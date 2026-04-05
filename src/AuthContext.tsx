import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from './lib/supabase';
import { UserProfile } from './types';
import { User } from '@supabase/supabase-js';

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  isAdmin: boolean;
  isStaff: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  loading: true,
  isAdmin: false,
  isStaff: false,
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // --- 👑 BYPASS TOTAL DE ADMINISTRADOR ---
  // IMPORTANTE: Sustituye 'tu-email@gmail.com' por tu correo real de administrador.
  const MY_ADMIN_EMAIL = 'info@autognomo.es'; 

  const isAdmin = user?.email === MY_ADMIN_EMAIL || profile?.role?.toLowerCase() === 'admin';
  const isStaff = isAdmin || ['delivery', 'buyer', 'handyman', 'operator'].includes(profile?.role?.toLowerCase() || '');

  const fetchProfile = async (userId: string, userEmail?: string) => {
    // SALIDA DE EMERGENCIA: Si el email coincide, desbloqueamos la UI de inmediato
    if (userEmail === MY_ADMIN_EMAIL) {
      console.log("🚀 Acceso Admin garantizado por Email. Desbloqueando UI...");
      setLoading(false);
    }

    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('uid', userId)
        .maybeSingle();

      if (error) throw error;
      if (data) setProfile(data as UserProfile);

    } catch (error: any) {
      console.error("❌ Error de sincronización:", error.message);
    } finally {
      // Pase lo que pase con la DB, terminamos de cargar para no bloquear al usuario
      setLoading(false);
    }
  };

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        const currentUser = session?.user ?? null;
        setUser(currentUser);

        if (currentUser) {
          await fetchProfile(currentUser.id, currentUser.email);
        } else {
          setLoading(false);
        }
      } catch (error) {
        setLoading(false);
      }
    };

    initializeAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      
      if (currentUser && (event === 'SIGNED_IN' || event === 'INITIAL_SESSION')) {
        await fetchProfile(currentUser.id, currentUser.email);
      } else if (event === 'SIGNED_OUT' || event === 'USER_UPDATED') {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{ user, profile, loading, isAdmin, isStaff }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);