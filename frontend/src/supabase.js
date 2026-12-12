import { createClient } from '@supabase/supabase-js'

const env = import.meta.env ?? {}
const supabaseUrl = env.VITE_SUPABASE_URL?.trim()
const publishableKey = env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()

export const supabaseConfigError = !supabaseUrl || !publishableKey
  ? 'Configura VITE_SUPABASE_URL y VITE_SUPABASE_PUBLISHABLE_KEY (.env de la raíz en local, Environment Variables en Vercel).'
  : (() => {
      try {
        const url = new URL(supabaseUrl)
        return ['http:', 'https:'].includes(url.protocol) ? '' : 'La URL de Supabase debe usar HTTP o HTTPS.'
      } catch {
        return 'La URL de Supabase no tiene un formato válido.'
      }
    })()

export const supabase = supabaseConfigError ? null : createClient(supabaseUrl, publishableKey)
