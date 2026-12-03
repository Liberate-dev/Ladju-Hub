-- ============================================================================
-- LADJU HUB - SUPABASE POSTGRESQL SCHEMA, AUTH RPC, REALTIME & SEED DATA
-- Jalankan seluruh script ini di Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

-- 1. Aktifkan extension pgcrypto untuk hashing password mitra (bcrypt)
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 2. Tabel Akun Mitra & Karyawan (Terisolasi per Unit Bisnis)
CREATE TABLE IF NOT EXISTS public.staff_users (
  id TEXT PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  full_name TEXT NOT NULL,
  unit_role TEXT NOT NULL CHECK (unit_role IN ('WORKSHOP', 'LOGISTICS', 'DAPOERKU', 'DISTRICT', 'ADMIN_ALL')),
  unit_name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Tabel Tiket Layanan (Bengkel Motor & Dermaga Logistik)
CREATE TABLE IF NOT EXISTS public.tickets (
  ticket_id TEXT PRIMARY KEY,
  customer_name TEXT NOT NULL,
  persona_type TEXT NOT NULL CHECK (persona_type IN ('logistics', 'vehicle_owner')),
  persona_label TEXT NOT NULL,
  service_unit TEXT NOT NULL,
  cargo_detail TEXT NOT NULL DEFAULT '',
  vehicle_no TEXT NOT NULL,
  waiting_spot TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'WAITING' CHECK (status IN ('WAITING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED')),
  step_index INTEGER NOT NULL DEFAULT 0,
  steps JSONB NOT NULL DEFAULT '[]'::jsonb,
  estimated_minutes_left INTEGER NOT NULL DEFAULT 30,
  need_confirmation BOOLEAN NOT NULL DEFAULT FALSE,
  confirmation_note TEXT NOT NULL DEFAULT '',
  need_assistance BOOLEAN NOT NULL DEFAULT FALSE,
  assistance_note TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT '',
  created_at_ts TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Tabel Pesanan Kuliner (Dapoerku) & Ritel Distrik
CREATE TABLE IF NOT EXISTS public.orders (
  order_id TEXT PRIMARY KEY,
  order_scope TEXT NOT NULL CHECK (order_scope IN ('CULINARY', 'DISTRICT')),
  ticket_id TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  vehicle_no TEXT NOT NULL DEFAULT '',
  delivery_spot TEXT NOT NULL,
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  total_price INTEGER NOT NULL DEFAULT 0,
  payment_method TEXT NOT NULL DEFAULT 'TUNAI (Bayar di Kursi)',
  status TEXT NOT NULL DEFAULT 'RECEIVED' CHECK (status IN ('RECEIVED', 'COOKING', 'DELIVERING', 'COMPLETED', 'CANCELLED')),
  created_at TEXT NOT NULL DEFAULT '',
  created_at_ts TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Tabel Katalog Menu Dapoerku & Barang Toko Ritel
CREATE TABLE IF NOT EXISTS public.catalog_items (
  id TEXT PRIMARY KEY,
  group_name TEXT NOT NULL CHECK (group_name IN ('culinary', 'district')),
  category TEXT NOT NULL,
  name TEXT NOT NULL,
  price INTEGER NOT NULL DEFAULT 0,
  badge TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  prep_time TEXT NOT NULL DEFAULT '',
  available BOOLEAN NOT NULL DEFAULT TRUE,
  created_at_ts TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 6. ROW LEVEL SECURITY (RLS) & PUBLIC POLICIES
-- ============================================================================
ALTER TABLE public.staff_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.catalog_items ENABLE ROW LEVEL SECURITY;

-- staff_users TIDAK boleh di-SELECT langsung oleh browser anon demi keamanan password_hash
DROP POLICY IF EXISTS "Deny direct read on staff_users" ON public.staff_users;
CREATE POLICY "Deny direct read on staff_users"
  ON public.staff_users
  FOR SELECT
  TO anon, authenticated
  USING (FALSE);

-- Policies untuk tickets, orders, dan catalog_items agar frontend bisa membaca & mutasi realtime
DROP POLICY IF EXISTS "Public full access tickets" ON public.tickets;
CREATE POLICY "Public full access tickets"
  ON public.tickets
  FOR ALL
  TO anon, authenticated
  USING (TRUE)
  WITH CHECK (TRUE);

DROP POLICY IF EXISTS "Public full access orders" ON public.orders;
CREATE POLICY "Public full access orders"
  ON public.orders
  FOR ALL
  TO anon, authenticated
  USING (TRUE)
  WITH CHECK (TRUE);

DROP POLICY IF EXISTS "Public full access catalog_items" ON public.catalog_items;
CREATE POLICY "Public full access catalog_items"
  ON public.catalog_items
  FOR ALL
  TO anon, authenticated
  USING (TRUE)
  WITH CHECK (TRUE);

-- ============================================================================
-- 7. FUNGSI RPC LOGIN MITRA (Verifikasi Password Aman di Server PostgreSQL)
-- ============================================================================
CREATE OR REPLACE FUNCTION public.login_mitra(p_username TEXT, p_password TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_user public.staff_users%ROWTYPE;
BEGIN
  SELECT *
  INTO v_user
  FROM public.staff_users
  WHERE LOWER(username) = LOWER(TRIM(p_username))
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', FALSE, 'message', 'Username mitra tidak ditemukan.');
  END IF;

  IF v_user.password_hash <> crypt(p_password, v_user.password_hash) THEN
    RETURN jsonb_build_object('success', FALSE, 'message', 'Kata sandi salah.');
  END IF;

  RETURN jsonb_build_object(
    'success', TRUE,
    'message', 'Login berhasil.',
    'user', jsonb_build_object(
      'id', v_user.id,
      'username', v_user.username,
      'fullName', v_user.full_name,
      'unitRole', v_user.unit_role,
      'unitName', v_user.unit_name
    )
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.login_mitra(TEXT, TEXT) TO anon, authenticated;

-- ============================================================================
-- 8. AKTIFKAN SUPABASE REALTIME UNTUK SINKRONISASI INSTAN ANTAR LAYAR
-- ============================================================================
ALTER TABLE public.tickets REPLICA IDENTITY FULL;
ALTER TABLE public.orders REPLICA IDENTITY FULL;
ALTER TABLE public.catalog_items REPLICA IDENTITY FULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'tickets'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.tickets;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'orders'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.orders;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'catalog_items'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.catalog_items;
  END IF;
END $$;

-- ============================================================================
-- 9. SEED DATA AWAL (5 AKUN MITRA, TIKET AKTIF, PESANAN, & KATALOG)
-- ============================================================================
INSERT INTO public.staff_users (id, username, password_hash, full_name, unit_role, unit_name)
VALUES
  ('USR-01', 'mitra_bengkel',  crypt('ladju123', gen_salt('bf')), 'Mas Budi (Mekanik Bengkel Motor)',     'WORKSHOP',  'Bengkel Motor Ladju'),
  ('USR-02', 'mitra_logistik', crypt('ladju123', gen_salt('bf')), 'Pak Yanto (Staf Dermaga Logistik)',    'LOGISTICS', 'Toko Bangunan & Logistik'),
  ('USR-03', 'mitra_dapoerku', crypt('ladju123', gen_salt('bf')), 'Bu Siti (Kasir & Dapur Dapoerku)',     'DAPOERKU',  'Dapoerku & Toko Jus Buah'),
  ('USR-04', 'mitra_ritel',    crypt('ladju123', gen_salt('bf')), 'Mas Dimas (Kasir Ritel Distrik)',      'DISTRICT',  'Toko Perkakas & Ritel Distrik'),
  ('USR-05', 'admin_kawasan',  crypt('ladju123', gen_salt('bf')), 'Pengelola Eksekutif Kawasan Ladju',    'ADMIN_ALL', 'Seluruh Unit Bisnis Keluarga Ladju')
ON CONFLICT (username) DO NOTHING;

INSERT INTO public.tickets (
  ticket_id, customer_name, persona_type, persona_label, service_unit, cargo_detail,
  vehicle_no, waiting_spot, status, step_index, steps, estimated_minutes_left,
  need_confirmation, confirmation_note, need_assistance, assistance_note, updated_at, created_at_ts
)
VALUES
  (
    'TRK-104',
    'Pak Anton',
    'logistics',
    'Sopir Armada Logistik',
    'Toko Bahan Bangunan (Bongkar Muat Semen)',
    'Bongkar Muat 300 Sak Semen Gresik',
    'N 8842 UV (Truk Engkel)',
    'Kursi Tunggu Garasi Blok B',
    'IN_PROGRESS',
    2,
    '["Masuk Antrean & Registrasi DO", "Parkir di Dermaga Bongkar Muat", "Proses Bongkar Muat Semen", "Verifikasi & Cek Fisik Surat Jalan", "Selesai & Keluar Garasi"]'::jsonb,
    45,
    FALSE,
    'Petugas Gudang memanggil ke Loket Dermaga: Mohon cek & tanda tangan Surat Jalan (DO).',
    FALSE,
    '',
    '10:15 WIB',
    NOW() - INTERVAL '20 minutes'
  ),
  (
    'SRV-209',
    'Mbak Sari',
    'vehicle_owner',
    'Pemilik Kendaraan Servis',
    'Bengkel Motor',
    'Servis Berkala, Ganti Oli Mesin & Kampas Rem',
    'N 3129 TBM (Honda Vario 125)',
    'Ruang Tunggu Bengkel Kursi #3',
    'IN_PROGRESS',
    1,
    '["Masuk Antrean Pit Servis", "Pengecekan Awal & Bongkar CVT", "Ganti Oli Mesin & Kampas Rem", "Uji Coba Kelayakan & Pembersihan", "Selesai & Pengambilan Motor"]'::jsonb,
    35,
    FALSE,
    'Mekanik Bengkel memanggil: Mohon konfirmasi penggantian kampas rem depan di loket servis.',
    FALSE,
    '',
    '10:20 WIB',
    NOW() - INTERVAL '10 minutes'
  )
ON CONFLICT (ticket_id) DO NOTHING;

INSERT INTO public.orders (
  order_id, order_scope, ticket_id, customer_name, vehicle_no, delivery_spot,
  items, total_price, payment_method, status, created_at, created_at_ts
)
VALUES
  (
    'ORD-001',
    'CULINARY',
    'TRK-104',
    'Pak Anton',
    'N 8842 UV (Truk Engkel)',
    'Kursi Tunggu Garasi Blok B',
    '[{"name": "Paket Nasi Ayam Penyet Dapoerku", "qty": 1, "price": 15000, "category": "Dapoerku", "group": "culinary"}, {"name": "Es Teh Manis Jumbo", "qty": 1, "price": 4000, "category": "Jus Buah", "group": "culinary"}]'::jsonb,
    19000,
    'TUNAI (Bayar di Kursi)',
    'COOKING',
    '10:22 WIB',
    NOW() - INTERVAL '8 minutes'
  ),
  (
    'RTL-001',
    'DISTRICT',
    'SRV-209',
    'Mbak Sari',
    'N 3129 TBM (Honda Vario 125)',
    'Dimuat ke N 3129 TBM (Ruang Tunggu Bengkel Kursi #3)',
    '[{"name": "Isi Ulang Galon Mineral", "qty": 1, "price": 6000, "category": "Air Isi Ulang", "group": "district"}]'::jsonb,
    6000,
    'QRIS / E-Wallet Instan',
    'RECEIVED',
    '10:24 WIB',
    NOW() - INTERVAL '5 minutes'
  )
ON CONFLICT (order_id) DO NOTHING;

INSERT INTO public.catalog_items (
  id, group_name, category, name, price, badge, description, prep_time, available, created_at_ts
)
VALUES
  ('FNB-1', 'culinary', 'Dapoerku', 'Paket Nasi Ayam Goreng Kremes', 15000, 'Ayam Potong Keluarga', 'Nasi hangat, ayam goreng bumbu rempah keluarga, kremesan gurih, sambal terasi matang, dan lalapan segar.', '5-8 mnt', TRUE, NOW() - INTERVAL '8 minutes'),
  ('FNB-2', 'culinary', 'Dapoerku', 'Paket Nasi Telur Crispy + Sayur', 10000, 'Hemat Mengenyangkan', 'Nasi pulen, telur dadar kribo renyah, sayur asem segar, dan sambal bawang pedas nikmat.', '3-5 mnt', TRUE, NOW() - INTERVAL '7 minutes'),
  ('FNB-3', 'culinary', 'Jus Buah', 'Jus Alpukat Segar', 8000, 'Favorit Dingin', 'Buah alpukat mentega asli diblender kental dengan susu kental manis cokelat premium.', '2-4 mnt', TRUE, NOW() - INTERVAL '6 minutes'),
  ('FNB-4', 'culinary', 'Jus Buah', 'Es Jeruk Peras Murni', 6000, 'Segar Alami', 'Jeruk peras manis segar kaya vitamin C, pas dinikmati di tengah hawa panas kawasan garasi.', '2-3 mnt', TRUE, NOW() - INTERVAL '5 minutes'),
  ('RTL-1', 'district', 'Toko Perkakas', 'Kunci Pas Set 8-24mm', 85000, 'Siap Pakai', 'Baja chrome vanadium berkualitas tinggi, 8 pcs kunci pas ring standar bengkel profesional.', 'Siap muat', TRUE, NOW() - INTERVAL '4 minutes'),
  ('RTL-2', 'district', 'Ayam & Telur', 'Telur Ayam Negeri Segar (1 Kg)', 27000, 'Stok Kandang Sendiri', 'Telur baru dipanen hari ini dari peternakan keluarga Ladju, cangkang tebal dan kuning telur bulat padat.', 'Siap muat', TRUE, NOW() - INTERVAL '3 minutes'),
  ('RTL-3', 'district', 'Air Isi Ulang', 'Isi Ulang Galon Mineral', 6000, 'Antar ke Bagasi', 'Air minum steril diproses filtrasi mikro & UV higienis, staf siap memuatkan galon ke kendaraan Anda.', 'Siap muat', TRUE, NOW() - INTERVAL '2 minutes'),
  ('RTL-4', 'district', 'Toko Bahan Bangunan', 'Semen Gresik 40kg (1 Sak)', 52000, 'Material Kokoh', 'Semen portland komposit mutu teruji untuk pengecoran, plesteran, dan pasangan bata kuat.', 'Siap muat', TRUE, NOW() - INTERVAL '1 minute')
ON CONFLICT (id) DO NOTHING;
