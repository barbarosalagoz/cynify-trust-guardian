# Paddle integration — reality check and build spec

> **SUPERSEDED BY PAYTR (6 September 2026).** Paddle never went live. Online
> card payments run through PayTR's hosted checkout (`supabase/functions/paytr-*`,
> `src/components/site/PaytrCheckoutButton.tsx`); the Paddle client, catalog,
> webhook, tests and CSP entries were removed from the tree on `system-clean`.
> This file is kept as the decision record for the parked integration and the
> sandbox/live catalog ids; nothing in it describes the running system.


---

## STATUS — parked 1 September 2026, blocked solely on Paddle

**Everything on our side is built, deployed and proven. Nothing is pending
internally.** The single blocker is Paddle's live checkout-domain approval.

### Blocker

```
GET https://api.paddle.com/checkout-domains
  chedom_01m1cc0n31646mc0381eay61mz  cynify.io  status = rejected
                                     (updated 2026-08-31T17:06:11Z)
  preview.cynify.io                  not submitted for live
```

Rejection reason was generic. Appeal submitted 1 September 2026; Paddle quote
three working days. Sandbox, by contrast, has both hostnames `approved`.

The symptom, if anyone sees it again: the overlay iframe loads from
`buy.paddle.com` correctly, then `checkout-service.paddle.com/transaction-checkout`
returns **HTTP 400** and no checkout renders. That 400 is domain rejection, not
a wiring fault — check `/checkout-domains` before debugging anything else.

**Poll for the flip:**
```bash
curl -s https://api.paddle.com/checkout-domains \
  -H "Authorization: Bearer $PADDLE_LIVE_API_KEY" -H "Paddle-Version: 1" \
  | python3 -c "import sys,json;[print(x['domain'],x['status']) for x in json.load(sys.stdin)['data']]"
```

### Proven end to end in sandbox

A real card purchase, driven in headless Chromium on `preview.cynify.io` — not a
simulation of the checkout:

| | Evidence |
|---|---|
| Checkout | card `4242…`, landed on `/purchase/success`; Turkish overlay showed Ara toplam ₺4.900,00 · KDV ₺980,00 · Toplam ₺5.880,00 |
| Paddle transaction | `txn_01m1cct765qb135zwv5n22f4jv` `status=completed`, `custom_data={"sku":"quick-check"}`, invoice `124755-10001` |
| Webhook | signed delivery → `200`, row upserted, `588000 TRY`, sku and email captured |
| Notification | `notification_status=sent` — trigger fired, SMTP accepted |
| Idempotency | identical event replayed → `200`, **row count unchanged at 1** |
| Negative: failed payment | separate row, `status=payment_failed`, `notification_status=pending` — no email |
| Negative: tampered body, valid signature | **`401 invalid_signature`** |
| Negative: stale event | `payment_failed` after `completed` → `200` but status stayed `completed` |

The signed deliveries were signed by us with the real `endpoint_secret_key`,
which is byte-equivalent to Paddle's. **What remains unproven is Paddle's own
delivery to us** — their `/notifications` and `/events` returned empty
throughout, so their retry queue was never observed succeeding. First live
purchase will confirm it.

Test rows were deleted afterwards by exact transaction id (2 → 0). The Paddle
transaction record itself was left intact.

### Three defects this stage caught, all of which would have reached customers

1. **`PADDLE_WEBHOOK_SECRET` was the destination ID, not the signing secret.**
   `ntfset_…` instead of `endpoint_secret_key`'s `pdl_ntfset_…`. Every delivery
   would have failed signature verification and returned 401: money taken, no
   row, no notification, nobody aware a customer was waiting. Wrong **three
   separate times** across sandbox and live. **Always read this value from the
   API, never from a dashboard copy-paste**, and verify by digest:
   `sha256(endpoint_secret_key)` must equal the digest in `supabase secrets list`.

2. **`Permissions-Policy: payment=(self)` silently disabled Apple Pay and Google
   Pay** inside Paddle's cross-origin iframe. Card payment kept working, so
   nothing surfaced — the wallet buttons simply never appeared. Fixed by naming
   the two Paddle checkout origins explicitly; asserted in parity §6.

3. **A sandbox-measured CSP is not sufficient for production.** The live build
   requests Paddle Retain from `public.profitwell.com`; the sandbox build never
   does. `script-src` is now measured from a live attempt. The `connect-src`
   entry for the same host is **precautionary and still unverified** — narrow or
   confirm it during the next live flip.

### The flip, once approved — about five minutes

1. Set the live signing secret **from the API**, and verify the digests match:
   ```bash
   npx supabase secrets set --env-file supabase/.env.functions --project-ref iapbtqceoubkigcurkdk
   ```
2. Flip both Pages environments (production *and* preview) to
   `VITE_PADDLE_ENVIRONMENT=production` + the `live_` client token.
3. Trigger a deployment and wait for `deploy: success`.
4. Verify the served bundle: `live_` present, `test_` **absent**.
5. Open a checkout in headless Chromium: host must be `buy.paddle.com`, and
   the CSP violation list must be empty.
6. Run `scripts/parity-check.sh` against all three hostnames.
7. Create the single-use 100% discount, complete one €0 purchase, verify the
   row, the email and the success page, then archive **only** the discount.

> `preview.cynify.io` cannot stage this ahead of `cynify.io`. Both are custom
> domains on the same Pages project and share one build and one set of
> environment variables, so they flip together. A genuine pre-production gate
> needs a second Pages project on a non-production branch.

### One thing never verified, and it is not ours to verify

**Whether `🔔 Yeni Satın Alma` actually arrives in the hello@cynify.io inbox.**
`notification_status=sent` proves the SMTP handoff was accepted; it does not
prove Gmail delivered. Asked three times and not yet answered. It is the signal
that tells the Founder a paying customer is waiting, so it is worth confirming
before the first real sale rather than after.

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

#### Draft replacement clause — ⚠️ PENDING COUNSEL REVIEW, DO NOT SHIP

Founder instruction, 31 August 2026: draft it, mark it pending, do not ship it
unreviewed. It is reproduced here and **not** applied to
`src/contexts/LanguageContext.tsx`. `deliveryDesc` (L-3) was fixed in commit
`843c0f8`; `sellerName` / `sellerTitle` / `subjectDesc` are deliberately untouched.

**The thing the current clause gets structurally wrong** is that it assumes one
seller. There are two channels and they have different sellers:

- **Online checkout** (Quick Check, Founder Diagnostic) — Paddle is the seller of
  record. Paddle contracts with the buyer for the payment, issues the invoice, and
  is responsible for VAT/KDV.
- **Invoice-led corporate purchases** (training, compliance programme, expert
  reports, audits) — BlockForge Akademi sells and invoices directly. Paddle is not
  involved at all.

A single "Satıcı" field cannot describe both, which is why naming only BlockForge
reads as a contradiction against §4 and would read as a misdescription to a consumer
who paid Paddle. The draft below splits the identity by channel and keeps the
*service provider* constant.

> **1. Taraflar ve Satıcı Bilgileri**
>
> **Hizmet Sağlayıcı:** BlockForge Akademi Eğitim Ltd. Şti. ("Cynify"), İstanbul,
> Türkiye. E-posta: info@cynify.io. Telefon: _[L-2 — beklemede]_. Sözleşme konusu
> hizmetleri fiilen ifa eden taraftır.
>
> **Satıcı:** Satıcı sıfatı, ödemenin yapıldığı kanala göre belirlenir:
>
> **(a) Çevrimiçi satın almalarda**, işlemin satıcısı **Paddle.com Market Limited**
> ("Paddle") olup, kayıtlı satıcı (merchant of record) sıfatıyla hareket eder.
> Paddle, Alıcı ile ödeme ilişkisi bakımından sözleşme kuran taraftır; faturayı
> düzenler, ödemeyi tahsil eder ve uygulanabilir satış vergisi ile KDV'yi kendi
> sorumluluğunda hesaplayıp ilgili idareye öder. Bu hâlde ödemeye, faturaya ve
> ödemenin iadesine ilişkin talepler Paddle'ın satış koşullarına tabidir.
>
> **(b) Kurumsal ve faturalı satın almalarda**, satıcı doğrudan **BlockForge Akademi
> Eğitim Ltd. Şti.**'dir; faturayı ve tahsilatı kendisi yürütür ve taraflarca
> imzalanan sözleşme hükümleri esastır.
>
> Her iki hâlde de hizmetin ifasından, içeriğinden ve ayıptan doğan sorumluluk
> Hizmet Sağlayıcı'ya aittir. Alıcı, hizmete ilişkin her türlü talebini
> info@cynify.io adresine iletebilir.

> **1. Parties and Seller Information** _(EN reference translation)_
>
> **Service provider:** BlockForge Akademi Eğitim Ltd. Şti. ("Cynify"), İstanbul,
> Türkiye — the party that actually performs the services.
>
> **Seller:** determined by payment channel. **(a) For online purchases**, the seller
> of the transaction is **Paddle.com Market Limited**, acting as merchant of record:
> Paddle is the contracting party for the payment, issues the invoice, collects
> payment, and calculates and remits applicable sales tax and VAT under its own
> responsibility; payment, invoicing and refund matters are governed by Paddle's terms
> of sale. **(b) For corporate and invoiced purchases**, the seller is BlockForge
> Akademi Eğitim Ltd. Şti. directly, and the signed agreement governs.
>
> In both cases responsibility for performing the service, its content, and defects
> remains with the service provider.

**Three things for counsel to rule on specifically:**

1. Whether splitting "Satıcı" by channel satisfies the Mesafeli Sözleşmeler
   Yönetmeliği's seller-identification requirement, or whether the regulation
   requires one named seller with a Turkish presence for consumers resident in
   Türkiye.
2. Against whom a Turkish consumer exercises the **cayma hakkı** under (a) — Paddle
   as contracting seller, or the service provider — and whether the agreement must
   say so explicitly.
3. Whether §6 (cayma hakkı) and the refund policy need matching amendments, since
   both currently assume Cynify is the refunding party (see L-4). A refund under (a)
   is executed by Paddle on our authorisation.

Also unresolved and dependent on the above: whether §3's *"BlockForge Akademi
Eğitim Ltd. Şti. tarafından işletilen Cynify platformu üzerinden satın aldığı"*
needs the same channel split, or whether describing BlockForge as the platform
*operator* there is already accurate enough to stand.

**L-2 — The mandatory seller phone number is a placeholder.** 🔴

`LanguageContext.tsx:188`: `Telefon: +90 (XXX) XXX XX XX` — live, today. Seller
contact details are a required field of a Turkish Mesafeli Satış Sözleşmesi. It is
survivable while nothing is for sale; it is not survivable the day checkout opens.

**L-3 — Two delivery promises contradict each other, and neither matches the plan.**
✅ **Fixed 31 August 2026** — commit `843c0f8`.

- Distance sales §5 (`LanguageContext.tsx:197`): *"Erişim, başarılı ödemenin ardından
  genellikle **24 saat** içinde sağlanmaktadır."*
- Your intended confirmation copy: *"**3 iş günü** içinde teslim, e-posta ile."*

Quick Check fulfilment is a human writing a report, so 3 business days is the true
number and 24 hours is a promise we would break on the first order.

Fixed in both locales and in **both** places that make the promise: the distance
sales agreement §5, and the delivery timeline list on `/delivery-and-refund`, which
had no row for a human-delivered report at all. The 24h/48h rows stay — they describe
platform setup, which is still accurate. The buyer confirmation copy will use the same
sentence.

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
| Founder Diagnostic | ₺12.900 + KDV | **€349** | `FounderDiagnosticPage.tsx:15` / `:43` |

**Decided 31 August 2026: the Founder Diagnostic EUR price is €349.** Founder
rationale — it keeps the Quick Check → Diagnostic step proportional at ~2.3×, and
sits under the ~€390 the exchange arithmetic would give, because EU founders anchor
on round-ish sub-400 numbers. The English Founder Diagnostic page currently prints
`₺12,900 + VAT` (`FounderDiagnosticPage.tsx:43`), a lira figure on an English page;
that becomes `€349` when checkout ships.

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

### 4b. Catalog → Prices (4)

| Price | Product | Amount | Currency | Type |
|---|---|---|---|---|
| Quick Check TRY | Article 50 Quick Check | `4900` TRY (major units — enter 4900.00) | TRY | one-time |
| Quick Check EUR | Article 50 Quick Check | `149` EUR | EUR | one-time |
| Founder Diagnostic TRY | Founder Diagnostic | `12900` TRY | TRY | one-time |
| Founder Diagnostic EUR | Founder Diagnostic | `349` EUR | EUR | one-time |

All one-time, **not** subscriptions. Set **Tax mode: `external`** — i.e. prices are
entered *excluding* tax and Paddle adds KDV/VAT at checkout. This is what every legal
page already promises ("fiyatlar bu vergiler hariç gösterilir ve nihai tutar ödeme
adımında teyit edilir"), so anything else would make the copy wrong.

Send me the four `pri_...` IDs. They are not secrets — they ship in the client bundle
by design — so they go in the repo as config, not in env.

### 4b-DONE. Sandbox catalog — created 31 August 2026 ✅

Created via the Paddle REST API (`https://sandbox-api.paddle.com`, `Paddle-Version: 1`).
There is no Paddle MCP server or plugin available, so this was direct REST.

**Authoritative listing, read back from Paddle after creation:**

| Product | `pro_` id | SKU (`custom_data`) | Tax category |
|---|---|---|---|
| Article 50 Quick Check | `pro_01m1c9jqcsa4m9bfqetsh8hd08` | `quick-check` | standard |
| Founder Diagnostic | `pro_01m1c9m3hv4tjysk4d1e686619` | `founder-diagnostic` | standard |

| Product | Currency | Amount | `pri_` id | Tax mode | Cycle | Trial |
|---|---|---|---|---|---|---|
| Quick Check | TRY | `490000` | `pri_01m1c9k1adkndk41wjeaq8jzzx` | external | — | — |
| Quick Check | EUR | `14900` | `pri_01m1c9m38wrczx53gc1e9mncxz` | external | — | — |
| Founder Diagnostic | TRY | `1290000` | `pri_01m1c9m3s4tj6w92nbvwjg4wc2` | external | — | — |
| Founder Diagnostic | EUR | `34900` | `pri_01m1c9m4076yq4165b4prcdr1t` | external | — | — |

All four are one-time (`billing_cycle: null`, `trial_period: null`), `quantity`
min 1 / max 1, status `active`. No country overrides.

#### The minor unit was verified, not assumed

The docs' currency table would not render TRY's decimal places through any fetch, so
it was confirmed empirically instead — which is stronger. The API echoes the amount
string back unchanged on create, proving nothing, so `POST /pricing-preview` was used
to get Paddle's own **formatted** rendering:

```
TRY / TR   net    ₺4,900.00   + tax     ₺980.00   =    ₺5,880.00
EUR / DE   net      €149.00   + tax      €28.31   =      €177.31
TRY / TR   net   ₺12,900.00   + tax   ₺2,580.00   =   ₺15,480.00
EUR / DE   net      €349.00   + tax      €66.31   =      €415.31
```

**TRY is 2-decimal**, so `490000` = ₺4.900 as intended. Had it been zero-decimal the
same value would have rendered ₺490.000 and exactly one object would have needed
deleting — which is why the TRY price was created and checked *before* the other
three.

This also confirms `tax_mode: external` behaves as every legal page promises: **20%
KDV is added on top** for a Turkish buyer, and the buyer's *own* local VAT applies
elsewhere (19% for Germany in the sample). Prices are quoted exclusive of tax and the
final amount is confirmed at checkout — exactly the wording already live in
`terms-{tr,en}.md` and the distance-sales agreement.

#### ⚠️ Business flag: Paddle does not pay out in TRY

TRY is supported for *payment*, but payouts settle in USD/EUR/GBP/AUD/CAD. A ₺4.900
sale is collected in lira and remitted to you in foreign currency with Paddle's FX
applied, so realised revenue on the TRY prices is exchange-rate dependent and will
not be ₺4.900 net. Worth a deliberate decision before launch, since the alternative
is quoting EUR to Turkish buyers too.

### Live catalog — created 31 August 2026, and the sandbox→live mapping

Created via `https://api.paddle.com`. Same two products, same `custom_data`
SKUs, same four amounts, same `tax_mode: external`. Verified by reading back and
by Paddle's own formatted totals, which match sandbox exactly:

```
TRY / TR   net    ₺4,900.00   + tax     ₺980.00   =    ₺5,880.00
EUR / DE   net      €149.00   + tax      €28.31   =      €177.31
TRY / TR   net   ₺12,900.00   + tax   ₺2,580.00   =   ₺15,480.00
EUR / DE   net      €349.00   + tax      €66.31   =      €415.31
```

**The mapping. Every id differs — this is the table to diff against if a
checkout ever charges the wrong thing.**

| Product | Cur | Sandbox `pri_` | Live `pri_` |
|---|---|---|---|
| Quick Check | TRY | `pri_01m1c9k1adkndk41wjeaq8jzzx` | `pri_01m1cchgeq1gjhg3zb2vegv6d1` |
| Quick Check | EUR | `pri_01m1c9m38wrczx53gc1e9mncxz` | `pri_01m1cchgpcbrqnqnj8fm11s3gf` |
| Founder Diagnostic | TRY | `pri_01m1c9m3s4tj6w92nbvwjg4wc2` | `pri_01m1cchgxhdkx98jkfwsyb94c1` |
| Founder Diagnostic | EUR | `pri_01m1c9m4076yq4165b4prcdr1t` | `pri_01m1cchh72r6m4w8qfp5yhjjxj` |

| Product | Sandbox `pro_` | Live `pro_` |
|---|---|---|
| Quick Check | `pro_01m1c9jqcsa4m9bfqetsh8hd08` | `pro_01m1cchfx0ecjn9nqx3v9yzrky` |
| Founder Diagnostic | `pro_01m1c9m3hv4tjysk4d1e686619` | `pro_01m1cchg6tz6n1507seqjv6mpm` |

A test asserts the two sets share no id. Shipping a sandbox id to production is
the one mistake here that charges nobody and still looks like it worked.

#### The live API key is not a function secret

`PADDLE_LIVE_API_KEY` is deliberately **not** in `supabase/.env.functions`. That
file is pushed wholesale by `supabase secrets set --env-file`, and no edge
function reads the live API key — putting it there would upload a
catalog-and-money-capable credential to a place nothing uses it. It is held for
the session only, outside the repo.

#### Where the IDs live in the codebase

`src/lib/paddleCatalog.ts` — mapping is locale → currency → price ID, keyed by
environment. Sandbox and production are separate Paddle accounts with separate
catalogs, so the production block is deliberately **empty strings** rather than a
mirror of the sandbox IDs: an empty string fails loudly at the call site, a
wrong-environment ID fails obscurely inside Paddle. `PADDLE_ENVIRONMENT` defaults to
`sandbox` unless `VITE_PADDLE_ENVIRONMENT=production`, so going live is a deliberate
act. Covered by 14 tests in `src/test/paddle-catalog.test.ts`.

---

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

**Approved 31 August 2026** as drafted: text-only, three placements, no card marks.
Standing condition on the approval — confirm Paddle's current brand rules before
building, which I will do as the first step of the implementation branch.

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
