---
name: Ladju Hub
description: Dual-POV Service Tracker & Internal F&B/Retail Ecosystem Prototype for Family Business District
colors:
  signal-blue: "#1d4ed8"
  signal-blue-deep: "#1e40af"
  signal-blue-soft: "#dbeafe"
  workshop-amber: "#d97706"
  workshop-amber-soft: "#fef3c7"
  emerald-bay: "#059669"
  emerald-bay-soft: "#d1fae5"
  siren-crimson: "#dc2626"
  siren-crimson-soft: "#fee2e2"
  asphalt-ink: "#0f172a"
  stage-backdrop: "#1e293b"
  steel-muted: "#475569"
  concrete-surface: "#f8fafc"
  card-pure: "#ffffff"
  hairline-slate: "#e2e8f0"
typography:
  display:
    fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 800
    lineHeight: 1.15
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  title:
    fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 700
    lineHeight: 1.35
    letterSpacing: "-0.01em"
  body:
    fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "1rem"
    fontWeight: 500
    lineHeight: 1.5
  label:
    fontFamily: "'JetBrains Mono', monospace"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "0.02em"
rounded:
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  phone: "40px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.signal-blue}"
    textColor: "{colors.card-pure}"
    rounded: "{rounded.md}"
    padding: "14px 20px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.signal-blue-deep}"
  button-amber:
    backgroundColor: "{colors.workshop-amber}"
    textColor: "{colors.card-pure}"
    rounded: "{rounded.md}"
    padding: "14px 20px"
    height: "48px"
  button-emerald:
    backgroundColor: "{colors.emerald-bay}"
    textColor: "{colors.card-pure}"
    rounded: "{rounded.md}"
    padding: "14px 20px"
    height: "48px"
  button-crimson:
    backgroundColor: "{colors.siren-crimson}"
    textColor: "{colors.card-pure}"
    rounded: "{rounded.md}"
    padding: "14px 20px"
    height: "48px"
  card-ticket:
    backgroundColor: "{colors.card-pure}"
    textColor: "{colors.asphalt-ink}"
    rounded: "{rounded.lg}"
    padding: "20px"
---

# Design System: Ladju Hub

## Overview

**Creative North Star: "The Transit Bay & Culinary Depot (Industrial Hospitality)"**

**Design Read:** Dual-POV Operational & Customer Service Hub (Mobile Utility + Desktop Command Center + Asymmetric Keynote Split-Screen Stage) for logistics drivers (age 35–50, beginner tech literacy) and young vehicle owners (age 20–34, intermediate-advanced literacy), built with a High-Contrast Tactile Industrial-Hospitality language.

**Form Origin (Huashu Form 5-Questions):**
1. **Peran Naratif:** Mengubah waktu tunggu pasif 1–2 jam di bengkel motor & garasi bongkar muat menjadi rasa tenang karena kepastian tahapan kerja serta kemudahan memesan kuliner internal ("Dapoerku" & "Jus Buah") langsung ke kursi tunggu.
2. **Jarak Audiens:** Multi-jarak — `30cm` layar ponsel untuk pelanggan di kursi tunggu, `60cm` layar monitor untuk staf kasir/mekanik, dan `2m–5m` layar proyektor untuk audiens presentasi pada mode *Split-Screen Demo Stage*.
3. **Suhu Visual:** Tegas-Operasional sekaligus Ramah-Mengenyangkan (*Industrial Clarity meets Depot Warmth*). Kontras tinggi di bawah cahaya semi-outdoor garasi/bengkel.
4. **Kapasitas & Kepadatan (`VISUAL_DENSITY: 5`):** Lega dan bebas distraksi di tampilan Mobile (`max-width: 430px`) agar ramah bagi Pak Anton; terstruktur dalam *2-column command cockpit* di tampilan Staff Desktop (`min-width: 1024px`).
5. **Motif Visual Khas:** **Plat Nomor Kendaraan & Papan Tiket Dermaga/Bengkel** (`N 8842 UV`, `TRK-104`) dengan tipografi *tabular monospace* dan *progress stepper* fisik yang jelas.

**Key Characteristics:**
- **Zero-Friction Accessibility:** Ukuran teks utama minimal `16px` (`1rem`) dan seluruh tombol interaktif memiliki tinggi minimal `48px` untuk mengakomodasi segmen pengemudi logistik berusia 40+ tahun.
- **Strict 4-Color Semantic Status Code:** Biru (Menunggu/Antrean), Oranye/Amber (Sedang Dikerjakan/Dimasak), Hijau Emerald (Selesai/Diantar), dan Merah Siren (Butuh Konfirmasi Mekanik).
- **Asymmetric Keynote Stage Split-Screen:** Mode demo menggabungkan *Phone Mockup Frame* (`410px` di sisi kiri) dan *Staff Desktop Command Center* (sisa ruang kanan `~70%`) dengan *real-time sync pulse* saat data berubah.
- **Anti-Slop Craft Floor:** Tanpa gradien ungu/neon AI, tanpa *eyebrow label* berulang di setiap seksi, dan menggunakan ikon vektor konsisten (bukan dekorasi acak).

## Colors

Palet warna dirancang berdasarkan papan petunjuk keselamatan garasi/bengkel yang dikalibrasi agar bersih, memiliki rasio kontras di atas WCAG AA (`>= 4.5:1`), dan langsung mengomunikasikan status layanan dalam sekali lirik.

### Primary
- **Signal Blue** (`#1d4ed8`) & **Signal Blue Deep** (`#1e40af`): Warna aksi utama, navigasi aktif, dan indikator status **Menunggu Antrean**. Memberikan kesan terpercaya, resmi, dan tenang.
- **Signal Blue Soft** (`#dbeafe`): Latar badge dan sorotan informasi titik tunggu pelanggan.

### Secondary
- **Workshop Amber** (`#d97706`) & **Workshop Amber Soft** (`#fef3c7`): Indikator status **Sedang Dikerjakan (Servis/Bongkar Muat)** dan **Sedang Dimasak di Dapoerku**, serta aksen kuliner yang menggugah selera tanpa merusak keterbacaan teks.

### Tertiary
- **Emerald Bay** (`#059669`) & **Emerald Bay Soft** (`#d1fae5`): Indikator status **Selesai Servis**, **Makanan Diantar ke Kursi**, dan metrik pertumbuhan pendapatan sinergi internal.
- **Siren Crimson** (`#dc2626`) & **Siren Crimson Soft** (`#fee2e2`): Khusus untuk **Panggilan / Butuh Konfirmasi Mekanik** dan peringatan darurat.

### Neutral
- **Asphalt Ink** (`#0f172a`): Warna teks utama dan latar *header bar* serta bingkai ponsel fisik (menggantikan hitam murni `#000000` yang dilarang).
- **Stage Backdrop** (`#1e293b`): Kanvas panggung pada mode *Keynote Split-Screen Demo* agar pemisahan antara layar HP pelanggan dan monitor staf terlihat kontras dan nyaman di mata.
- **Steel Muted** (`#475569`): Teks sekunder, keterangan langkah yang belum aktif, dan label waktu.
- **Concrete Surface** (`#f8fafc`): Latar utama aplikasi di dalam layar pelanggan maupun area kerja dashboard staf.
- **Card Pure** (`#ffffff`) & **Hairline Slate** (`#e2e8f0`): Permukaan kartu tiket/katalog dengan garis batas struktural `1px`.

### Named Rules
**The Four-Signal Truth Rule.** Empat warna semantik (Biru, Amber, Hijau, Merah) hanya boleh digunakan untuk merepresentasikan status pengerjaan, status pesanan, atau aksi utamanya. Jangan pernah menggunakannya sebagai hiasan latar belakang tanpa makna status.

**The No-Lila Industrial Rule.** Gradien ungu-biru khas AI dan efek *neon outer glow* dilarang keras. Seluruh permukaan menggunakan basis netral *Slate/Asphalt* dengan aksen sinyal yang solid dan tegas.

## Typography

**Display & Body Font:** `Plus Jakarta Sans` (dengan fallback `-apple-system, BlinkMacSystemFont, sans-serif`)
**Label & Technical Mono Font:** `JetBrains Mono` (monospace dengan `font-variant-numeric: tabular-nums`)

**Character:** `Plus Jakarta Sans` memiliki bukaan huruf (*aperture*) lebar dan geometri humanis yang sangat mudah dibaca oleh pengguna segala usia di layar ponsel Android *entry-level*, sementara `JetBrains Mono` memberikan presisi mekanis pada nomor plat kendaraan, ID tiket, sisa menit waktu tunggu, dan nominal harga Rupiah.

### Hierarchy
- **Display** (`800` weight, `2.25rem` / `36px`, line-height `1.15`, tracking `-0.03em`): Angka sisa waktu tunggu utama (`±45 Menit`) dan metrik utama di dashboard staf.
- **Headline** (`700` weight, `1.5rem` / `24px`, line-height `1.25`, tracking `-0.02em`): Judul panel utama dan nama tahapan aktif kendaraan.
- **Title** (`700` weight, `1.125rem` / `18px`, line-height `1.35`, tracking `-0.01em`): Nama pelanggan (`Pak Anton`, `Mbak Sari`), nama menu Dapoerku, dan header kartu.
- **Body** (`500` weight, `1rem` / `16px`, line-height `1.5`, max line length `65ch`): Seluruh teks informasi standar, lokasi kursi tunggu, dan instruksi. Tidak boleh lebih kecil dari `16px` untuk informasi utama pelanggan.
- **Label / Mono** (`600` weight, `0.875rem` / `14px`, line-height `1.3`, tracking `0.02em`): Nomor polisi kendaraan (`N 8842 UV`), kode tiket (`TRK-104`, `ORD-001`), dan harga (`Rp15.000`).

### Named Rules
**The Pak Anton 16px Floor Rule.** Pada tampilan Mobile Pelanggan, semua informasi operasional utama (tahap pengerjaan, sisa waktu, nama menu, harga, lokasi kursi tunggu, dan teks tombol) wajib berukuran minimal `16px` (`1rem`) dengan ketebalan minimal `500`.

**The Tabular Plate & Price Rule.** Semua nomor plat kendaraan, ID tiket, durasi menit, dan angka Rupiah wajib menggunakan `JetBrains Mono` dengan `tabular-nums` agar angka tidak bergeser saat di-update secara *real-time*.

## Layout

Arsitektur tata letak mendukung **3 Mode Viewport** dalam satu *Single Codebase*:

1. **Mode 1: Customer View (Mobile-First, `max-width: 430px`)**
   - Saat dibuka di smartphone: *full-width* (`100%`) dengan padding horizontal `16px` dan ruang aman navigasi bawah.
   - Saat dibuka secara mandiri di layar desktop (`/?pov=customer`): terpusat di tengah layar (`max-w-[430px] mx-auto`) menyerupai perangkat seluler dengan bayangan lembut.
   - Urutan vertikal ketat: *Quick Persona Switcher* -> *Mechanic Alert Banner* (jika aktif) -> *Live Vehicle Status Card* -> *Active Food Order Tracker* (jika ada pesanan aktif) -> *Ecosystem Catalog Tabs (Dapoerku, Jus Buah, Belanja Distrik)* -> *Sticky Checkout Bar*.

2. **Mode 2: Staff View (Desktop Dashboard, `min-width: 1024px`)**
   - Menggunakan kontainer lebar penuh (`max-w-[1440px] mx-auto px-6 py-6`).
   - Baris atas: **Widget Metrik Sinergi Ekonomi Internal** (4 metrik ringkas dengan garis pemisah `divide-x`) + tombol `Reset Demo Data` & `+ Check-In Kendaraan Baru`.
   - Grid utama 12 kolom (`grid-cols-12 gap-6`):
     - **Kolom Kiri (7 kolom):** Panel Kontrol Antrean Bengkel & Bongkar Muat (kartu tiket aktif dengan tombol aksi cepat 1-klik).
     - **Kolom Kanan (5 kolom):** Panel Pesanan Masuk "Dapoerku" & Katalog Distrik (antrean pesanan kuliner & ritel dengan tombol progres status).

3. **Mode 3: Keynote Split-Screen Stage (`[Split-Screen 2 POV]`)**
   - Dirancang khusus untuk kelancaran demo presentasi tanpa membuat tampilan terlihat sempit.
   - Menggunakan tata letak asimetris di atas latar panggung `Stage Backdrop` (`#1e293b`):
     - **Panggung Kiri (`410px` lebar tetap, tinggi terkunci dengan internal scroll):** Menampilkan **Customer Mobile View** di dalam bingkai ponsel fisik (*Phone Bezel*) lengkap dengan indikator status sinkronisasi.
     - **Panggung Kanan (`flex-1`, sekitar `68%–72%` lebar layar dengan internal scroll):** Menampilkan **Staff Desktop Command Center** secara utuh dan lega.

## Elevation & Depth

Sistem kedalaman menggunakan pendekatan **Structural Border + Restrained Offset Shadow**. Sesuai *Impeccable Craft Floor*, permukaan tidak menggunakan *ghost card* (gabungan border dan bayangan lebar sekaligus tanpa tujuan).

### Shadow Vocabulary
- **Surface Card (`1px solid #e2e8f0`)**: Kartu standar dalam keadaan diam menggunakan batas garis `1px` yang tegas di atas latar `#f8fafc`.
- **Interactive Lift (`0 8px 20px -6px rgba(15, 23, 42, 0.08)`)**: Digunakan pada kartu tiket aktif yang sedang disorot dan *Sticky Checkout Bar* di bagian bawah layar pelanggan.
- **Phone Stage Frame (`0 24px 48px -12px rgba(2, 6, 23, 0.45)`)**: Digunakan khusus untuk mengangkat bingkai ponsel pelanggan di atas latar panggung saat mode *Split-Screen Demo*.

### Named Rules
**The Cross-POV Pulse Rule.** Ketika staf menekan tombol aksi di dashboard (misal memajukan tahapan servis atau mengubah status makanan menjadi *Diantar ke Kursi*), elemen yang berubah pada layar pelanggan memunculkan efek sorotan transisi (`ring-4 ring-amber-400/40` atau `ring-emerald-500/40` selama `900ms`) agar mata penguji/audiens langsung menangkap perubahan *real-time* tersebut.

## Shapes

- **Control & Button Radius (`12px` / `rounded-xl`):** Tombol aksi, tab pemilih persona, dan input form. Memberikan area sentuh yang ramah jari dan terasa kokoh.
- **Card Container Radius (`16px` / `rounded-2xl`):** Kartu status kendaraan, kartu pesanan Dapoerku, dan panel kontrol staf.
- **Badge & Status Pill Radius (`9999px` / `rounded-full`):** Hanya digunakan untuk indikator status semantik kecil dan lencana kategori produk (`Ayam Potong Keluarga`, `Antar ke Kendaraan`).
- **License Plate Tag (`6px` radius dengan `2px` border `#0f172a`):** Bentuk khusus untuk merepresentasikan plat nomor kendaraan (`N 8842 UV`) agar identik dengan dunia nyata.

## Components

### Buttons
- **Shape:** Sudut membulat tegas (`12px` radius) dengan tinggi minimal `48px` pada tampilan pelanggan dan `42px–48px` pada tombol aksi utama staf.
- **Primary (`button-primary`):** Latar `Signal Blue` (`#1d4ed8`), teks putih `#ffffff` (`font-weight: 700`), transisi `180ms cubic-bezier(0.16, 1, 0.3, 1)`.
- **Semantic Action Variants:**
  - **Amber Action (`button-amber`):** Untuk tombol `[Proses / Masak]` dan koreksi waktu.
  - **Emerald Action (`button-emerald`):** Untuk tombol `[Antar ke Kursi]`, `[Selesai]`, dan konfirmasi checkout pesanan.
  - **Crimson Alert (`button-crimson`):** Untuk tombol `[Panggil / Butuh Konfirmasi Mekanik]`.
- **Tactile Feedback:** Saat ditekan (`:active`), tombol mengalami `transform: translateY(1px) scale(0.99)`.

### Chips & Persona Switcher
- **Quick Persona Switcher:** Segmented control berukuran tinggi `52px` di bagian atas layar pelanggan untuk beralih instan antara **Pak Anton (Sopir Truk - TRK-104)** dan **Mbak Sari (Servis Motor - SRV-209)** tanpa form login.
- **Category Filter Tabs:** Tab horizontal untuk menyaring katalog internal (`Semua`, `Dapoerku`, `Jus Buah`, `Belanja Distrik`).

### Cards / Containers
- **Live Vehicle Status Card (Signature Component):**
  - Menampilkan header plat nomor bergaya fisik, unit layanan (`Toko Bahan Bangunan` / `Bengkel Motor`), serta lokasi titik tunggu pelanggan yang terkunci otomatis (`Kursi Tunggu Garasi Blok B`).
  - Dilengkapi **5-Step Visual Stepper** vertikal/horizontal yang menandai tahap selesai (Hijau), tahap aktif saat ini (Amber berdenyut halus), dan tahap berikutnya (Abu-abu).
  - Menampilkan kotak estimasi waktu selesai dengan angka besar (`±45 Menit`) dan jam pembaruan terakhir (`10:15 WIB`).
- **Mechanic Confirmation Alert Banner (Signature Component):**
  - Muncul di puncak layar pelanggan dengan latar `Siren Crimson` (`#dc2626`) dan teks putih kontras tinggi saat mekanik mengaktifkan panggilan konfirmasi, lengkap dengan tombol respon pelanggan `[Saya Menuju ke Mekanik / Mengerti]`.

### Inputs / Fields
- **Style:** Digunakan pada *Form Registrasi Tiket Baru (Check-In Counter)* di dashboard staf. Label selalu berada di atas input (`font-weight: 600`), latar `#ffffff`, border `1px solid #cbd5e1`, radius `12px`, tinggi `44px`.
- **Focus:** Ring fokus `2px solid #1d4ed8` dengan `outline-offset: 1px`.

### Navigation & Floating POV Switcher Bar
- **Floating POV Switcher Bar:** Terletak di puncak jendela aplikasi (`height: 56px`, latar `#0f172a`, teks `#f8fafc`). Memuat identitas **Ladju Hub**, indikator status sinkronisasi `localStorage` (`ladju_hub_db`), tombol pengalih mode (`Customer Mobile`, `Staff Desktop`, `Split-Screen 2 POV`), serta tombol cepat `Reset Demo`.

## Do's and Don'ts

### Do:
- **Do** kunci lokasi pengantaran kuliner & ritel secara otomatis berdasarkan atribut `waitingSpot` dari tiket aktif pelanggan (`Kursi Tunggu Garasi Blok B` atau `Ruang Tunggu Bengkel Kursi #3`) agar pelanggan tidak perlu mengetik alamat.
- **Do** gunakan ukuran font minimal `16px` dan tombol minimal tinggi `48px` pada seluruh alur pemesanan pelanggan untuk menjamin aksesibilitas bagi pengguna *Beginner* (Pak Anton).
- **Do** sinkronisasikan seluruh perubahan data melalui `localStorage` (`ladju_hub_db`) sekaligus `window.addEventListener('storage')` dan *custom in-window event* agar baik mode *Split-Screen* maupun mode 2 Tab terpisah ter-update secara *real-time* (`0ms`).
- **Do** tampilkan metode pembayaran yang relevan dengan kedua persona: **Tunai (Bayar di Kursi)** dan **QRIS / E-Wallet Instan** (dilengkapi pratinjau kode QRIS saat dipilih).

### Don't:
- **Don't** membagi layar `50% : 50%` secara mentah pada mode *Split-Screen*; selalu gunakan bingkai ponsel berukuran tetap (`~410px`) di sisi kiri dan berikan sisa ruang lebar untuk dashboard staf di sisi kanan.
- **Don't** menggunakan form login/registrasi rumit pada tampilan pelanggan; gunakan *Quick Persona Switcher* 1-klik sesuai spesifikasi PRD.
- **Don't** menggunakan warna di luar 4 warna sinyal semantik (Biru, Amber, Hijau, Merah) untuk status tiket atau pesanan makanan.
- **Don't** menggunakan *eyebrow* huruf kapital kecil di atas setiap judul seksi atau kartu berulang tanpa hierarki yang jelas.
