import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let cachedClient: SupabaseClient | null = null;

function getEnv(name: "VITE_SUPABASE_URL" | "VITE_SUPABASE_ANON_KEY"): string {
  const value = import.meta.env[name]?.trim();
  if (!value) {
    const message = `Missing Supabase environment variable: ${name}. Paste VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY into .env.`;
    console.error(message);
    throw new Error(message);
  }
  return value;
}

export function getSupabaseClient(): SupabaseClient {
  if (cachedClient) return cachedClient;

  cachedClient = createClient(getEnv("VITE_SUPABASE_URL"), getEnv("VITE_SUPABASE_ANON_KEY"));
  return cachedClient;
}
