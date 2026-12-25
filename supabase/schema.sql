-- Meridian Sky — Complete Supabase PostgreSQL Schema
-- Covers all 19 relational tables, foreign keys, constraints, indexes, and Row-Level Security (RLS).

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Users (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  nationality TEXT DEFAULT 'Pakistan',
  cnic_or_passport TEXT,
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Airlines (exactly 6 supported airlines)
CREATE TABLE IF NOT EXISTS public.airlines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code CHAR(2) UNIQUE NOT NULL,
  name TEXT NOT NULL,
  short_name TEXT NOT NULL,
  country TEXT NOT NULL,
  hub_airport CHAR(3) NOT NULL,
  description TEXT NOT NULL,
  brand_color TEXT NOT NULL DEFAULT '#102C4E',
  baggage_summary TEXT NOT NULL,
  refund_policy_summary TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Airports
CREATE TABLE IF NOT EXISTS public.airports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code CHAR(3) UNIQUE NOT NULL,
  name TEXT NOT NULL,
  city TEXT NOT NULL,
  country TEXT NOT NULL,
  is_domestic BOOLEAN NOT NULL DEFAULT FALSE,
  timezone TEXT NOT NULL DEFAULT 'Asia/Karachi',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Cabin Classes
CREATE TABLE IF NOT EXISTS public.cabin_classes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL CHECK (code IN ('Economy', 'Premium Economy', 'Business')),
  display_name TEXT NOT NULL,
  fare_multiplier NUMERIC(5,2) NOT NULL DEFAULT 1.00,
  priority_boarding BOOLEAN NOT NULL DEFAULT FALSE,
  lounge_access BOOLEAN NOT NULL DEFAULT FALSE
);

-- 5. Routes
CREATE TABLE IF NOT EXISTS public.routes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  origin_code CHAR(3) NOT NULL REFERENCES public.airports(code) ON DELETE RESTRICT,
  destination_code CHAR(3) NOT NULL REFERENCES public.airports(code) ON DELETE RESTRICT,
  distance_km INTEGER NOT NULL CHECK (distance_km > 0),
  typical_duration_minutes INTEGER NOT NULL CHECK (typical_duration_minutes > 0),
  is_international BOOLEAN NOT NULL DEFAULT TRUE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  UNIQUE (origin_code, destination_code),
  CHECK (origin_code <> destination_code)
);

-- 6. Flights
CREATE TABLE IF NOT EXISTS public.flights (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  airline_id UUID NOT NULL REFERENCES public.airlines(id) ON DELETE RESTRICT,
  route_id UUID NOT NULL REFERENCES public.routes(id) ON DELETE RESTRICT,
  flight_number TEXT NOT NULL,
  aircraft_type TEXT NOT NULL,
  departure_time TIME NOT NULL,
  arrival_time TIME NOT NULL,
  duration_minutes INTEGER NOT NULL CHECK (duration_minutes > 0),
  stops INTEGER NOT NULL DEFAULT 0 CHECK (stops >= 0),
  operating_days TEXT[] NOT NULL DEFAULT ARRAY['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (airline_id, flight_number)
);

-- 7. Flight Inventory (date & cabin seat counts)
CREATE TABLE IF NOT EXISTS public.flight_inventory (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  flight_id UUID NOT NULL REFERENCES public.flights(id) ON DELETE CASCADE,
  travel_date DATE NOT NULL,
  cabin_class_id UUID NOT NULL REFERENCES public.cabin_classes(id) ON DELETE RESTRICT,
  total_seats INTEGER NOT NULL CHECK (total_seats > 0),
  available_seats INTEGER NOT NULL CHECK (available_seats >= 0 AND available_seats <= total_seats),
  UNIQUE (flight_id, travel_date, cabin_class_id)
);

-- 8. Fare Rules (route & airline specific base fares from Excel dataset)
CREATE TABLE IF NOT EXISTS public.fare_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  airline_id UUID NOT NULL REFERENCES public.airlines(id) ON DELETE CASCADE,
  flight_id UUID REFERENCES public.flights(id) ON DELETE CASCADE,
  route_id UUID NOT NULL REFERENCES public.routes(id) ON DELETE CASCADE,
  cabin_class TEXT NOT NULL CHECK (cabin_class IN ('Economy', 'Premium Economy', 'Business')),
  passenger_type TEXT NOT NULL CHECK (passenger_type IN ('Adult', 'Child')),
  base_fare_pkr NUMERIC(12,2) NOT NULL CHECK (base_fare_pkr >= 0),
  refundable_surcharge_pkr NUMERIC(12,2) NOT NULL DEFAULT 0,
  cancellation_fee_refundable_pkr NUMERIC(12,2) NOT NULL DEFAULT 0,
  cancellation_fee_non_refundable_pkr NUMERIC(12,2) NOT NULL DEFAULT 0,
  change_fee_pkr NUMERIC(12,2) NOT NULL DEFAULT 0,
  included_cabin_bag_kg INTEGER NOT NULL DEFAULT 7,
  included_checked_bag_kg INTEGER NOT NULL DEFAULT 20,
  refund_conditions TEXT NOT NULL,
  cancellation_conditions TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Baggage Options
CREATE TABLE IF NOT EXISTS public.baggage_options (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  airline_id UUID NOT NULL REFERENCES public.airlines(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  weight_kg INTEGER NOT NULL CHECK (weight_kg >= 0),
  pieces INTEGER NOT NULL DEFAULT 1,
  price_pkr NUMERIC(12,2) NOT NULL CHECK (price_pkr >= 0),
  option_type TEXT NOT NULL CHECK (option_type IN ('none', 'included', 'additional'))
);

-- 10. Seats (aircraft layout template)
CREATE TABLE IF NOT EXISTS public.seats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  flight_id UUID NOT NULL REFERENCES public.flights(id) ON DELETE CASCADE,
  seat_number TEXT NOT NULL,
  cabin_class TEXT NOT NULL CHECK (cabin_class IN ('Economy', 'Premium Economy', 'Business')),
  category TEXT NOT NULL CHECK (category IN ('Standard', 'Premium', 'Extra Legroom')),
  charge_pkr NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (charge_pkr >= 0),
  UNIQUE (flight_id, seat_number)
);

-- 11. Booking Channels
CREATE TABLE IF NOT EXISTS public.booking_channels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT UNIQUE NOT NULL CHECK (name IN ('Website', 'Mobile App', 'Travel Agency', 'Airport Counter')),
  description TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE
);

-- 12. Tax Configuration
CREATE TABLE IF NOT EXISTS public.tax_configuration (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rule_key TEXT UNIQUE NOT NULL,
  label TEXT NOT NULL,
  rate_percent NUMERIC(5,2) NOT NULL CHECK (rate_percent >= 0 AND rate_percent <= 100),
  applicable_payment_methods TEXT[] NOT NULL DEFAULT ARRAY['Credit Card', 'Debit Card'],
  description TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. Bookings
CREATE TABLE IF NOT EXISTS public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_reference TEXT UNIQUE NOT NULL,
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  trip_type TEXT NOT NULL CHECK (trip_type IN ('one-way', 'round-trip')),
  outbound_flight_id UUID NOT NULL REFERENCES public.flights(id) ON DELETE RESTRICT,
  outbound_date DATE NOT NULL,
  return_flight_id UUID REFERENCES public.flights(id) ON DELETE RESTRICT,
  return_date DATE,
  cabin_class TEXT NOT NULL CHECK (cabin_class IN ('Economy', 'Premium Economy', 'Business')),
  refundability TEXT NOT NULL CHECK (refundability IN ('refundable', 'non-refundable')),
  booking_channel TEXT NOT NULL DEFAULT 'Website' REFERENCES public.booking_channels(name),
  baggage_option_label TEXT NOT NULL,
  base_fare_total_pkr NUMERIC(12,2) NOT NULL CHECK (base_fare_total_pkr >= 0),
  refundable_charge_pkr NUMERIC(12,2) NOT NULL DEFAULT 0,
  baggage_charge_pkr NUMERIC(12,2) NOT NULL DEFAULT 0,
  seat_charge_pkr NUMERIC(12,2) NOT NULL DEFAULT 0,
  eligible_subtotal_pkr NUMERIC(12,2) NOT NULL CHECK (eligible_subtotal_pkr >= 0),
  local_card_tax_pkr NUMERIC(12,2) NOT NULL DEFAULT 0,
  total_amount_pkr NUMERIC(12,2) NOT NULL CHECK (total_amount_pkr >= 0),
  status TEXT NOT NULL DEFAULT 'Confirmed' CHECK (status IN ('Pending', 'Confirmed', 'Cancellation Requested', 'Modification Requested', 'Cancelled')),
  contact_email TEXT NOT NULL,
  contact_phone TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 14. Passengers
CREATE TABLE IF NOT EXISTS public.passengers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  passenger_type TEXT NOT NULL CHECK (passenger_type IN ('Adult', 'Child')),
  date_of_birth DATE NOT NULL,
  gender TEXT NOT NULL CHECK (gender IN ('Male', 'Female', 'Other')),
  nationality TEXT NOT NULL,
  document_number TEXT NOT NULL,
  email TEXT,
  mobile_number TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 15. Booking Passengers (junction)
CREATE TABLE IF NOT EXISTS public.booking_passengers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  passenger_id UUID NOT NULL REFERENCES public.passengers(id) ON DELETE RESTRICT,
  outbound_seat TEXT,
  return_seat TEXT,
  ticket_number TEXT UNIQUE,
  UNIQUE (booking_id, passenger_id)
);

-- 16. Seat Reservations (concurrency-safe uniqueness prevents double booking)
CREATE TABLE IF NOT EXISTS public.seat_reservations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  flight_id UUID NOT NULL REFERENCES public.flights(id) ON DELETE CASCADE,
  travel_date DATE NOT NULL,
  seat_number TEXT NOT NULL,
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  reserved_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (flight_id, travel_date, seat_number)
);

-- 17. Payments (never stores raw card numbers or CVV)
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE RESTRICT,
  payment_method TEXT NOT NULL CHECK (payment_method IN ('Credit Card', 'Debit Card', 'Bank Transfer', 'Mobile Wallet', 'Cash')),
  amount_pkr NUMERIC(12,2) NOT NULL CHECK (amount_pkr >= 0),
  tax_applied_pkr NUMERIC(12,2) NOT NULL DEFAULT 0,
  card_last4 CHAR(4),
  gateway_reference TEXT UNIQUE,
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Successful', 'Failed', 'Refunded')),
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 18. Refunds
CREATE TABLE IF NOT EXISTS public.refunds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE RESTRICT,
  payment_id UUID NOT NULL REFERENCES public.payments(id) ON DELETE RESTRICT,
  requested_reason TEXT NOT NULL,
  refund_amount_pkr NUMERIC(12,2) NOT NULL CHECK (refund_amount_pkr >= 0),
  penalty_amount_pkr NUMERIC(12,2) NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'Requested' CHECK (status IN ('Requested', 'Approved', 'Processed', 'Rejected')),
  processed_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 19. Travel Policies
CREATE TABLE IF NOT EXISTS public.travel_policies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  content TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Performance indexes
CREATE INDEX IF NOT EXISTS idx_flights_route ON public.flights(route_id);
CREATE INDEX IF NOT EXISTS idx_flights_airline ON public.flights(airline_id);
CREATE INDEX IF NOT EXISTS idx_bookings_reference ON public.bookings(booking_reference);
CREATE INDEX IF NOT EXISTS idx_bookings_user ON public.bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_seat_res_lookup ON public.seat_reservations(flight_id, travel_date);
CREATE INDEX IF NOT EXISTS idx_payments_booking ON public.payments(booking_id);
CREATE INDEX IF NOT EXISTS idx_fare_rules_route_airline ON public.fare_rules(route_id, airline_id, cabin_class);

-- Enable Row-Level Security (RLS)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.passengers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_passengers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.refunds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.airlines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.airports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.routes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.flights ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fare_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.baggage_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.travel_policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tax_configuration ENABLE ROW LEVEL SECURITY;

-- Public read policies for catalog data
CREATE POLICY "Public read airlines" ON public.airlines FOR SELECT USING (TRUE);
CREATE POLICY "Public read airports" ON public.airports FOR SELECT USING (TRUE);
CREATE POLICY "Public read routes" ON public.routes FOR SELECT USING (TRUE);
CREATE POLICY "Public read flights" ON public.flights FOR SELECT USING (TRUE);
CREATE POLICY "Public read fare_rules" ON public.fare_rules FOR SELECT USING (TRUE);
CREATE POLICY "Public read baggage_options" ON public.baggage_options FOR SELECT USING (TRUE);
CREATE POLICY "Public read travel_policies" ON public.travel_policies FOR SELECT USING (TRUE);
CREATE POLICY "Public read active tax" ON public.tax_configuration FOR SELECT USING (TRUE);

-- Authenticated user policies
CREATE POLICY "Users read own profile" ON public.users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users update own profile" ON public.users FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users read own bookings" ON public.bookings FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Admins manage all bookings" ON public.bookings FOR ALL USING (
  EXISTS (SELECT 1 FROM public.users u WHERE u.id = auth.uid() AND u.role = 'admin')
);
CREATE POLICY "Admins manage flights" ON public.flights FOR ALL USING (
  EXISTS (SELECT 1 FROM public.users u WHERE u.id = auth.uid() AND u.role = 'admin')
);
CREATE POLICY "Admins manage fares" ON public.fare_rules FOR ALL USING (
  EXISTS (SELECT 1 FROM public.users u WHERE u.id = auth.uid() AND u.role = 'admin')
);
CREATE POLICY "Admins manage tax" ON public.tax_configuration FOR ALL USING (
  EXISTS (SELECT 1 FROM public.users u WHERE u.id = auth.uid() AND u.role = 'admin')
);

-- Seed default tax configuration (10% local Pakistani credit & debit card rule)
INSERT INTO public.tax_configuration (rule_key, label, rate_percent, applicable_payment_methods, description)
VALUES (
  'local_card_tax',
  'Local Pakistani Card Tax',
  10.00,
  ARRAY['Credit Card', 'Debit Card'],
  'Additional 10% tax applied to eligible local credit card and debit card payments. Does not apply to bank transfer, mobile wallet, or cash payments.'
)
ON CONFLICT (rule_key) DO NOTHING;

-- Seed booking channels
INSERT INTO public.booking_channels (name, description) VALUES
  ('Website', 'Direct customer bookings made through the Meridian Sky web portal'),
  ('Mobile App', 'Customer bookings made via mobile application'),
  ('Travel Agency', 'Partner agency bookings entered by authorised staff'),
  ('Airport Counter', 'Walk-in ticketing issued at airport service counters')
ON CONFLICT (name) DO NOTHING;

-- Seed cabin classes
INSERT INTO public.cabin_classes (code, display_name, fare_multiplier, priority_boarding, lounge_access) VALUES
  ('Economy', 'Economy', 1.00, FALSE, FALSE),
  ('Premium Economy', 'Premium Economy', 1.45, TRUE, FALSE),
  ('Business', 'Business', 2.65, TRUE, TRUE)
ON CONFLICT (code) DO NOTHING;

-- Seed the exact 6 supported airlines
INSERT INTO public.airlines (code, name, short_name, country, hub_airport, description, brand_color, baggage_summary, refund_policy_summary) VALUES
  ('TK', 'Turkish Airlines', 'Turkish Airlines', 'Turkey', 'IST', 'Global network connecting Pakistan to Europe, the Americas, and Asia via Istanbul.', '#B91C1C', '7 kg cabin + 30 kg checked (Economy)', 'Refundable fares allow cancellation before departure with airline fee.'),
  ('PA', 'Airblue', 'Airblue', 'Pakistan', 'ISB', 'Leading Pakistani private carrier offering reliable domestic and Gulf connections.', '#0F4C81', '7 kg cabin + 20 kg checked (Value)', 'Flexible fares eligible for partial refund; promo fares non-refundable.'),
  ('QR', 'Qatar Airways', 'Qatar Airways', 'Qatar', 'DOH', 'Five-star international airline linking Pakistan to over 160 destinations via Doha.', '#5C0632', '7 kg cabin + 25–30 kg checked (Economy)', 'Airline fare rules determine refund penalty by booking class.'),
  ('EK', 'Emirates', 'Emirates', 'UAE', 'DXB', 'International long-haul carrier flying from Karachi, Lahore, Islamabad, and Peshawar via Dubai.', '#C8102E', '7 kg cabin + 25–35 kg checked (Economy)', 'Flex and Flex Plus fares qualify for refund subject to fare conditions.'),
  ('EY', 'Etihad Airways', 'Etihad Airways', 'UAE', 'AUH', 'Abu Dhabi-based international airline serving key routes across the Gulf, UK, and North America.', '#9C7C38', '7 kg cabin + 23–30 kg checked (Economy)', 'Value and Comfort fares carry differing cancellation penalties.'),
  ('PK', 'Pakistan International Airlines (PIA)', 'PIA', 'Pakistan', 'KHI', 'Pakistan''s national flag carrier connecting domestic hubs with the Middle East, UK, and Canada.', '#006747', '7 kg cabin + 20–32 kg checked (Economy)', 'Refunds processed per PIA tariff rules and ticket validity period.')
ON CONFLICT (code) DO NOTHING;
