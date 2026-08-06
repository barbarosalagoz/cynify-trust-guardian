# Cynify public endpoint security patch

This patch replaces the current public `demo-request` and `site-chat` Edge
Functions with versions that use:

- exact origin allowlisting instead of wildcard CORS;
- mandatory server-side Cloudflare Turnstile validation;
- bounded JSON request bodies;
- durable Postgres-backed rate limits;
- hashed IP identifiers for rate-limit storage;
- a server-only Supabase service-role client;
- optional direct lead notification through Resend;
- configurable Anthropic model selection;
- no message-content logging.

## Files

- `supabase/migrations/20260806010000_public_endpoint_security.sql`
- `supabase/functions/_shared/public-endpoint-security.ts`
- `supabase/functions/demo-request/index.ts`
- `supabase/functions/site-chat/index.ts`
- `supabase/.env.functions.example`

## Important prerequisites

1. Do not deploy the functions before the migration is applied.
2. The frontend must send `turnstileToken`.
3. The Turnstile widget action must be:
   - `demo_request` for demo/contact forms
   - `site_chat` for the website assistant
4. `site-chat/knowledge.ts` must remain in its existing folder.
5. Production Turnstile hostnames must be configured in Cloudflare.
6. Never commit `supabase/.env.functions`.

## Apply to the repository

Copy the files into the matching paths in the repository. Keep the existing
`site-chat/knowledge.ts`.

Create the local secret file:

```powershell
Copy-Item supabase\.env.functions.example supabase\.env.functions
notepad supabase\.env.functions
```

Add this to `.gitignore`:

```gitignore
supabase/.env.functions
```

Generate a strong rate-limit salt:

```powershell
$bytes = New-Object byte[] 32
[System.Security.Cryptography.RandomNumberGenerator]::Fill($bytes)
[Convert]::ToBase64String($bytes)
```

Apply the migration:

```powershell
npx supabase db push --dry-run
npx supabase db push
```

Set function secrets:

```powershell
npx supabase secrets set --env-file supabase/.env.functions
```

Deploy one function at a time:

```powershell
npx supabase functions deploy demo-request
npx supabase functions deploy site-chat
```

## Frontend request shape

Demo/contact:

```ts
{
  ...formValues,
  turnstileToken
}
```

Site chat:

```ts
{
  messages,
  mode,
  lang,
  turnstileToken
}
```

Because Turnstile tokens are single-use, reset or re-execute the widget after
each successful or failed submission.

## Local validation

Use Cloudflare's official Turnstile testing keys for local development rather
than a production secret.
