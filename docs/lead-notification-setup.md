# Lead notification — setup

How a new lead reaches the Founder's inbox, and the manual steps that make it
work. No third-party email provider is involved.

Last updated: 30 August 2026

---

## Status — READ THIS FIRST

**The notification path is NOT wired up. No lead notification email has ever
been sent, and none can be until the blocker below is resolved.**

Deployed and working:

- `demo-request` — records leads, notifies nothing. Deployed 30 Aug 2026.
- `notify-lead` — deployed, authenticating correctly, refusing to send because
  no mailer is configured.
- `LEAD_WEBHOOK_SECRET` — generated and set on the Supabase project.

Not built:

- The Cloudflare Worker `cynify-lead-notifier` has **never been deployed**.
  `wrangler.jsonc` still carries the `REPLACE_WITH_VERIFIED_DESTINATION`
  placeholder, because no valid value for it exists (see below).
- `LEAD_MAILER_URL` and `LEAD_MAILER_SECRET` are unset.
- The database webhook does not exist. It was held back deliberately: creating
  it with no mailer would stamp `notification_status: failed` on every new
  lead, which is the same defect the Resend removal fixed.

Live probe results against the deployed `notify-lead`, 30 Aug 2026:

| Probe | Result |
| --- | --- |
| no secret | `401` |
| wrong secret | `401` |
| `GET` | `405` |
| valid secret, non-lead payload | `200 {"ok":true,"ignored":true}` |
| valid secret, lead-shaped payload | `503 {"error":"mailer_not_configured"}` |

## The blocker — the Cloudflare email premise was wrong

This design assumed cynify.io's email was on Cloudflare Email Routing. It is
not. Read from the account on 30 August 2026:

```
zone cynify.io -> email/routing: enabled=False, status=unconfigured
                  rules: 1 -> [disabled] catch-all: drop
account -> email/routing/addresses: 0 verified destinations
public DNS -> MX   1 smtp.google.com
              TXT  v=spf1 include:_spf.google.com ~all
```

So `hello@cynify.io` is a **Google Workspace mailbox**. The `send_email`
binding delivers only to verified Email Routing destination addresses, and
there are none — there is no correct value for `destination_address`.

**Do not "fix" this by enabling Email Routing on cynify.io.** That rewrites the
zone's MX records and would break delivery of live business mail to
`hello@cynify.io` while Google is authoritative. Separately, sending *from*
`hello@cynify.io` via Cloudflare would not be authorised by the domain's own
SPF record, which lists Google and not Cloudflare.

**Open decision.** Because the domain is already on Google, the route where
`From: hello@cynify.io` is genuinely SPF-valid is Gmail — either SMTP with an
app password (the Worker keeps its place, swapping the `send_email` binding for
SMTP over Workers' `connect()`), or the Gmail REST API over HTTPS (which drops
the Worker entirely but needs a Google Cloud project). Awaiting the Founder's
choice.

## Unrelated finding: `wrangler deploy` does not reach the live site

Recorded here so it is not rediscovered. On the Cloudflare account:

```
workers scripts: 1 -> cynify-staging   (0 custom domains, 0 zone routes)
pages projects:  0
www.cynify.io -> 185.158.133.1          (outside Cloudflare proxy ranges)
```

`npx wrangler deploy` from the repo root publishes to `cynify-staging`, which
serves no traffic. The frontend deploy path for cynify.io is something else,
most likely the Lovable host. **The assistant markdown-rendering fix is
committed but has not reached production**, and cannot via wrangler.

---

## The intended path (not yet operational past the first block)

```
visitor submits the form
  -> demo-request (edge function)   validates, rejects spam, INSERTs the row, returns 200
  -> [request is over. The visitor is done.]

INSERT on lead_submissions
  -> database webhook               fires out of band, presents a shared secret
  -> notify-lead (edge function)    formats subject + body, calls the mailer
  -> cynify-lead-notifier (Worker)  holds the send_email binding
  -> Cloudflare Email Routing       delivers to the verified destination address
```

**Nothing after the first block can affect the visitor.** `demo-request`
performs no notification and no write after the insert; it returns as soon as
the row is committed. If every component below it were deleted, submissions
would still be recorded. `src/test/lead-notification.test.ts` asserts this
structurally, so a future change that reintroduces a notification call into the
request path fails the build.

**Spam never reaches the table.** The honeypot (`website`) and the dwell-time
trap are checked in `validateAndNormalize`, whose call site returns 400 well
before the insert. No spam flag and no migration are needed, and the same test
file guards the ordering.

## Why a Cloudflare Worker is in the path

Email Routing receives and forwards mail; it has no HTTP send API. Originating
a message from the zone requires the `send_email` binding, which only exists
inside a Worker. The Worker is deliberately dumb — it authenticates and sends,
and knows nothing about leads.

The binding delivers **only to addresses verified as Email Routing destinations
on the account**. That is what makes this free and provider-free, and it also
means this path can notify the Founder but can never reply to a lead.

## Manual steps

### 1. Cloudflare — confirm the destination

Dashboard -> the cynify.io zone -> Email -> Email Routing -> Destination
addresses. The forwarding address must show **Verified**. If mail forwarding
works today, it is.

Confirm `send_email` is available on the plan and note its current daily limit.

### 2. Cloudflare — deploy the Worker

Edit `workers/lead-notifier/wrangler.jsonc` and replace
`REPLACE_WITH_VERIFIED_DESTINATION` with the verified address from step 1.

```
cd workers/lead-notifier
npx wrangler deploy
npx wrangler secret put LEAD_MAILER_SECRET     # generate 32+ random chars
npx wrangler secret put LEAD_FROM_ADDRESS      # e.g. leads@cynify.io, on the zone
npx wrangler secret put LEAD_TO_ADDRESS        # the verified destination
```

Note the deployed URL — `https://cynify-lead-notifier.<subdomain>.workers.dev`.

### 3. Supabase — function secrets

```
npx supabase secrets set LEAD_WEBHOOK_SECRET=<32+ random chars> --project-ref iapbtqceoubkigcurkdk
npx supabase secrets set LEAD_MAILER_URL=<the Worker URL from step 2> --project-ref iapbtqceoubkigcurkdk
npx supabase secrets set LEAD_MAILER_SECRET=<the SAME value as in step 2> --project-ref iapbtqceoubkigcurkdk
npx supabase functions deploy notify-lead --project-ref iapbtqceoubkigcurkdk
npx supabase functions deploy demo-request --project-ref iapbtqceoubkigcurkdk
```

`LEAD_MAILER_SECRET` must match on both sides or the Worker returns 401.

### 4. Supabase — create the database webhook

Dashboard, not CLI: the webhook carries the shared secret in a header, and
putting it in a committed migration would publish it.

Database -> Webhooks -> Create a new hook:

- **Name** `notify_lead_on_insert`
- **Table** `public.lead_submissions`
- **Events** Insert only
- **Type** HTTP Request, `POST`
- **URL** `https://iapbtqceoubkigcurkdk.supabase.co/functions/v1/notify-lead`
- **HTTP Headers**
  - `Content-Type: application/json`
  - `x-lead-webhook-secret: <the LEAD_WEBHOOK_SECRET from step 3>`

`notify-lead` runs with `verify_jwt = false` because a database webhook cannot
present a JWT. The shared secret is what authenticates it, compared in constant
time in both hops.

### 5. End-to-end check

Submit the contact form at /contact for real, then confirm:

1. A row appears in `/app/admin/leads` within a second or two.
2. The email arrives at the forwarded address, with Reply-To set to the
   submitter.
3. The row's notification badge reads `sent` (it is `pending` until the webhook
   completes, and `failed` with a reason if the mailer rejected it).

If 1 succeeds and 2 does not, the notification path is broken and **the lead is
still captured** — that is the design. Check the `notify-lead` function logs.
