// Canonical Cynify Supabase client (hand-written application infrastructure).
//
// All application code MUST import `supabase` from this module.
// Database typing comes from the canonical staging contract in ./database.types.
// The Lovable-generated `client.ts` / `types.ts` files are disposable artifacts
// that may be regenerated at any time and are NOT application sources of truth.

import { createClient } from '@supabase/supabase-js';
import type { Database } from './database.types';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_PUBLISHABLE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: localStorage,
    persistSession: true,
    autoRefreshToken: true,
  },
});
