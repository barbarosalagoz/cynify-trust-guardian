# Cynify Turnstile frontend patch v1

This package adds a reusable Cloudflare Turnstile component and sends a fresh
`turnstileToken` with every public Edge Function request.

## Changed call sites

- `src/components/landing/ContactSection.tsx`
- `src/components/site/LeadForm.tsx`
- `src/pages/AiGovernancePage.tsx`
- `src/pages/ContactPage.tsx`
- `src/pages/DemoPage.tsx`
- `src/components/site/ChatAssistant.tsx`

## New file

- `src/components/security/TurnstileWidget.tsx`

## Behavior

- Form submit buttons remain disabled until Turnstile supplies a token.
- Chat send remains disabled until a token exists.
- Every request sends the token in `turnstileToken`.
- The widget resets after every request because tokens are single-use.
- Expired, failed, or timed-out tokens are cleared automatically.
- The frontend uses only `VITE_TURNSTILE_SITE_KEY`.
- No Turnstile secret is present in browser code.
- No additional npm package is required.

## Apply

Extract this package into the repository root and allow replacement of the
matching files.

PowerShell check:

```powershell
cd C:\Users\alago\Documents\GitHub\cynify-trust-guardian
git status
npm run build
```

Do not deploy the Edge Functions until the production build succeeds.

## Expected environment entry

Local `.env`:

```env
VITE_TURNSTILE_SITE_KEY="your-real-site-key"
```

Committed `.env.example`:

```env
VITE_TURNSTILE_SITE_KEY="your-cloudflare-turnstile-site-key"
```

## Backend action values

- Forms: `demo_request`
- Chat: `site_chat`

These must match the action checks in the hardened Edge Functions.

## Manual test checklist

1. Load a form and wait for the security verification.
2. Confirm the submit button becomes enabled.
3. Submit once and confirm success.
4. Confirm the widget resets after the request.
5. Submit the chatbot message and confirm a response.
6. In browser Network tools, verify request bodies contain `turnstileToken`.
7. Verify no `TURNSTILE_SECRET_KEY` or Anthropic key appears in browser source.
8. Test a disallowed origin and confirm the Edge Function returns 403.
