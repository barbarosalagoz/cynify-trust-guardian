// Seeds the initial Cynify superadmin account.
// Idempotent: if the user already exists, it ensures the superadmin role is attached.
// Invoke once (no auth required) — safe to re-run.

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SEED_EMAIL = "oguz.musapasaoglu@cynify.io";
const SEED_PASSWORD = "oguzmusa1234";
const SEED_DISPLAY_NAME = "Oguz Musapasaoglu";

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const admin = createClient(supabaseUrl, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    let userId: string | null = null;
    let created = false;

    // Try create first
    const { data: createData, error: createErr } = await admin.auth.admin.createUser({
      email: SEED_EMAIL,
      password: SEED_PASSWORD,
      email_confirm: true,
      user_metadata: { display_name: SEED_DISPLAY_NAME, seeded: true },
    });

    if (createErr) {
      // Likely already exists — look it up
      const { data: list, error: listErr } = await admin.auth.admin.listUsers();
      if (listErr) throw listErr;
      const existing = list.users.find((u) => u.email?.toLowerCase() === SEED_EMAIL.toLowerCase());
      if (!existing) throw createErr;
      userId = existing.id;
    } else {
      userId = createData.user!.id;
      created = true;
    }

    if (!userId) throw new Error("Could not resolve seeded user id");

    // Ensure profile row exists with seeded + must_change_password flags
    await admin.from("profiles").upsert(
      {
        user_id: userId,
        email: SEED_EMAIL,
        display_name: SEED_DISPLAY_NAME,
        is_seeded: true,
        must_change_password: true,
      },
      { onConflict: "user_id" }
    );

    // Ensure superadmin role is attached
    const { error: roleErr } = await admin
      .from("user_roles")
      .upsert({ user_id: userId, role: "superadmin" }, { onConflict: "user_id,role" });
    if (roleErr) throw roleErr;

    return new Response(
      JSON.stringify({
        success: true,
        created,
        user_id: userId,
        email: SEED_EMAIL,
        message: created
          ? "Superadmin account created and role assigned."
          : "Superadmin role ensured on existing account.",
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("seed-superadmin error:", msg);
    return new Response(
      JSON.stringify({ success: false, error: msg }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
