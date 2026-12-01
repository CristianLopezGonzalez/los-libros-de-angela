import { createClient } from "@supabase/supabase-js"

import type { Database } from "@/lib/database.types"

/**
 * Cliente de Supabase. La URL y la clave pública vienen de `.env.local` (no se sube a git).
 * La clave pública es segura en el navegador: lo que cada uno puede ver lo deciden las reglas (RLS) de la base de datos.
 */
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined

if (!url || !key) {
  throw new Error("Faltan VITE_SUPABASE_URL y VITE_SUPABASE_PUBLISHABLE_KEY en .env.local")
}

/** Tipos generados con `npx supabase gen types typescript --remote --schema public > src/lib/database.types.ts`. */
export const supabase = createClient<Database>(url, key, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    // Los enlaces de los correos (confirmar cuenta, cambiar contraseña) traen la sesión en la URL.
    detectSessionInUrl: true,
    flowType: "pkce",
  },
})
