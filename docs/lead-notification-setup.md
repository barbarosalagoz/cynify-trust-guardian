# Lead notification — setup

How a new lead reaches the Founder's inbox, and the manual steps that make it
work. No third-party email provider is involved.

Last updated: 30 August 2026

---

## Status

**The SMTP path is built, deployed and verified against Gmail.** What remains is
the database webhook that triggers it, and the end-to-end tests.

Verified working, 30 August 2026:

- `notify-lead` sends directly over SMTP submission to `smtp.gmail.com:587`
  with STARTTLS and `AUTH LOGIN`. A live probe was accepted by Gmail with the
  queue id `250 2.0.0 OK 1788122099 ffacd0b85a97d-482fbb32ce2sm19878549f8f.33
  - gsmtp`, sending as `hello@cynify.io`. That id is the external evidence: it
  is Gmail's, not ours.
- **Outbound TCP on 587 works from the Supabase edge runtime.** This was the
  main unknown in choosing direct SMTP, and it is now settled by a real send.
  The Cloudflare Worker fallback is not needed.
- `demo-request` records leads and notifies nothing. `site-chat` deployed.
- Secrets set on the project: `LEAD_SMTP_USER`, `LEAD_SMTP_PASSWORD`,
  `LEAD_NOTIFY_TO`, `LEAD_WEBHOOK_SECRET`.

Still open:

- **The database webhook does not exist.** Until it is created, leads are
  recorded and left at `notification_status = 'pending'`; no mail is sent.
- **The end-to-end and negative tests have not run.** They need the webhook.
  The decoupling is proven by tests and by structure, not yet live.

## Why the Cloudflare Worker approach was dropped

The first design put a Cloudflare Worker in the path to reach Email Routing's
`send_email` binding. It could not work here, and the evidence is worth keeping
so it is not retried:

```
zone cynify.io -> email/routing: enabled=False, status=unconfigured
account -> email/routing/addresses: 0 verified destinations
public DNS -> MX  1 smtp.google.com
```

`hello@cynify.io` is a **Google Workspace mailbox**. The `send_email` binding
delivers only to verified Email Routing destinations, of which there were none,
and enabling Email Routing would have rewritten the zone's MX records and
broken live inbound mail.

Sending through the provider that already holds the mailbox removed the hop
entirely: no Worker, no second shared secret, no destination verification. The
`workers/lead-notifier/` directory was deleted in `396bd0d`; git history has it
if it is ever wanted.

Note the account and the From header are separate things. Gmail authenticates
as `LEAD_SMTP_USER` and emits `From: hello@cynify.io` because that is the same
Workspace mailbox. `LEAD_FROM_ADDRESS` overrides the header if that ever
changes.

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

## The path

```
visitor submits the form
  -> demo-request (edge function)   validates, rejects spam, INSERTs the row, returns 200
  -> [request is over. The visitor is done.]

INSERT on lead_submissions
  -> database webhook               fires out of band, presents a shared secret
  -> notify-lead (edge function)    formats the message, speaks SMTP directly
  -> smtp.gmail.com:587             STARTTLS + AUTH LOGIN as hello@cynify.io
  -> hello@cynify.io                the notification lands
```

**Nothing after the first block can affect the visitor.** `demo-request`
performs no notification and no write after the insert; it returns as soon as
the row is committed. If every component below it were deleted, submissions
would still be recorded. `src/test/lead-notification.test.ts` asserts this
structurally, so a change that reintroduces a notification call into the request
path fails the build.

**Spam never reaches the table.** The honeypot (`website`) and the dwell-time
trap are checked in `validateAndNormalize`, whose call site returns 400 well
before the insert. No spam flag and no migration are needed, and the same test
file guards the ordering.

## Manual steps

### 1. Google — app password

`LEAD_SMTP_USER` is the Workspace account that owns the app password, and
`LEAD_SMTP_PASSWORD` is the password with its spaces stripped. Requires 2FA on
the account; a Workspace admin can disable app passwords entirely.

### 2. Supabase — function secrets

Use `--env-file` rather than arguments, so the password does not enter shell
history or the process table. Check the output reports `"count":3` before
deleting the file — a failed set is quiet.

```
umask 077
cat > .lead-smtp.env <<'EOF'
LEAD_SMTP_USER=hello@cynify.io
LEAD_SMTP_PASSWORD=<app password, no spaces>
LEAD_NOTIFY_TO=hello@cynify.io
EOF

npx supabase secrets set --env-file .lead-smtp.env --project-ref iapbtqceoubkigcurkdk
shred -u .lead-smtp.env
```

`LEAD_WEBHOOK_SECRET` is set separately and is what the database webhook
presents. `LEAD_FROM_ADDRESS` is optional and overrides the From header.

### 3. Deploy

```
npx supabase functions deploy notify-lead --project-ref iapbtqceoubkigcurkdk
npx supabase functions deploy demo-request --project-ref iapbtqceoubkigcurkdk
```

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
