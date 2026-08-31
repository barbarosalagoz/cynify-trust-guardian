# Paddle integration — reality check and build spec

_Written 31 August 2026. Status: **nothing implemented**. This document is the
reality check (Part C step 1), the dashboard spec you need to action (step 3), and
the trust-signal copy awaiting your approval (step 5). No code has been written —
implementation waits for the Cloudflare Pages cutover, per the agreed order._

---

## 1. Reality check — what exists today

**Zero implementation. Paddle exists in this repository only as a promise.**

```
$ python3 -c "…package.json…"   deps with paddle: []
$ grep -rn "purchases" supabase/migrations/   → no purchases table
```

| Surface | State |
|---|---|
| `@paddle/paddle-js` or any Paddle SDK | **not a dependency** |
| Checkout / Paddle.js on any page | **does not exist** |
| `purchases` table or migration | **does not exist** |
| `paddle-webhook` edge function | **does not exist** |
| Legal copy naming Paddle merchant of record | **live on 8 pages, both languages** |
| Site chat assistant answering "how do I pay?" | **live, names Paddle** (`supabase/functions/site-chat/knowledge.ts:150`) |
| Test asserting the chat names Paddle | **live** (`src/test/site-chat-knowledge.test.ts:79`) |

So today the site tells every visitor — in the terms, the privacy notice, the refund
policy, the distance-sales agreement and the chat assistant — that they can pay
online through Paddle, and there is no way to pay online at all. Closing that gap is
the work; the copy is already written and already committed.

> 🔑 **Needs you.** Confirm (a) the Paddle merchant account exists and you can sign
> in, (b) it is **approved** — Paddle manually reviews new sellers and an unapproved
> account can create products but cannot take live payments, and (c) sandbox is
> enabled (it is a separate login at `sandbox-vendors.paddle.com`, not a toggle
> inside the live dashboard).

---

## 2. Legal wording vs. the actual flow — three mismatches to fix first

You asked me to verify the docs match the flow. The merchant-of-record framing is
**correct and consistent** across `terms-{tr,en}.md`, `privacy-{tr,en}.md`,
`privacy-notice-{tr,en}.md` and `refunds-{tr,en}.md`: Paddle is the seller of record,
issues the invoice, and calculates/collects/remits VAT under its own responsibility;
Paddle is an independent controller, not our processor. That is accurate to how
Paddle MoR actually works and it survives contact with the real flow.

Three places do **not** survive it:

**L-1 — The distance-sales agreement names a different seller.** 🔴

`src/contexts/LanguageContext.tsx:184-193`, live at `/distance-sales-agreement` and
`/tr/mesafeli-satis-sozlesmesi`:

> **1. Satıcı Bilgileri** — Ticari Unvan: **BlockForge Akademi Eğitim Ltd. Şti.**
> **3.** …Alıcının **BlockForge Akademi Eğitim Ltd. Şti.** tarafından işletilen Cynify
> platformu üzerinden satın aldığı…

while `4. Hizmet ve Ödeme Detayları`, four lines below, says the seller of record is
Paddle. Both cannot be true of the same transaction. This is the same class of
internal contradiction as the iyzico/Paddle conflict that OA-2 closed on 30 August —
it was fixed in the *payment* clauses and missed in the *seller identity* clause.

The honest structure for MoR is a two-party description: BlockForge Akademi is the
**service provider** who performs the work; Paddle.com Market Limited is the
**seller of record** who contracts for and invoices the payment. Needs counsel, not
me — flagging it as the thing that must be settled before real money moves, because
a Turkish consumer's cayma hakkı is asserted against whoever the agreement names.

**L-2 — The mandatory seller phone number is a placeholder.** 🔴

`LanguageContext.tsx:188`: `Telefon: +90 (XXX) XXX XX XX` — live, today. Seller
contact details are a required field of a Turkish Mesafeli Satış Sözleşmesi. It is
survivable while nothing is for sale; it is not survivable the day checkout opens.

**L-3 — Two delivery promises contradict each other, and neither matches the plan.**
🟡

- Distance sales §5 (`LanguageContext.tsx:197`): *"Erişim, başarılı ödemenin ardından
  genellikle **24 saat** içinde sağlanmaktadır."*
- Your intended confirmation copy: *"**3 iş günü** içinde teslim, e-posta ile."*

Quick Check fulfilment is a human writing a report, so 3 business days is the true
number and 24 hours is a promise we would break on the first order. Align the
agreement to the real SLA **before** the first sale, and keep the buyer-facing
confirmation identical to it.

**L-4 — The refund policy positions Cynify as the refunding party.** 🔵

`refunds-en.md` §7: *"We assess requests within 5 business days and, where approved,
send the refund to the original payment method."* Under MoR, Paddle executes the
refund; we authorise it. §1 already says refunds go "through the same channel", so
§7 only needs a clause noting that Paddle processes the approved refund under its own
policy and timelines. Small, but it is the sentence a disputing customer will quote.

---

## 3. Product model

Checkout is for the two **fixed-price, self-serve** rungs only. Everything else stays
invoice-led behind a contact CTA — training, the compliance programme, expert reports
and audits are scoped per engagement and cannot be honestly sold from a button.

| Product | TRY | EUR | Source |
|---|---|---|---|
| Article 50 Quick Check | ₺4.900 + KDV | €149 | `PricingPage.tsx:44` / `:143` |
| Founder Diagnostic | ₺12.900 + KDV | **undecided** | `FounderDiagnosticPage.tsx:15` / `:43` |

> 🔑 **Decision needed: the Founder Diagnostic has no EUR price.** The English page
> currently prints `₺12,900 + VAT` — a lira figure on an English page
> (`FounderDiagnosticPage.tsx:43`). Quick Check's ₺4.900/€149 pairing implies roughly
> ₺33/€, which would put the Diagnostic near €390. That is a positioning call, not an
> arithmetic one — tell me the number and I will use it. Until then I can only build
> the TRY variant for this product.

---

## 4. 🔑 What to create in the Paddle dashboard

Do all of this in **sandbox** (`sandbox-vendors.paddle.com`) first. Live comes later,
after the sandbox proof in §6 and only with your explicit go.

### 4a. Catalog → Products (2)

| Field | Product 1 | Product 2 |
|---|---|---|
| Name | `Article 50 Quick Check` | `Founder Diagnostic` |
| Tax category | **Standard digital goods** | **Standard digital goods** |
| Description | Structured EU AI Act Article 50 disclosure check with a written report. | Structured founder diagnostic: 90-minute session, eight-part written report, 30-day experiment plan. |
| Custom data | `{"sku":"quick-check"}` | `{"sku":"founder-diagnostic"}` |

The `custom_data` SKU matters: it is what the webhook keys on, so the mapping never
depends on a product name someone later edits.

### 4b. Catalog → Prices (3, or 4 once §3 is decided)

| Price | Product | Amount | Currency | Type |
|---|---|---|---|---|
| Quick Check TRY | Article 50 Quick Check | `4900` TRY (major units — enter 4900.00) | TRY | one-time |
| Quick Check EUR | Article 50 Quick Check | `149` EUR | EUR | one-time |
| Founder Diagnostic TRY | Founder Diagnostic | `12900` TRY | TRY | one-time |
| Founder Diagnostic EUR | Founder Diagnostic | _pending §3_ | EUR | one-time |

All one-time, **not** subscriptions. Set **Tax mode: `external`** — i.e. prices are
entered *excluding* tax and Paddle adds KDV/VAT at checkout. This is what every legal
page already promises ("fiyatlar bu vergiler hariç gösterilir ve nihai tutar ödeme
adımında teyit edilir"), so anything else would make the copy wrong.

Send me the four `pri_...` IDs. They are not secrets — they ship in the client bundle
by design — so they go in the repo as config, not in env.

### 4c. Developer Tools → Authentication

- **Client-side token** (`live_...` / `test_...`). This one is public by design and
  goes into the site build as `VITE_PADDLE_CLIENT_TOKEN`.
- **API key** (`apikey_...`). **Secret.** Not needed for overlay checkout; only
  create it if we later verify transactions server-side. Do not send it yet.

### 4d. Developer Tools → Notifications → New destination

- **URL:** `https://iapbtqceoubkigcurkdk.supabase.co/functions/v1/paddle-webhook`
- **Type:** Webhook
- **Events — subscribe to exactly these five:**
  - `transaction.completed` ← the one that creates the purchase row
  - `transaction.payment_failed`
  - `transaction.updated`
  - `adjustment.created` ← refunds and chargebacks
  - `transaction.billed`
- After saving, copy the **notification secret key** (`pdl_ntfset_...`). **This is a
  secret** — it is what proves a webhook actually came from Paddle.

### 4e. Checkout → Website approval / domain allowlist

Paddle refuses to open an overlay checkout on an unapproved domain. Add, in this
order:
1. the `*.pages.dev` preview hostname (sandbox testing),
2. `cynify.io` and `www.cynify.io`.

Same shape as the Turnstile allowlist item in `docs/hosting-migration.md` §6 — and
the same cleanup afterwards.

### 4f. How to hand me the secrets

Established pattern, unchanged — nothing is committed and nothing is echoed:

```bash
# public, ships in the bundle — goes in the Pages project env, not a file
VITE_PADDLE_CLIENT_TOKEN=test_...

# secret — Supabase function secret only, never in the site build
supabase secrets set PADDLE_WEBHOOK_SECRET='pdl_ntfset_...'
```

---

## 5. Trust signals — proposed placement and copy, for your approval

The intent is a credibility cue at the moment of payment, not advertising for Paddle.
Small, consistent, and only where money is actually involved.

**Placement — three, and no more:**

1. **Directly under each "Hemen satın al" button** (Quick Check + Founder Diagnostic
   pages). One line, `text-xs text-muted-foreground`, a small lock or shield icon.
2. **On the pricing page**, once, in the footnote row beneath the two purchasable
   tiers — not repeated per card.
3. **On the confirmation page**, in the order-summary block, where it reassures rather
   than sells.

**Explicitly not:** no homepage banner, no header badge, no footer logo strip, no
card-brand marks anywhere above the fold. A payment-method wall on a governance
consultancy's homepage reads as a shop, which is the opposite of the positioning.

**Proposed copy:**

| Where | TR | EN |
|---|---|---|
| Under CTA | Güvenli ödeme · Paddle · KDV dahil edilerek hesaplanır | Secure payment · Paddle · VAT calculated at checkout |
| Pricing footnote | Çevrimiçi ödemeler, kayıtlı satıcı sıfatıyla Paddle tarafından tahsil edilir. Kart bilgileriniz Cynify'a hiçbir zaman ulaşmaz. | Online payments are collected by Paddle as merchant of record. Your card details never reach Cynify. |
| Confirmation | Ödemeniz Paddle tarafından alındı; faturanız Paddle tarafından e-posta ile gönderilir. | Your payment was taken by Paddle; Paddle emails your invoice. |

Both footnote lines are near-verbatim from `privacy-notice-{tr,en}.md:49`, so the
trust signal and the legal page say the same thing in the same words.

**On card-brand marks:** Paddle's brand guidelines permit the "Powered by Paddle"
wording; Visa/Mastercard marks are governed by the *card networks'* rules, not
Paddle's, and are generally only licensed to the entity displaying them as an
accepting merchant — which, under MoR, is Paddle and not us. Recommendation: **text
only, no card logos.** I will confirm against Paddle's current brand page before
building, and will not ship a mark we are not licensed to show.

> 🔑 **Approve or amend the placement and the three copy lines before I build them.**

---

## 6. Build plan (after cutover, not before)

1. `purchases` table + RLS: superadmin-read-only from the browser, service-role write.
   Columns: `product_sku`, `paddle_transaction_id` (unique), `price_id`, `amount`,
   `currency`, `customer_email`, `status`, `raw_event`, `created_at`.
2. `paddle-webhook` edge function: **verify the `Paddle-Signature` HMAC before
   parsing anything**, reject on mismatch with 401, then upsert on
   `paddle_transaction_id` so a Paddle retry cannot double-insert.
3. Reuse the decoupled notify pattern proven for leads (`549c998`, `4a59993`): an
   `AFTER INSERT` trigger that **cannot** roll back the insert, calling
   `notify-purchase` → SMTP to `hello@cynify.io`, subject `🔔 Yeni Satın Alma`. The
   lead migration's own comment explains why the trigger must never raise
   (`20260830210000_…sql:25`) — same reasoning, same shape.
4. Paddle.js overlay on both product pages, locale-aware price selection (TR → TRY,
   EN → EUR), optional email pre-fill.
5. Confirmation page that tells the truth: fulfilment is a human writing a report, so
   *"3 iş günü içinde teslim, e-posta ile"* — matching L-3 once the distance-sales
   agreement is corrected.
6. `Purchases` view in the workspace admin beside `Leads`, same superadmin +
   RLS shape as `LeadsPage`.

**Sandbox proof required before live keys:** test purchase → webhook 200 in the
function log → `purchases` row → notification email in your inbox → buyer sees the
confirmation page. **Negative test:** a request with a tampered signature is rejected
401 and writes **no** row. Only then do we talk about live keys.
