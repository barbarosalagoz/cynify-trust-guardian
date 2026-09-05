-- Makes the buyer confirmation e-mail's outcome visible on the purchase row.
--
-- notify-purchase sends two messages per completed purchase: the Founder
-- notification (tracked by notification_status) and, since 5 Sep 2026, a
-- buyer confirmation. The buyer send was fire-and-forget with a log line
-- only, and the first test payment surfaced why that is not enough: the
-- Founder mail arrived, the buyer mail did not, and nothing on the row said
-- so. These two columns mirror notification_status / notification_error.
--
-- Deliberately NOT part of the trigger's WHEN clause: the trigger still
-- fires exactly once, on the Founder notification's pending state, and the
-- function records the buyer outcome separately.

alter table public.purchases
  add column if not exists buyer_notification_status text not null default 'pending',
  add column if not exists buyer_notification_error text;

comment on column public.purchases.buyer_notification_status is
  'Buyer confirmation e-mail: pending | sent | failed | skipped. Written by notify-purchase.';
comment on column public.purchases.buyer_notification_error is
  'Reason recorded by notify-purchase when the buyer confirmation could not be sent.';
