-- Purchases: online orders taken through Paddle as merchant of record.
--
-- Shaped by two facts about how this actually works.
--
-- First, Paddle delivers webhooks at-least-once and out of order. Every write
-- path here is therefore an idempotent upsert keyed on the Paddle transaction
-- id, and a later event must never overwrite a terminal state with an earlier
-- one -- a retried `transaction.completed` arriving after a refund must not
-- un-refund the row.
--
-- Second, fulfilment is a human writing a report. The row is a work queue
-- entry, not a delivery receipt, so it carries its own fulfilment state
-- independent of what Paddle says about the money.

create extension if not exists pgcrypto;

create table if not exists public.purchases (
  id uuid primary key default gen_random_uuid(),

  -- Paddle's identifiers. The transaction id is the idempotency key.
  paddle_transaction_id text not null,
  paddle_customer_id    text,
  paddle_price_id       text,
  paddle_product_id     text,

  -- Denormalised from custom_data so a renamed Paddle product cannot orphan a
  -- row. See docs/paddle-integration.md §4a for why the SKU lives in
  -- custom_data rather than being inferred from the product name.
  product_sku text,

  -- Money, exactly as Paddle reported it. Stored in the minor unit as text to
  -- avoid any float representation, alongside the currency it was charged in.
  amount_minor  text,
  currency_code text,
  -- Paddle's own formatted string, kept verbatim so the admin view never has
  -- to re-derive a number the customer already saw.
  amount_formatted text,

  customer_email text,
  customer_name  text,

  -- Payment state, driven by Paddle events only.
  status text not null default 'pending'
    check (status in ('pending','completed','payment_failed','refunded','canceled')),

  -- Fulfilment state, driven by us. Deliberately separate from `status`:
  -- money received and report delivered are different things, and conflating
  -- them is how a paid customer gets forgotten.
  fulfilment_status text not null default 'awaiting'
    check (fulfilment_status in ('awaiting','in_progress','delivered','cancelled')),
  fulfilled_at timestamptz,
  fulfilled_by uuid,
  internal_notes text,

  -- The event that last touched this row, for debugging a delivery we cannot
  -- otherwise reconstruct.
  last_event_type text,
  last_event_at   timestamptz,
  raw_event jsonb,

  notification_status text not null default 'pending'
    check (notification_status in ('pending','sent','failed','skipped')),
  notification_error text,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- The idempotency guarantee. Without this the upsert has nothing to conflict
-- on and a Paddle retry silently doubles the order.
create unique index if not exists purchases_paddle_transaction_id_idx
  on public.purchases (paddle_transaction_id);

create index if not exists purchases_created_at_idx on public.purchases (created_at desc);
create index if not exists purchases_status_idx on public.purchases (status);
create index if not exists purchases_fulfilment_idx on public.purchases (fulfilment_status);
create index if not exists purchases_email_idx on public.purchases (lower(customer_email));

-- ---------------------------------------------------------------------------
-- Row Level Security
--
-- Same shape as lead_submissions: anon has nothing, authenticated can read and
-- annotate only if superadmin, and only the service role writes. The webhook
-- runs as service_role, so no browser path can create or alter a purchase.
-- ---------------------------------------------------------------------------

alter table public.purchases enable row level security;

revoke all on table public.purchases from anon, authenticated;
grant select, update on table public.purchases to authenticated;
grant all on table public.purchases to service_role;

drop policy if exists "Superadmins can read purchases" on public.purchases;
create policy "Superadmins can read purchases"
  on public.purchases for select
  to authenticated
  using (public.has_role(auth.uid(), 'superadmin'::app_role));

drop policy if exists "Superadmins can update purchases" on public.purchases;
create policy "Superadmins can update purchases"
  on public.purchases for update
  to authenticated
  using (public.has_role(auth.uid(), 'superadmin'::app_role))
  with check (public.has_role(auth.uid(), 'superadmin'::app_role));

-- Browser UPDATE is column-scoped to the fulfilment fields. A superadmin
-- annotating an order must not be able to rewrite what Paddle said about the
-- money -- amount, currency, status and the raw event are service-role only.
revoke update on table public.purchases from authenticated;
grant update (fulfilment_status, fulfilled_at, fulfilled_by, internal_notes)
  on table public.purchases to authenticated;

create or replace function public.set_purchases_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists purchases_set_updated_at on public.purchases;
create trigger purchases_set_updated_at
  before update on public.purchases
  for each row execute function public.set_purchases_updated_at();

comment on table public.purchases is
  'Online orders via Paddle (merchant of record). Written only by the paddle-webhook function running as service_role; superadmins may read and annotate fulfilment fields only.';
