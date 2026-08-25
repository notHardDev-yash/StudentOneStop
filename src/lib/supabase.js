import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);
export const supabase = isSupabaseConfigured ? createClient(supabaseUrl, supabaseAnonKey) : null;

export function requireSupabase() {
  if (!supabase) throw new Error("Supabase configure nahi hua. .env mein VITE_SUPABASE_URL aur VITE_SUPABASE_ANON_KEY add karein.");
  return supabase;
}

export async function getProfile(user) {
  const { data, error } = await requireSupabase().from("profiles").select("*").eq("id", user.id).single();
  if (error) throw error;
  return { id: user.id, email: user.email, name: data.full_name || user.user_metadata?.full_name || user.email, role: data.role, age: data.age || "", college: data.college || "", year: data.year || "" };
}
