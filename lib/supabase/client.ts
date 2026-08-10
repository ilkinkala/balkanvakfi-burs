// Browser Supabase client (cookie-based session via @supabase/ssr).
// Same project as the mobile app: tyleqxjpnvvrxbhsoqic. Anon key is safe to
// ship — RLS enforces all access.
import { createBrowserClient } from '@supabase/ssr';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export function createClient() {
  return createBrowserClient(url, anon);
}
