import "server-only";
import { createClient } from "@supabase/supabase-js";

/**
 * Server-side Supabase client. Uses the anon/publishable key intentionally
 * (no service-role key is provisioned for this project) — the `leads` table
 * has row-level security enabled with a single INSERT-only policy for the
 * anon role, so this key can create new lead rows but can never read,
 * update, or delete any row, even though it lives in NEXT_PUBLIC_* env vars.
 */
export function getSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY env vars."
    );
  }

  return createClient(url, key, {
    auth: { persistSession: false },
  });
}
