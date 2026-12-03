# Ladju Hub — Aplikasi Web Terintegrasi Kawasan Bisnis

Aplikasi web *real-time* untuk ekosistem kawasan bisnis terpadu (Bengkel Motor, Dermaga Logistik & Toko Bahan Bangunan, Depot Kuliner Dapoerku & Jus Buah, serta Toko Ritel Distrik).

## Arsitektur & Tech Stack
- **Frontend:** React 18 + Vite 6 + Tailwind CSS v4 + `@phosphor-icons/react` + `framer-motion`
- **Backend & Database:** Supabase (PostgreSQL + RPC Bcrypt Auth + Supabase Realtime)
- **Hosting:** Vercel (`vercel.json` SPA routing untuk `/` dan `/mitra`)

---

## Rute Halaman
- **`/` (Customer View — Mobile-First):**
  - Tanpa login (*zero-barrier* bagi sopir truk & pemilik motor).
  - Dilengkapi animasi intro ekosistem, pantauan live antrean bengkel/logistik, panggilan bantuan petugas, serta pemesanan makanan & ritel langsung ke kursi/kendaraan.
- **`/mitra` (Mitra / Staff View — Full Desktop Dashboard):**
  - Dilindungi autentikasi per mitra (1 user = 1 meja kerja unit bisnis):
    - `mitra_bengkel` / `ladju123` → Khusus Bengkel Motor (`SRV-*`)
    - `mitra_logistik` / `ladju123` → Khusus Toko Bangunan & Dermaga Logistik (`TRK-*`)
    - `mitra_dapoerku` / `ladju123` → Khusus Dapoerku & Jus Buah (`ORD-*`)
    - `mitra_ritel` / `ladju123` → Khusus Toko Perkakas & Ritel Distrik (`RTL-*`)
    - `admin_kawasan` / `ladju123` → Akses eksekutif seluruh unit

---

## Cara Setup Supabase & Deploy ke Vercel

### 1. Setup Database di Supabase
1. Buat project baru di [supabase.com](https://supabase.com).
2. Buka menu **SQL Editor → New Query**.
3. Salin seluruh isi file [`supabase/schema.sql`](./supabase/schema.sql), lalu klik **Run**.
   - Script ini otomatis membuat tabel `staff_users`, `tickets`, `orders`, `catalog_items`, fungsi login terenkripsi `login_mitra`, mengaktifkan **Supabase Realtime**, serta mengisi data awal (*seed data*).
4. Masuk ke **Project Settings → API**, salin **Project URL** dan **anon public key**.

### 2. Menjalankan di Komputer Lokal
```bash
# 1. Install dependencies
npm install

# 2. Salin template environment dan isi URL & Key Supabase
cp .env.example .env

# 3. Jalankan aplikasi
npm run dev
```

### 3. Deploy ke Vercel
1. Push kode ke GitHub.
2. Di dashboard **Vercel Project → Settings → Environment Variables**, tambahkan:
   - `VITE_SUPABASE_URL` = Project URL Supabase Anda
   - `VITE_SUPABASE_ANON_KEY` = Anon Public Key Supabase Anda
3. Lakukan **Redeploy** (atau otomatis ter-deploy saat `git push`).
