// Canonical Cynify Supabase client (hand-written application infrastructure).
//
// All application code MUST import `supabase` from this module.
// Database typing comes from the canonical staging contract in ./database.types.
// The Lovable-generated `client.ts` / `types.ts` files are disposable artifacts
// that may be regenerated at any time and are NOT application sources of truth.

import { createClient } from '@supabase/supabase-js';
import type { Database } from './database.types';

// Public project URL + publishable (anon) key. Safe to ship in client bundles.
// Literal fallbacks keep the bundle from throwing at module init when the build
// environment does not inline the VITE_* variables — that would blank the site.
const FALLBACK_URL = "https://iapbtqceoubkigcurkdk.supabase.co";
const FALLBACK_PUBLISHABLE_KEY = "sb_publishable_DWKnQ7iFnLCN9oqFAXFL8w_A0LQGclC";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || FALLBACK_URL;
const SUPABASE_PUBLISHABLE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || FALLBACK_PUBLISHABLE_KEY;

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: localStorage,
    persistSession: true,
    autoRefreshToken: true,
  },
});
