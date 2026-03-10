import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_ANON_KEY;

if (!supabaseAnonKey || !supabaseUrl) {
  throw new Error("Anahtarların yok, lütfen ekle.");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
