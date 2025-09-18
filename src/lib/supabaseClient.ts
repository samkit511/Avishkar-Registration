import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// For development: use dummy values if env vars are not set
const finalUrl = supabaseUrl && supabaseUrl !== 'YOUR_SUPABASE_URL' ? supabaseUrl : 'https://dummy.supabase.co'
const finalKey = supabaseAnonKey && supabaseAnonKey !== 'YOUR_SUPABASE_ANON_KEY' ? supabaseAnonKey : 'dummy-key'

if (!supabaseUrl || supabaseUrl === 'YOUR_SUPABASE_URL') {
  console.warn('Supabase is not configured. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file for full functionality.')
}

export const supabase = createClient(finalUrl, finalKey)
