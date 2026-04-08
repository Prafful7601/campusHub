CREATE EXTENSION IF NOT EXISTS pgcrypto;

DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('student', 'vendor', 'delivery_partner', 'admin');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE vendor_type AS ENUM ('canteen', 'hostel_store', 'print_shop', 'pharmacy');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE vendor_status AS ENUM ('pending_approval', 'approved', 'rejected', 'suspended');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE order_status AS ENUM ('pending', 'confirmed', 'preparing', 'ready_for_pickup', 'out_for_delivery', 'delivered', 'cancelled');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE payment_method AS ENUM ('wallet', 'razorpay', 'cash');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE payment_status AS ENUM ('pending', 'authorized', 'paid', 'failed', 'refunded');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE delivery_status AS ENUM ('pending_assignment', 'assigned', 'accepted', 'picked_up', 'delivered', 'cancelled');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE print_color_mode AS ENUM ('black_and_white', 'color');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE print_job_status AS ENUM ('uploaded', 'queued', 'printing', 'ready', 'completed', 'cancelled');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE wallet_transaction_type AS ENUM ('credit', 'debit', 'refund', 'payout');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE wallet_transaction_status AS ENUM ('pending', 'completed', 'failed');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE doctor_slot_status AS ENUM ('available', 'busy', 'off_duty');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

CREATE TABLE IF NOT EXISTS campuses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code varchar(50) UNIQUE NOT NULL,
  name varchar(120) NOT NULL,
  city varchar(80) NOT NULL,
  state varchar(80) NOT NULL,
  country varchar(80) NOT NULL DEFAULT 'India',
  timezone varchar(64) NOT NULL DEFAULT 'Asia/Kolkata',
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NULL,
  updated_by uuid NULL
);

CREATE TABLE IF NOT EXISTS campus_zones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campus_id uuid NOT NULL REFERENCES campuses(id) ON DELETE CASCADE,
  name varchar(120) NOT NULL,
  type varchar(50) NOT NULL DEFAULT 'residential',
  delivery_eta_minutes integer NOT NULL DEFAULT 20,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NULL,
  updated_by uuid NULL
);

CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campus_id uuid NOT NULL REFERENCES campuses(id) ON DELETE CASCADE,
  email varchar(180) UNIQUE NOT NULL,
  phone varchar(20) UNIQUE NOT NULL,
  full_name varchar(120) NOT NULL,
  role user_role NOT NULL DEFAULT 'student',
  password_hash text NOT NULL,
  zone_id uuid NULL REFERENCES campus_zones(id) ON DELETE SET NULL,
  fcm_token text NULL,
  is_active boolean NOT NULL DEFAULT true,
  last_login_at timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NULL,
  updated_by uuid NULL
);

CREATE TABLE IF NOT EXISTS vendors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campus_id uuid NOT NULL REFERENCES campuses(id) ON DELETE CASCADE,
  zone_id uuid NOT NULL REFERENCES campus_zones(id) ON DELETE RESTRICT,
  name varchar(140) NOT NULL,
  slug varchar(140) UNIQUE NOT NULL,
  type vendor_type NOT NULL,
  status vendor_status NOT NULL DEFAULT 'pending_approval',
  is_open boolean NOT NULL DEFAULT false,
  minimum_order_amount numeric(10,2) NOT NULL DEFAULT 0,
  delivery_fee numeric(10,2) NOT NULL DEFAULT 0,
  average_prep_minutes integer NOT NULL DEFAULT 15,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NULL,
  updated_by uuid NULL
);

CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campus_id uuid NOT NULL REFERENCES campuses(id) ON DELETE CASCADE,
  vendor_id uuid NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
  name varchar(160) NOT NULL,
  description text NULL,
  category varchar(80) NOT NULL,
  sku varchar(80) NULL,
  price numeric(10,2) NOT NULL,
  currency varchar(10) NOT NULL DEFAULT 'INR',
  inventory_count integer NOT NULL DEFAULT 0,
  is_available boolean NOT NULL DEFAULT true,
  image_url text NULL,
  tags jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NULL,
  updated_by uuid NULL
);

CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campus_id uuid NOT NULL REFERENCES campuses(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  vendor_id uuid NOT NULL REFERENCES vendors(id) ON DELETE RESTRICT,
  zone_id uuid NOT NULL REFERENCES campus_zones(id) ON DELETE RESTRICT,
  type varchar(50) NOT NULL,
  status order_status NOT NULL DEFAULT 'pending',
  fulfillment_type varchar(40) NOT NULL DEFAULT 'delivery',
  payment_method payment_method NOT NULL,
  payment_status payment_status NOT NULL DEFAULT 'pending',
  subtotal numeric(10,2) NOT NULL,
  delivery_fee numeric(10,2) NOT NULL DEFAULT 0,
  platform_fee numeric(10,2) NOT NULL DEFAULT 0,
  total numeric(10,2) NOT NULL,
  notes text NULL,
  scheduled_for timestamptz NULL,
  accepted_at timestamptz NULL,
  prepared_at timestamptz NULL,
  delivered_at timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NULL,
  updated_by uuid NULL
);

CREATE TABLE IF NOT EXISTS order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id uuid NULL REFERENCES products(id) ON DELETE SET NULL,
  snapshot jsonb NOT NULL,
  quantity integer NOT NULL,
  unit_price numeric(10,2) NOT NULL,
  total_price numeric(10,2) NOT NULL,
  instructions text NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NULL,
  updated_by uuid NULL
);

CREATE TABLE IF NOT EXISTS deliveries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL UNIQUE REFERENCES orders(id) ON DELETE CASCADE,
  campus_id uuid NOT NULL REFERENCES campuses(id) ON DELETE CASCADE,
  partner_id uuid NULL REFERENCES users(id) ON DELETE SET NULL,
  pickup_zone_id uuid NOT NULL REFERENCES campus_zones(id) ON DELETE RESTRICT,
  drop_zone_id uuid NOT NULL REFERENCES campus_zones(id) ON DELETE RESTRICT,
  status delivery_status NOT NULL DEFAULT 'pending_assignment',
  route_score numeric(10,2) NOT NULL DEFAULT 0,
  earning_amount numeric(10,2) NOT NULL DEFAULT 0,
  assigned_at timestamptz NULL,
  picked_up_at timestamptz NULL,
  delivered_at timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NULL,
  updated_by uuid NULL
);

CREATE TABLE IF NOT EXISTS print_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campus_id uuid NOT NULL REFERENCES campuses(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  vendor_id uuid NOT NULL REFERENCES vendors(id) ON DELETE RESTRICT,
  order_id uuid NULL REFERENCES orders(id) ON DELETE SET NULL,
  file_key text NOT NULL,
  original_filename varchar(255) NOT NULL,
  copies_count integer NOT NULL DEFAULT 1,
  color_mode print_color_mode NOT NULL DEFAULT 'black_and_white',
  paper_size varchar(20) NOT NULL DEFAULT 'A4',
  page_count integer NOT NULL DEFAULT 1,
  pickup_time timestamptz NULL,
  estimated_cost numeric(10,2) NOT NULL,
  status print_job_status NOT NULL DEFAULT 'uploaded',
  instructions text NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NULL,
  updated_by uuid NULL
);

CREATE TABLE IF NOT EXISTS wallets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  balance numeric(10,2) NOT NULL DEFAULT 0,
  currency varchar(10) NOT NULL DEFAULT 'INR',
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NULL,
  updated_by uuid NULL
);

CREATE TABLE IF NOT EXISTS wallet_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_id uuid NOT NULL REFERENCES wallets(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  order_id uuid NULL REFERENCES orders(id) ON DELETE SET NULL,
  type wallet_transaction_type NOT NULL,
  status wallet_transaction_status NOT NULL DEFAULT 'pending',
  amount numeric(10,2) NOT NULL,
  reference varchar(120) NOT NULL,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NULL,
  updated_by uuid NULL
);

CREATE TABLE IF NOT EXISTS doctor_schedule (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campus_id uuid NOT NULL REFERENCES campuses(id) ON DELETE CASCADE,
  zone_id uuid NOT NULL REFERENCES campus_zones(id) ON DELETE RESTRICT,
  doctor_name varchar(120) NOT NULL,
  specialization varchar(120) NOT NULL,
  available_from timestamptz NOT NULL,
  available_to timestamptz NOT NULL,
  queue_length integer NOT NULL DEFAULT 0,
  status doctor_slot_status NOT NULL DEFAULT 'available',
  notes text NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NULL,
  updated_by uuid NULL
);

CREATE INDEX IF NOT EXISTS idx_users_campus_role ON users (campus_id, role);
CREATE INDEX IF NOT EXISTS idx_vendors_campus_type_status ON vendors (campus_id, type, status);
CREATE INDEX IF NOT EXISTS idx_products_vendor_available ON products (vendor_id, is_available);
CREATE INDEX IF NOT EXISTS idx_orders_student_created_at ON orders (student_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_vendor_status ON orders (vendor_id, status);
CREATE INDEX IF NOT EXISTS idx_deliveries_partner_status ON deliveries (partner_id, status);
CREATE INDEX IF NOT EXISTS idx_deliveries_campus_status ON deliveries (campus_id, status);
CREATE INDEX IF NOT EXISTS idx_print_jobs_student_status ON print_jobs (student_id, status);
CREATE INDEX IF NOT EXISTS idx_doctor_schedule_campus_time ON doctor_schedule (campus_id, available_from);
