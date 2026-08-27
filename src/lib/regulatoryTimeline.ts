/**
 * Re-export of the single source of truth for EU AI Act regulatory dates.
 * The canonical file lives in supabase/functions/_shared/regulatory-timeline.ts
 * so that both the site and the site-chat edge function read the same dates.
 */
export * from "../../supabase/functions/_shared/regulatory-timeline";
