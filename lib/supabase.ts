import { createClient } from "@supabase/supabase-js";

// ──────────────────────────────────────────────
// Client PUBLIC (anon key) — safe côté client
// Utilisé pour les lectures publiques (API /api/videos)
// ──────────────────────────────────────────────
export function getPublicClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}

// ──────────────────────────────────────────────
// Client ADMIN (service role key) — SERVEUR ONLY
// Utilisé pour upload / delete / insert dans le panel admin
// ──────────────────────────────────────────────
export function getAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}