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
const FALLBACK_URL = "https://attuehmlapbixmayocav.supabase.co";
const FALLBACK_PUBLISHABLE_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF0dHVlaG1sYXBiaXhtYXlvY2F2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ2ODgwOTgsImV4cCI6MjA5MDI2NDA5OH0.vjcLNGHFCcwetRd3LzqasVm9wnTzGB4UWPXQ4ZkB3RQ";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || FALLBACK_URL;
const SUPABASE_PUBLISHABLE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || FALLBACK_PUBLISHABLE_KEY;

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: localStorage,
    persistSession: true,
    autoRefreshToken: true,
  },
});
