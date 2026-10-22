import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const rawUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const rawAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

// Treat blank strings (e.g. a fresh .env from .env.example) as missing.
const url = rawUrl?.trim() || undefined;
const anonKey = rawAnonKey?.trim() || undefined;

if (!url || !anonKey) {
  console.error(
    "[supabaseClient] Missing configuration. Copy .env.example to .env and fill in " +
      "VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY, then restart the dev server.",
  );
}

/** Read-only public client. All Phase 2 queries go through this instance. */
export const supabase: SupabaseClient = createClient(
  url || "http://localhost:54321",
  anonKey || "missing-anon-key",
);
