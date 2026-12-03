import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// When the env vars are missing the app keeps working with localStorage only.
export const supabase = url && anonKey ? createClient(url, anonKey) : null;
export const isSupabaseEnabled = Boolean(supabase);
