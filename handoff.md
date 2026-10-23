# Dokumen Handoff: Ladju Hub (Dual-POV Prototype)

## 1. Ringkasan Proyek
**Ladju Hub** adalah prototipe aplikasi web terintegrasi (*Single Codebase*, *Client-Side*) yang mendemonstrasikan sinergi digital untuk ekosistem kawasan bisnis keluarga (mencakup **Garasi Bus**, **Bengkel Motor**, **Toko Bahan Bangunan**, **Toko Perkakas**, **Ayam Potong & Telur**, **Air Isi Ulang**, **Jus Buah**, dan **Depot "Dapoerku"**).

Aplikasi ini dirancang untuk mengubah waktu tunggu pelanggan (1–2 jam saat servis kendaraan atau bongkar muat material bangunan) menjadi pengalaman yang transparan, tenang, dan produktif melalui pemantauan antrean *real-time* serta layanan pesan-antar kuliner/ritel langsung ke kursi tunggu atau kendaraan pelanggan.

---

## 2. Tech Stack & Cara Menjalankan

### Tech Stack
- **Framework UI:** React 18 + Vite 6
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **Iconography:** `@phosphor-icons/react` (konsisten tanpa emoji dekoratif)
- **Typography:** `Plus Jakarta Sans` (UI & Body `>=16px`) + `JetBrains Mono` (`tabular-nums` untuk plat nomor, ID tiket, durasi menit, dan nominal Rupiah)
- **Persistence & Sync:** Browser `localStorage` (`ladju_hub_db`) + `window.addEventListener('storage')` + *in-window state broadcast*

### Menjalankan di Komputer Lokal
```bash
# 1. Install dependencies
npm install

# 2. Jalankan server development (http://localhost:5173)
npm run dev

# 3. Build untuk produksi
npm run build
```

### Deployment ke Vercel
Proyek sudah dilengkapi [vercel.json](file:///D:/Porto/LadjuHub/vercel.json) untuk *SPA rewrite*. Cukup hubungkan repositori ke Vercel atau jalankan `npx vercel --prod`.

---

## 3. Struktur Direktori & File Utama

```text
D:\Porto\LadjuHub
├── prd.md                        # Dokumen spesifikasi kebutuhan produk (PRD)
├── DESIGN.md                     # Dokumentasi sistem desain kanonik & token visual
├── handoff.md                    # Dokumen panduan serah terima & operasional demo
├── vercel.json                   # Konfigurasi routing SPA untuk deployment Vercel
├── index.html                    # Entry HTML + Google Fonts (Plus Jakarta Sans & JetBrains Mono)
├── .impeccable/
│   └── design.json               # Sidecar token desain & metadata komponen (Schema v2)
└── src/
    ├── main.jsx                  # Bootstrap aplikasi React
    ├── index.css                 # Konfigurasi Tailwind v4, variabel CSS, & animasi sync pulse
    ├── App.jsx                   # Pengatur 3 Mode Viewport & Keynote Split-Screen Stage
    ├── data/
    │   └── seedData.js           # Initial seed data untuk key localStorage `ladju_hub_db`
    ├── context/
    │   └── LadjuContext.jsx      # State global, mutasi domain, & sinkronisasi lintas POV
    └── components/
        ├── TopPovBar.jsx         # Floating POV Switcher Bar, indikator sync, & tombol Reset Demo
        ├── CustomerView.jsx      # POV 1: Aplikasi Mobile Pelanggan (Beranda + 4 Ranah Layanan)
        └── StaffView.jsx         # POV 2: Dashboard Desktop Staf (5 Meja Kerja Unit Spesifik)
```

---

## 4. Sistem Routing & 3 Mode Tampilan (POV)

Aplikasi mendeteksi *subdomain*, *pathname*, maupun *query parameter* (`?pov=...`), serta menyediakan **Floating POV Switcher Bar** di bagian atas layar:

1. **Customer Mobile View (`/?pov=customer` atau subdomain `customer.*`):**
   - Tampilan *mobile-first* (`max-width: 430px`) yang berfokus pada pengalaman pelanggan di kursi tunggu.
2. **Staff Desktop View (`/?pov=staff`, path `/staff`, atau subdomain `staff.*`):**
   - Tampilan *multi-column dashboard* (`min-width: 1024px`) untuk operasional staf lapangan, kasir, mekanik, dan dapur.
3. **Keynote Split-Screen 2 POV (`/?pov=split`):**
   - Mode khusus presentasi/demo yang membagi layar secara asimetris:
     - **Sisi Kiri (`420px` tetap):** Bingkai ponsel fisik (*Phone Mockup Frame*) yang memuat **Customer View** dengan *scroll* independen.
     - **Sisi Kanan (`flex-1` lebar penuh):** Bingkai monitor yang memuat **Staff View** secara utuh tanpa terhimpit.

---

## 5. Arsitektur Domain & Keselarasan Customer ↔ Staff

### A. Sisi Customer (`CustomerView.jsx`) — Beranda Portal & 5 Menu Fasilitas Mandiri
Seluruh fasilitas kawasan tersedia secara mandiri untuk semua pengunjung tanpa terikat persona. Bottom navbar memiliki 5 tab menu fasilitas yang *direct* dan tidak rancu, dengan tombol **Pesanan** yang selalu dapat diakses cepat dari header atas:
1. **`Beranda` (Kawasan):** Portal utama ekosistem kawasan, menampilkan ringkasan kendaraan aktif, lokasi kursi tunggu, 4 pintu utama fasilitas, serta direktori **8 Unit Bisnis Keluarga Ladju** (dengan autonavigasi filter).
2. **`Bengkel` (Motor):** Fasilitas Bengkel Motor mandiri. Menampilkan antrean pit servis motor, rincian pekerjaan mekanik, estimasi waktu, stepper 5 tahap, dan tombol *Panggil Mekanik ke Ruang Tunggu*.
3. **`Logistik` (Bongkar Muat):** Fasilitas Dermaga Logistik Toko Bahan Bangunan mandiri. Menampilkan antrean bongkar muat semen/besi beton truk ekspedisi, status Surat Jalan (DO), stepper 5 tahap, dan tombol *Panggil Petugas Dermaga*.
4. **`Dapoerku` (& Jus Buah):** Katalog makanan hangat **Depot Dapoerku** & minuman **Toko Jus Buah** yang diantar langsung ke kursi tunggu.
5. **`Toko Ritel` (& Bangunan):** Katalog belanja ritel kawasan: **Toko Perkakas**, **Toko Bahan Bangunan**, **Ayam Potong & Telur**, serta **Air Isi Ulang** (barang disiapkan staf dan dimuat ke kendaraan).
* **`Pesanan & Keranjang`:** Terbuka kapan saja melalui tombol header atas `[🧾 Pesanan ({badge})]` dan bilah mengambang *Lanjut Pembayaran* saat keranjang terisi.

> **Persistent Mini Status Strip & Global Alert:** Saat pelanggan sedang membuka tab `Dapoerku` atau `Toko Ritel`, *strip* status kendaraan aktif tetap tampil di bagian atas layar. Jika mekanik/petugas menekan tombol panggilan konfirmasi, **Alert Banner Merah (`#dc2626`)** otomatis muncul di layar mana pun pelanggan berada.

### B. Sisi Staff (`StaffView.jsx`) — 5 Meja Kerja Spesifik per Unit Bisnis
Dilengkapi fitur **`Selaras Otomatis dgn Customer: AKTIF`** (otomatis berpindah meja kerja staf mengikuti menu yang dibuka pelanggan, atau dapat dipilih manual):

| Tab Unit Staf | Fokus Antrean (Kolom Kiri) | Form & Katalog Spesifik Unit (Kolom Kanan) |
|---|---|---|
| **1. Toko Bangunan & Logistik (`LOGISTICS`)** | Khusus tiket truk bongkar muat (`TRK-*`). Aksi: `[Mundur/Majukan Tahap]`, `[-10/+10 Menit]`, `[Panggil Sopir Cek Surat Jalan]`. | **Form 1:** `+ Input Surat Jalan (DO) / Bongkar Muat Truk`.<br>**Form 2:** `+ Tambah Material Toko Bangunan` & toggle stok `Tersedia/Habis`. |
| **2. Bengkel Motor (`WORKSHOP`)** | Khusus tiket servis motor (`SRV-*`). Aksi: `[Mundur/Majukan Tahap]`, `[-10/+10 Menit]`, `[Butuh Konfirmasi Mekanik]`. | **Form:** `+ Input Work Order Servis Motor` (Pemilik, Plat, Paket Servis, Kursi Tunggu) & pantauan aktivitas ruang tunggu bengkel. |
| **3. Dapoerku & Jus (`DAPOERKU`)** | Khusus pesanan kuliner (`ORD-*`, `orderScope: 'CULINARY'`). Aksi: `[Masak / Racik]` → `[Antar ke Kursi]` → `[Selesai Saji]`. | **Form:** `+ Tambah Menu Baru Dapoerku / Jus Buah` & toggle ketersediaan menu (`Tersedia/Habis`). |
| **4. Toko Ritel & Bangunan (`DISTRICT`)** | Khusus pesanan barang ritel (`RTL-*`, `orderScope: 'DISTRICT'`) untuk dimuat ke kendaraan. Aksi: `[Siapkan Barang]` → `[Muat Kendaraan]` → `[Selesai Dimuat]`. | **Form:** `+ Tambah Produk Ritel Baru` (Perkakas, Ayam & Telur, Air Isi Ulang, Bahan Bangunan) & toggle stok. |
| **5. Semua Unit (`ALL`)** | **Widget Metrik Sinergi Ekonomi Internal** + pantauan gabungan seluruh antrean kendaraan, kuliner, dan ritel. | Ringkasan eksekutif & tombol `Reset Data`. |

---

## 6. Skenario Alur Pengujian Demo (Checklist Presentasi)

1. **Persiapan Awal:**
   - Buka `http://localhost:5173/?pov=split`.
   - Klik tombol **`Reset Demo`** di pojok kanan atas untuk memastikan data kembali ke *Initial Seed Data* terbaru.
2. **Uji Skenario 1 — Pak Anton (Logistik Toko Bangunan & Pesan Makan Tunai):**
   - Pastikan profil **Pak Anton (`TRK-104`)** terpilih di layar HP kiri. Meja kerja staf di kanan otomatis berada di **Staf Toko Bangunan & Dermaga Logistik**.
   - Di kanan (Staff), klik **`Majukan Tahap`** atau **`Panggil Sopir Cek Surat Jalan`** → perhatikan layar HP Pak Anton di kiri langsung memunculkan *Alert Banner* merah dan memperbarui tahapan secara instan.
   - Di HP kiri, masuk ke menu **Kuliner Dapoerku & Jus Buah** → meja kerja staf di kanan otomatis bergeser ke **Staf Dapoerku & Jus Buah**.
   - Pilih *Paket Nasi Ayam Goreng Kremes*, lanjut ke pembayaran, pilih **TUNAI saat Diantar**, lalu klik **Konfirmasi Pesanan**.
   - Di kanan (Staf Dapoerku), pesanan baru langsung muncul dengan titik antar terkunci **`Kursi Tunggu Garasi Blok B`**. Klik **`Masak / Racik`** lalu **`Antar ke Kursi`**.
3. **Uji Skenario 2 — Mbak Sari (Bengkel Motor, QRIS, & Belanja Ritel Distrik):**
   - Di HP kiri, ganti profil ke **Mbak Sari (`SRV-209`)** dan buka tab **Layanan** → meja kerja staf di kanan otomatis berpindah ke **Staf Mekanik & Kasir Bengkel Motor**.
   - Di HP kiri, buka tab **Distrik (Belanja Toko & Ritel Distrik)** → meja kerja staf di kanan otomatis berpindah ke **Staf Ritel Distrik**.
   - Pesan *Isi Ulang Galon Mineral* atau *Kunci Pas Set*, pilih metode **QRIS / E-Wallet Instan**, lalu konfirmasi.
   - Pesanan masuk sebagai kode `RTL-00X` khusus di antrean **Staf Ritel Distrik** dengan instruksi **`Dimuat ke N 3129 TBM (Honda Vario)`** tanpa mencemari antrean masak Dapoerku.
4. **Uji Skenario 3 — Tambah Katalog / Tiket Baru Real-Time:**
   - Pada meja kerja **Staf Dapoerku**, klik **`+ Tambah Menu Baru`**, tambahkan menu baru, lalu lihat daftar katalog di HP pelanggan sebelah kiri langsung bertambah tanpa *reload*.
   - Coba klik tombol **`Tersedia` -> `Habis`** pada salah satu menu di dashboard staf → tombol pesan pada item tersebut di HP pelanggan langsung berubah menjadi **`Stok Habis`**.
