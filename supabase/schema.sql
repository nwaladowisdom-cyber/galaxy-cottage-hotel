-- ============================================================================
-- Galaxy Cottage Suites and Hotel — PostgreSQL Schema & Booking Functions
-- Run this entire script inside your Supabase SQL Editor (Project -> SQL Editor).
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Administrator allowlist (linked with Supabase Auth users)
CREATE TABLE IF NOT EXISTS public.admin_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid UNIQUE REFERENCES auth.users(id) ON DELETE SET NULL,
  email text NOT NULL UNIQUE,
  full_name text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 2. Authoritative rooms catalog & unit inventory (server-side price source of truth)
CREATE TABLE IF NOT EXISTS public.rooms (
  id text PRIMARY KEY,
  category_id text NOT NULL,
  category_name text NOT NULL,
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  price_per_night integer NOT NULL CHECK (price_per_night >= 0),
  max_adults integer NOT NULL DEFAULT 2 CHECK (max_adults >= 1),
  max_children integer NOT NULL DEFAULT 2 CHECK (max_children >= 0),
  max_occupancy integer NOT NULL DEFAULT 2 CHECK (max_occupancy >= 1),
  total_units integer NOT NULL DEFAULT 1 CHECK (total_units >= 0),
  is_available boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Seed the 5 official room categories & prices (safe to re-run)
INSERT INTO public.rooms (
  id, category_id, category_name, name, slug,
  price_per_night, max_adults, max_children, max_occupancy,
  total_units, is_available
)
VALUES
  ('room-standard', 'cat-standard', 'Standard', 'Standard Room', 'standard-room', 40000, 2, 1, 2, 1, true),
  ('room-super-standard', 'cat-super-standard', 'Super Standard', 'Super Standard Room', 'super-standard-room', 50000, 2, 1, 2, 1, true),
  ('room-penthouse', 'cat-penthouse', 'Penthouse', 'Penthouse', 'penthouse', 60000, 2, 2, 3, 1, true),
  ('room-executive', 'cat-executive', 'Executive', 'Executive Room', 'executive-room', 65000, 2, 2, 4, 1, true),
  ('room-studio-apartment', 'cat-studio-apartment', 'Studio Apartment', 'Studio Apartment Room', 'studio-apartment-room', 120000, 2, 2, 4, 1, true)
ON CONFLICT (id) DO NOTHING;

-- 3. Hotel bookings table
CREATE TABLE IF NOT EXISTS public.bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_reference text NOT NULL UNIQUE,
  room_id text NOT NULL REFERENCES public.rooms(id) ON DELETE RESTRICT,
  room_name text NOT NULL,
  category_name text NOT NULL,
  rooms_count integer NOT NULL DEFAULT 1 CHECK (rooms_count >= 1),
  check_in_date date NOT NULL,
  check_out_date date NOT NULL,
  nights integer NOT NULL CHECK (nights >= 1),
  adults integer NOT NULL DEFAULT 1 CHECK (adults >= 1),
  children integer NOT NULL DEFAULT 0 CHECK (children >= 0),
  guest_name text NOT NULL,
  guest_email text NOT NULL,
  guest_phone text NOT NULL,
  special_requests text,
  price_per_night_ngn integer NOT NULL CHECK (price_per_night_ngn >= 0),
  total_amount_ngn integer NOT NULL CHECK (total_amount_ngn >= 0),
  currency text NOT NULL DEFAULT 'NGN',
  booking_status text NOT NULL DEFAULT 'pending'
    CHECK (booking_status IN ('pending', 'confirmed', 'checked_in', 'checked_out', 'cancelled')),
  payment_status text NOT NULL DEFAULT 'pending'
    CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded')),
  paystack_reference text UNIQUE,
  paystack_access_code text,
  paystack_authorization_url text,
  expires_at timestamptz,
  confirmed_at timestamptz,
  paid_at timestamptz,
  checked_in_at timestamptz,
  checked_out_at timestamptz,
  cancelled_at timestamptz,
  cancellation_reason text,
  admin_notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT bookings_valid_dates CHECK (check_out_date > check_in_date)
);

CREATE INDEX IF NOT EXISTS idx_bookings_room_dates
  ON public.bookings (room_id, check_in_date, check_out_date);
CREATE INDEX IF NOT EXISTS idx_bookings_status
  ON public.bookings (booking_status, payment_status);
CREATE INDEX IF NOT EXISTS idx_bookings_created_at
  ON public.bookings (created_at DESC);

-- 4. Paystack payment transaction ledger
CREATE TABLE IF NOT EXISTS public.payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  booking_reference text NOT NULL,
  provider text NOT NULL DEFAULT 'paystack',
  reference text NOT NULL UNIQUE,
  amount_kobo bigint NOT NULL CHECK (amount_kobo >= 0),
  amount_ngn integer NOT NULL CHECK (amount_ngn >= 0),
  currency text NOT NULL DEFAULT 'NGN',
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'paid', 'failed', 'refunded')),
  channel text,
  gateway_response text,
  paystack_transaction_id text,
  paystack_mode text NOT NULL DEFAULT 'test'
    CHECK (paystack_mode IN ('test', 'live')),
  raw_payload jsonb,
  paid_at timestamptz,
  verified_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_payments_booking_id
  ON public.payments (booking_id, created_at DESC);

-- 5. Paystack webhook idempotency log (prevents duplicate webhook processing)
CREATE TABLE IF NOT EXISTS public.paystack_webhook_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_key text NOT NULL UNIQUE,
  event_type text NOT NULL,
  reference text,
  payload jsonb NOT NULL,
  processed_at timestamptz NOT NULL DEFAULT now()
);

-- Keep updated_at current
CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_rooms_touch ON public.rooms;
CREATE TRIGGER trg_rooms_touch BEFORE UPDATE ON public.rooms
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

DROP TRIGGER IF EXISTS trg_bookings_touch ON public.bookings;
CREATE TRIGGER trg_bookings_touch BEFORE UPDATE ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

DROP TRIGGER IF EXISTS trg_payments_touch ON public.payments;
CREATE TRIGGER trg_payments_touch BEFORE UPDATE ON public.payments
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- ============================================================================
-- Security: Enable Row Level Security (RLS)
-- Public browser clients cannot read bookings or customer PII directly.
-- Vercel Serverless Functions use SUPABASE_SERVICE_ROLE_KEY for server checks.
-- ============================================================================
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.paystack_webhook_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read active rooms" ON public.rooms;
CREATE POLICY "Public can read active rooms"
  ON public.rooms
  FOR SELECT
  TO anon, authenticated
  USING (is_available = true);

DROP POLICY IF EXISTS "Authenticated admins can view own admin record" ON public.admin_users;
CREATE POLICY "Authenticated admins can view own admin record"
  ON public.admin_users
  FOR SELECT
  TO authenticated
  USING (lower(email) = lower(COALESCE(auth.jwt() ->> 'email', '')));

-- Minimal server-side table grants strictly for service_role (keeps anon/authenticated locked out)
GRANT USAGE ON SCHEMA public TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  public.rooms,
  public.admin_users,
  public.bookings,
  public.payments,
  public.paystack_webhook_events
TO service_role;

-- ============================================================================
-- Atomic Availability Check Function
-- ============================================================================
CREATE OR REPLACE FUNCTION public.check_room_availability(
  p_room_id text,
  p_check_in date,
  p_check_out date,
  p_rooms_requested integer DEFAULT 1,
  p_exclude_booking_id uuid DEFAULT NULL
)
RETURNS TABLE (
  available boolean,
  total_units integer,
  booked_units integer,
  remaining_units integer,
  reason text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_room public.rooms%ROWTYPE;
  v_booked integer := 0;
  v_remaining integer := 0;
BEGIN
  IF p_check_in IS NULL OR p_check_out IS NULL OR p_check_out <= p_check_in THEN
    RETURN QUERY SELECT false, 0, 0, 0, 'Check-out date must be after check-in date.';
    RETURN;
  END IF;

  IF p_rooms_requested IS NULL OR p_rooms_requested < 1 THEN
    RETURN QUERY SELECT false, 0, 0, 0, 'At least 1 room is required.';
    RETURN;
  END IF;

  SELECT * INTO v_room FROM public.rooms WHERE id = p_room_id;
  IF NOT FOUND THEN
    RETURN QUERY SELECT false, 0, 0, 0, 'Selected room was not found.';
    RETURN;
  END IF;

  IF NOT v_room.is_available OR v_room.total_units <= 0 THEN
    RETURN QUERY SELECT false, v_room.total_units, 0, 0, 'This room category is currently closed for online bookings.';
    RETURN;
  END IF;

  SELECT COALESCE(SUM(b.rooms_count), 0)::integer
    INTO v_booked
    FROM public.bookings b
   WHERE b.room_id = p_room_id
     AND b.check_in_date < p_check_out
     AND b.check_out_date > p_check_in
     AND (p_exclude_booking_id IS NULL OR b.id <> p_exclude_booking_id)
     AND (
       b.booking_status IN ('confirmed', 'checked_in')
       OR (
         b.booking_status = 'pending'
         AND b.payment_status = 'pending'
         AND b.expires_at IS NOT NULL
         AND b.expires_at > now()
       )
     );

  v_remaining := GREATEST(0, v_room.total_units - v_booked);

  IF v_remaining < p_rooms_requested THEN
    RETURN QUERY SELECT
      false,
      v_room.total_units,
      v_booked,
      v_remaining,
      CASE
        WHEN v_remaining = 0 THEN 'No units remain for the selected dates. Please choose different dates or another suite.'
        ELSE format('Only %s unit(s) available for the selected dates.', v_remaining)
      END;
    RETURN;
  END IF;

  RETURN QUERY SELECT true, v_room.total_units, v_booked, v_remaining, 'Available'::text;
END;
$$;

-- ============================================================================
-- Atomic Pending Booking + Checkout Hold Creation (prevents double-booking race)
-- ============================================================================
CREATE OR REPLACE FUNCTION public.create_pending_booking_atomic(
  p_booking_reference text,
  p_payment_reference text,
  p_room_id text,
  p_rooms_count integer,
  p_check_in date,
  p_check_out date,
  p_adults integer,
  p_children integer,
  p_guest_name text,
  p_guest_email text,
  p_guest_phone text,
  p_special_requests text DEFAULT NULL,
  p_paystack_mode text DEFAULT 'test',
  p_hold_minutes integer DEFAULT 15
)
RETURNS TABLE (
  ok boolean,
  error_message text,
  booking_id uuid,
  booking_reference text,
  payment_reference text,
  room_name text,
  nights integer,
  price_per_night_ngn integer,
  total_amount_ngn integer,
  amount_kobo bigint
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_room public.rooms%ROWTYPE;
  v_booked integer := 0;
  v_remaining integer := 0;
  v_nights integer := 0;
  v_total_ngn integer := 0;
  v_amount_kobo bigint := 0;
  v_booking_id uuid;
BEGIN
  IF p_check_in IS NULL OR p_check_out IS NULL OR p_check_out <= p_check_in THEN
    RETURN QUERY SELECT false, 'Check-out date must be after check-in date.', NULL::uuid, NULL::text, NULL::text, NULL::text, 0, 0, 0, 0::bigint;
    RETURN;
  END IF;

  -- Serialize availability checks per room_id for the duration of this transaction
  PERFORM pg_advisory_xact_lock(hashtext(p_room_id));

  SELECT * INTO v_room FROM public.rooms WHERE id = p_room_id;
  IF NOT FOUND OR NOT v_room.is_available OR v_room.total_units <= 0 THEN
    RETURN QUERY SELECT false, 'Selected room is unavailable.', NULL::uuid, NULL::text, NULL::text, NULL::text, 0, 0, 0, 0::bigint;
    RETURN;
  END IF;

  IF p_rooms_count < 1 OR p_rooms_count > v_room.total_units THEN
    RETURN QUERY SELECT false, format('Requested room count exceeds available inventory (%s max).', v_room.total_units), NULL::uuid, NULL::text, NULL::text, NULL::text, 0, 0, 0, 0::bigint;
    RETURN;
  END IF;

  IF (p_adults + p_children) > (v_room.max_occupancy * p_rooms_count) THEN
    RETURN QUERY SELECT false, format('Guest count exceeds room capacity (max %s guests per room).', v_room.max_occupancy), NULL::uuid, NULL::text, NULL::text, NULL::text, 0, 0, 0, 0::bigint;
    RETURN;
  END IF;

  SELECT COALESCE(SUM(b.rooms_count), 0)::integer
    INTO v_booked
    FROM public.bookings b
   WHERE b.room_id = p_room_id
     AND b.check_in_date < p_check_out
     AND b.check_out_date > p_check_in
     AND (
       b.booking_status IN ('confirmed', 'checked_in')
       OR (
         b.booking_status = 'pending'
         AND b.payment_status = 'pending'
         AND b.expires_at IS NOT NULL
         AND b.expires_at > now()
       )
     );

  v_remaining := GREATEST(0, v_room.total_units - v_booked);
  IF v_remaining < p_rooms_count THEN
    RETURN QUERY SELECT false, 'Selected room is no longer available for those dates.', NULL::uuid, NULL::text, NULL::text, NULL::text, 0, 0, 0, 0::bigint;
    RETURN;
  END IF;

  v_nights := (p_check_out - p_check_in);
  v_total_ngn := v_room.price_per_night * v_nights * p_rooms_count;
  v_amount_kobo := v_total_ngn::bigint * 100;

  INSERT INTO public.bookings (
    booking_reference, room_id, room_name, category_name, rooms_count,
    check_in_date, check_out_date, nights, adults, children,
    guest_name, guest_email, guest_phone, special_requests,
    price_per_night_ngn, total_amount_ngn, currency,
    booking_status, payment_status, paystack_reference, expires_at
  )
  VALUES (
    p_booking_reference, v_room.id, v_room.name, v_room.category_name, p_rooms_count,
    p_check_in, p_check_out, v_nights, p_adults, p_children,
    p_guest_name, p_guest_email, p_guest_phone, p_special_requests,
    v_room.price_per_night, v_total_ngn, 'NGN',
    'pending', 'pending', p_payment_reference, now() + make_interval(mins => p_hold_minutes)
  )
  RETURNING id INTO v_booking_id;

  INSERT INTO public.payments (
    booking_id, booking_reference, provider, reference,
    amount_kobo, amount_ngn, currency, status, paystack_mode
  )
  VALUES (
    v_booking_id, p_booking_reference, 'paystack', p_payment_reference,
    v_amount_kobo, v_total_ngn, 'NGN', 'pending', p_paystack_mode
  );

  RETURN QUERY SELECT
    true,
    NULL::text,
    v_booking_id,
    p_booking_reference,
    p_payment_reference,
    v_room.name,
    v_nights,
    v_room.price_per_night,
    v_total_ngn,
    v_amount_kobo;
END;
$$;

-- ============================================================================
-- Atomic Payment Verification & Booking Confirmation Settlement
-- ============================================================================
CREATE OR REPLACE FUNCTION public.settle_paystack_payment_atomic(
  p_payment_reference text,
  p_paid_amount_kobo bigint,
  p_currency text,
  p_channel text DEFAULT NULL,
  p_gateway_response text DEFAULT NULL,
  p_paystack_tx_id text DEFAULT NULL,
  p_paid_at timestamptz DEFAULT now(),
  p_raw_payload jsonb DEFAULT NULL
)
RETURNS TABLE (
  ok boolean,
  already_settled boolean,
  conflict_overbooked boolean,
  error_message text,
  booking_id uuid
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_payment public.payments%ROWTYPE;
  v_booking public.bookings%ROWTYPE;
  v_room public.rooms%ROWTYPE;
  v_booked integer := 0;
  v_remaining integer := 0;
BEGIN
  SELECT * INTO v_payment FROM public.payments WHERE reference = p_payment_reference;
  IF NOT FOUND THEN
    RETURN QUERY SELECT false, false, false, 'Payment reference not found.', NULL::uuid;
    RETURN;
  END IF;

  SELECT * INTO v_booking FROM public.bookings WHERE id = v_payment.booking_id;
  IF NOT FOUND THEN
    RETURN QUERY SELECT false, false, false, 'Associated booking not found.', NULL::uuid;
    RETURN;
  END IF;

  PERFORM pg_advisory_xact_lock(hashtext(v_booking.room_id));

  -- Re-fetch after acquiring lock
  SELECT * INTO v_payment FROM public.payments WHERE id = v_payment.id;
  SELECT * INTO v_booking FROM public.bookings WHERE id = v_booking.id;

  IF v_payment.status = 'paid' AND v_booking.payment_status = 'paid' THEN
    RETURN QUERY SELECT true, true, false, NULL::text, v_booking.id;
    RETURN;
  END IF;

  IF upper(COALESCE(p_currency, '')) <> 'NGN' THEN
    RETURN QUERY SELECT false, false, false, 'Currency mismatch during verification.', v_booking.id;
    RETURN;
  END IF;

  IF p_paid_amount_kobo <> v_payment.amount_kobo THEN
    RETURN QUERY SELECT false, false, false, 'Paid amount does not match booking total.', v_booking.id;
    RETURN;
  END IF;

  SELECT * INTO v_room FROM public.rooms WHERE id = v_booking.room_id;
  SELECT COALESCE(SUM(b.rooms_count), 0)::integer
    INTO v_booked
    FROM public.bookings b
   WHERE b.room_id = v_booking.room_id
     AND b.id <> v_booking.id
     AND b.check_in_date < v_booking.check_out_date
     AND b.check_out_date > v_booking.check_in_date
     AND (
       b.booking_status IN ('confirmed', 'checked_in')
       OR (
         b.booking_status = 'pending'
         AND b.payment_status = 'pending'
         AND b.expires_at IS NOT NULL
         AND b.expires_at > now()
       )
     );

  v_remaining := GREATEST(0, v_room.total_units - v_booked);

  -- Update payment record as paid since Paystack verified funds
  UPDATE public.payments
     SET status = 'paid',
         channel = COALESCE(p_channel, channel),
         gateway_response = COALESCE(p_gateway_response, gateway_response),
         paystack_transaction_id = COALESCE(p_paystack_tx_id, paystack_transaction_id),
         paid_at = COALESCE(p_paid_at, now()),
         verified_at = now(),
         raw_payload = COALESCE(p_raw_payload, raw_payload)
   WHERE id = v_payment.id;

  IF v_remaining < v_booking.rooms_count OR v_booking.booking_status = 'cancelled' THEN
    -- Rare edge case: checkout hold expired and unit was booked before delayed payment completed
    UPDATE public.bookings
       SET payment_status = 'paid',
           paid_at = COALESCE(p_paid_at, now()),
           admin_notes = TRIM(BOTH FROM COALESCE(admin_notes, '') || E'\n[Alert] Payment verified after room lock expired or booking was cancelled. Review for reassignment or refund.')
     WHERE id = v_booking.id;

    RETURN QUERY SELECT false, false, true, 'Payment verified, but room unit was booked after checkout hold expired. Hotel team will contact guest immediately.', v_booking.id;
    RETURN;
  END IF;

  UPDATE public.bookings
     SET payment_status = 'paid',
         booking_status = 'confirmed',
         paid_at = COALESCE(p_paid_at, now()),
         confirmed_at = COALESCE(confirmed_at, now()),
         expires_at = NULL
   WHERE id = v_booking.id;

  RETURN QUERY SELECT true, false, false, NULL::text, v_booking.id;
END;
$$;
