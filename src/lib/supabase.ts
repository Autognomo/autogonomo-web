import { createClient } from '@supabase/supabase-js'

// Accedemos a las variables de Vite
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Verificación en consola (solo para desarrollo)
if (!supabaseUrl || !supabaseKey) {
    console.error("⚠️ Error: Credenciales de Supabase no encontradas. Verifica tu archivo .env");
}

export const supabase = createClient(supabaseUrl, supabaseKey)