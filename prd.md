# Product Requirements Document (PRD): Ladju Hub (Dual-POV Prototype)

## 1. Ringkasan Proyek (Project Overview)
**Ladju Hub** adalah aplikasi web terintegrasi yang melayani satu ekosistem kawasan bisnis terpadu milik keluarga (mencakup Garasi Bus, Bengkel Motor, Toko Perkakas, Toko Bahan Bangunan, Ayam Potong & Telur, Air Isi Ulang, Jus Buah, dan Depot "Dapoerku")[cite: 2].

Solusi ini bertujuan mengubah waktu tunggu pelanggan yang membosankan (1–2 jam) saat proses servis kendaraan atau bongkar muat barang menjadi pengalaman yang produktif, nyaman, dan mengenyangkan[cite: 2]. Melalui satu aplikasi, pelanggan dapat memantau status pengerjaan layanan secara langsung (*real-time*) sekaligus memesan makanan dan minuman dari fasilitas internal ("Dapoerku" & Toko Jus) untuk diantar langsung ke titik tunggu tanpa harus meninggalkan lokasi[cite: 1, 2].

### Tujuan Prototipe
Membangun prototipe interaktif *end-to-end* dalam **1 aplikasi web (Single Codebase)** yang mendemonstrasikan **2 Sudut Pandang (POV)** secara langsung:
1. **POV Pelanggan (Customer View):** Desain **Mobile-First** (maksimal lebar `430px` di layar desktop), berfokus pada kemudahan pemantauan antrean dan pemesanan kuliner/katalog.
2. **POV Karyawan (Staff View):** Desain **Desktop Dashboard**, berfokus pada manajemen status pengerjaan (*live tracker update*) dan pengelolaan pesanan F&B.

---

## 2. Target Segmen Usia & User Persona

Target pengguna berada pada **rentang usia 20 – 50 tahun**, yang terbagi menjadi dua segmen utama berdasarkan tingkat literasi digital (*Tech Savviness*): segmen pekerja logistik/lapangan (*Beginner*) dan segmen komuter muda/pemilik kendaraan (*Intermediate to Advanced*). Antarmuka aplikasi wajib mengakomodasi kedua segmen ini (kontras tinggi, tombol besar dan jelas untuk pemula, namun tetap *sleek* dan cepat bagi pengguna mahir).

### Persona 1: Pak Anton – The Logistics Driver (Segmen Usia 35–50 Tahun)
* **Full Name & Photo Description:** Pak Anton, 42 tahun. Pria paruh baya berpenampilan sederhana dengan pakaian kerja kasual, tampak lelah saat menunggu proses bongkar muat bahan bangunan di area garasi[cite: 2].
* **Demographics:**
  * **Usia:** 42 tahun
  * **Lokasi:** Pasuruan, Jawa Timur
  * **Rentang Pendapatan:** Rp4.000.000 – Rp6.000.000 / bulan
  * **Pekerjaan:** Pengemudi Armada Logistik / Sopir Truk
* **Device Preference:** Menggunakan ponsel pintar Android kelas *entry-level* dengan layar standar untuk komunikasi harian dan navigasi.
* **Tech Savviness Level:** *Beginner*. Terbiasa menggunakan aplikasi pesan instan (WhatsApp) dan pemutar video, tetapi kesulitan jika harus menavigasi menu aplikasi yang rumit.
* **Goals and Motivations:**
  * Memastikan proses bongkar muat muatan bangunan selesai tepat waktu agar jadwal pengiriman berikutnya tidak terganggu.
  * Mengetahui kepastian durasi waktu tunggu secara jelas tanpa harus terus-menerus bertanya kepada petugas.
  * Beristirahat dan menikmati makanan atau minuman dengan tenang di area tunggu tanpa rasa cemas terlewat giliran.
* **Pain Points:**
  * Waktu tunggu bongkar muat berkisar antara 1–2 jam tanpa kepastian estimasi selesai[cite: 2].
  * Merasa bosan, lelah, dan lapar, namun enggan keluar kawasan garasi karena takut nomor antreannya terlewat atau dipanggil saat ia pergi[cite: 1, 2].
  * Kurangnya sistem informasi antrean transparan yang dapat dipantau dari tempat duduknya.

### Persona 2: Mbak Sari – The Busy Vehicle Owner (Segmen Usia 20–34 Tahun)
* **Full Name & Photo Description:** Mbak Sari, 23 tahun. Seorang mahasiswi/pekerja muda berpakaian rapi, terlihat sering memperhatikan ponsel pintarnya saat duduk di ruang tunggu bengkel motor[cite: 2].
* **Demographics:**
  * **Usia:** 23 tahun
  * **Lokasi:** Pasuruan, Jawa Timur
  * **Rentang Pendapatan:** Rp2.500.000 – Rp4.000.000 / bulan
  * **Pekerjaan:** Mahasiswi / Karyawan Swasta
* **Device Preference:** Menggunakan *smartphone* Android/iOS kelas menengah (*mid-range*) secara aktif untuk berbagai aktivitas harian.
* **Tech Savviness Level:** *Intermediate to Advanced*. Sangat fasih menggunakan berbagai aplikasi digital, *e-commerce*, *social media*, dan pemesanan *online*.
* **Goals and Motivations:**
  * Menghemat waktu dan tetap produktif mengerjakan tugas atau pekerjaan dari ponsel selama kendaraan diservis.
  * Mendapatkan kepastian estimasi waktu pengerjaan servis secara *real-time*.
  * Membeli minuman segar atau makanan ringan dari *tenant* sekitar kawasan tanpa harus berjalan panas-panasan atau meninggalkan area tunggu.
* **Pain Points:**
  * Kejenuhan dan rasa haus selama menunggu pengerjaan servis motor yang memakan waktu lama[cite: 2].
  * Informasi sisa waktu servis yang tidak pasti dari mekanik sehingga sulit mengatur jadwal kegiatan selanjutnya.
  * Enggan meninggalkan ruang tunggu bengkel untuk membeli jus atau air minum karena khawatir pengerjaan motornya selesai atau butuh konfirmasi mekanik[cite: 1, 2].

### Persona 3 (Internal POV): Staf Operasional, Mekanik, & Kasir Distrik
* **Peran:** Mekanik bengkel, karyawan toko bahan bangunan, pekerja garasi, dan staf depot "Dapoerku" yang juga bertindak sebagai agen promosi langsung (*influencer*) kepada pelanggan[cite: 1].
* **Kebutuhan:** Antarmuka layar lebar (Desktop) dengan tombol aksi cepat (1-klik) untuk memperbarui status pengerjaan kendaraan/truk serta memproses pesanan makanan tanpa mengganggu alur kerja fisik di lapangan.

---

## 3. Arsitektur Teknis & Strategi Deployment (Vercel + Local Index)

### 3.1 Routing & Pemisahan POV (Subdomain & Local Index Strategy)
Prototipe di-*deploy* ke Vercel sebagai aplikasi *client-side* murni menggunakan penyimpanan lokal (`localStorage` + `window.addEventListener('storage')`).

1. **Deteksi Subdomain & Query/Path Fallback:**
   * Aplikasi membaca `window.location.hostname` dan `window.location.pathname` pada `index.html`:
     * Jika *hostname* diawali `staff.` (misal: `staff.ladjuhub.vercel.app`) atau *path* `/staff` / `?pov=staff` -> Render **Staff View (Desktop)**.
     * Jika *hostname* diawali `customer.` (misal: `customer.ladjuhub.vercel.app`) atau *default* `/` -> Render **Customer View (Mobile-First)**.
2. **Sinkronisasi State Lintas POV (Same-Origin Local Storage):**
   * *Catatan Teknis:* Karena `localStorage` diisolasi oleh browser per *origin* (subdomain berbeda tidak berbagi `localStorage`), sediakan **Floating POV Switcher Bar** di bagian atas halaman (`[📱 Customer Mobile]` | `[💻 Staff Desktop]` | `[⚡ Split-Screen 2 POV]`).
   * Mode **Split-Screen** atau pembukaan 2 tab pada domain utama yang sama (`?pov=customer` dan `?pov=staff`) memungkinkan perubahan dari sisi karyawan langsung ter-update secara *real-time* di layar pelanggan melalui *event listener* `storage`.

### 3.2 Struktur Penyimpanan Lokal (`localStorage` Schema)
Gunakan key `ladju_hub_db` di `localStorage` dengan *initial seed data* otomatis:

```json
{
  "activeTickets": [
    {
      "ticketId": "TRK-104",
      "customerName": "Pak Anton",
      "personaType": "logistics",
      "serviceUnit": "Toko Bahan Bangunan (Bongkar Muat)",
      "vehicleNo": "N 8842 UV (Truk Engkel)",
      "waitingSpot": "Kursi Tunggu Garasi Blok B",
      "status": "IN_PROGRESS",
      "stepIndex": 2,
      "steps": ["Masuk Antrean", "Parkir Dermaga", "Proses Bongkar Muat", "Cek Surat Jalan", "Selesai"],
      "estimatedMinutesLeft": 45,
      "needConfirmation": false,
      "updatedAt": "10:15 WIB"
    },
    {
      "ticketId": "SRV-209",
      "customerName": "Mbak Sari",
      "personaType": "vehicle_owner",
      "serviceUnit": "Bengkel Motor",
      "vehicleNo": "N 3129 TBM (Honda Vario)",
      "waitingSpot": "Ruang Tunggu Bengkel Kursi #3",
      "status": "IN_PROGRESS",
      "stepIndex": 1,
      "steps": ["Masuk Antrean", "Pengecekan & Servis", "Ganti Oli/Sparepart", "Uji Coba Akhir", "Selesai"],
      "estimatedMinutesLeft": 35,
      "needConfirmation": false,
      "updatedAt": "10:20 WIB"
    }
  ],
  "fnbOrders": [
    {
      "orderId": "ORD-001",
      "ticketId": "TRK-104",
      "customerName": "Pak Anton",
      "deliverySpot": "Kursi Tunggu Garasi Blok B",
      "items": [
        { "name": "Paket Nasi Ayam Penyet Dapoerku", "qty": 1, "price": 15000 },
        { "name": "Es Teh Manis Jumbo", "qty": 1, "price": 4000 }
      ],
      "totalPrice": 19000,
      "paymentMethod": "TUNAI (Bayar di Kursi)",
      "status": "COOKING",
      "createdAt": "10:22 WIB"
    }
  ],
  "catalogItems": [
    { "id": "FNB-1", "category": "Dapoerku", "name": "Paket Nasi Ayam Goreng Kremes", "price": 15000, "badge": "Ayam Potong Keluarga" },
    { "id": "FNB-2", "category": "Dapoerku", "name": "Paket Nasi Telur Crispy + Sayur", "price": 10000, "badge": "Hemat" },
    { "id": "FNB-3", "category": "Jus Buah", "name": "Jus Alpukat Segar", "price": 8000, "badge": "Favorit" },
    { "id": "FNB-4", "category": "Jus Buah", "name": "Es Jeruk Peras Murni", "price": 6000, "badge": "Segar" },
    { "id": "RTL-1", "category": "Toko Perkakas", "name": "Kunci Pas Set 8-24mm", "price": 85000, "badge": "Siap Ambil" },
    { "id": "RTL-2", "category": "Ayam & Telur", "name": "Telur Ayam Negeri Segar (1 Kg)", "price": 27000, "badge": "Stok Internal" },
    { "id": "RTL-3", "category": "Air Isi Ulang", "name": "Isi Ulang Galon Mineral", "price": 6000, "badge": "Antar ke Kendaraan" }
  ]
}
```

---

## 4. Spesifikasi Fitur & Kebutuhan Fungsional

### 4.1 POV 1: Aplikasi Pelanggan (Customer View – Mobile First)
**Target Viewport:** `max-width: 430px` (terpusat menyerupai layar ponsel saat dibuka di monitor desktop, dan *full-width* responsif saat dibuka di ponsel).

#### A. Fitur Must-Have
1. **Quick Persona Switcher (Tanpa Login Rumit):**
   * Tombol pengalih instan di bagian atas untuk simulasi pengujian: **`[👤 Pak Anton - Sopir Truk]`** dan **`[👤 Mbak Sari - Servis Motor]`**.
   * Dirancang tanpa form registrasi panjang agar ramah bagi profil *Beginner* seperti Pak Anton.
2. **Kartu Live Status Tracker (Bengkel & Bongkar Muat):**
   * Menampilkan tahapan pengerjaan saat ini dalam bentuk *stepper* visual besar dan jelas, dilengkapi sisa waktu estimasi (contoh: *"Estimasi Selesai: ±45 Menit"*).
   * Menampilkan *alert banner* mencolok jika mekanik/petugas menekan tombol panggilan konfirmasi dari dashboard karyawan.
3. **Pesan-Antar Kuliner Internal ("Dapoerku" & "Jus Buah")[cite: 1, 2]:**
   * Katalog makanan dan minuman dengan harga terjangkau[cite: 1, 2].
   * Lokasi pengantaran otomatis terkunci sesuai titik tunggu pengguna (contoh: *"Antar ke: Kursi Tunggu Garasi Blok B"*), membebaskan pengguna dari kebingungan mengetik lokasi.
   * Pilihan metode pembayaran: **Tunai saat Diantar** (cocok untuk Pak Anton) dan **QRIS / E-Wallet Instan** (cocok untuk Mbak Sari).
4. **Live Tracker Pesanan Makanan:**
   * Menampilkan progres pesanan kuliner: `Diterima` -> `Dimasak di Dapoerku` -> `Diantar ke Kursi Anda` -> `Selesai`.

#### B. Fitur Nice-to-Have
1. **Katalog "Belanja Distrik Sambil Menunggu" (Cross-Selling Ekosistem)[cite: 2]:**
   * Menampilkan produk dari unit bisnis keluarga lainnya: **Toko Perkakas**, **Toko Bahan Bangunan**, **Ayam Potong & Telur**, serta **Air Isi Ulang**[cite: 2].
   * Barang yang dipesan akan disiapkan oleh staf dan langsung dimuat ke kendaraan pelanggan saat servis/bongkar muat selesai.
2. **Tombol Panggil Petugas (1-Tap Assistance):**
   * Tombol bantuan cepat apabila pelanggan ingin menanyakan sesuatu tanpa harus meninggalkan tempat duduknya.

---

### 4.2 POV 2: Dashboard Karyawan (Staff View – Desktop First)
**Target Viewport:** `min-width: 1024px` (Layout *multi-column dashboard* untuk layar monitor admin/kasir/bengkel).

#### A. Fitur Must-Have
1. **Panel Kontrol Antrean Bengkel & Bongkar Muat[cite: 2]:**
   * Menampilkan daftar kartu pelanggan aktif (Pak Anton & Mbak Sari).
   * **Aksi Cepat 1-Klik:**
     * `[◀ Mundur Tahap]` / `[Majukan Tahap ▶]` untuk mengubah *progress bar* pelanggan secara langsung.
     * `[-10 Menit]` / `[+10 Menit]` untuk mengoreksi estimasi waktu tunggu.
     * `[🔔 Panggil / Butuh Konfirmasi Mekanik]` untuk mengirim peringatan ke layar HP pelanggan.
2. **Panel Pesanan Masuk "Dapoerku" & Katalog Distrik[cite: 1, 2]:**
   * Daftar antrean pesanan makanan, minuman, dan barang toko lengkap dengan **Nama Pelanggan**, **Lokasi Kursi Tunggu**, serta **Status Pembayaran**.
   * Tombol perubahan status: `[Proses / Masak]` -> `[Antar ke Kursi]` -> `[Selesai]`.
3. **Form Registrasi Tiket Baru (Check-In Counter):**
   * Form sederhana bagi staf untuk menambahkan kendaraan/pelanggan baru ke dalam antrean.

#### B. Fitur Nice-to-Have
1. **Widget Metrik Sinergi Ekonomi Internal[cite: 1, 2]:**
   * Menampilkan ringkasan dampak bisnis: Total Pengunjung Menunggu, Konversi Pesanan Dapoerku, dan Total Perputaran Pendapatan Internal Hari Ini[cite: 1, 2].
2. **Tombol Reset Data Demo (`Reset LocalStorage`):**
   * Mengembalikan seluruh status antrean dan pesanan ke kondisi awal (*seed data*) dengan 1 klik untuk memudahkan pengulangan demo.

---

## 5. Skenario Alur Pengujian (End-to-End User Flow)

1. **Skenario Pak Anton (Bongkar Muat & Pesan Makan Tunai):**
   * Pada **Customer View (Mobile)**, pilih persona **Pak Anton**.
   * Pak Anton melihat status truknya sedang dalam tahap *"Proses Bongkar Muat (Sisa ±45 Menit)"*.
   * Karena lapar dan enggan keluar kawasan[cite: 1, 2], Pak Anton membuka menu **Dapoerku**, memilih *Paket Nasi Ayam Goreng Kremes*[cite: 1, 2], memilih metode **Tunai**, dan menekan tombol **Pesan**.
   * Pada **Staff View (Desktop)**, pesanan baru langsung muncul beserta lokasi *"Kursi Tunggu Garasi Blok B"*. Staf menekan tombol **`[Antar ke Kursi]`**, dan status di layar HP Pak Anton otomatis berubah secara *real-time*.

2. **Skenario Mbak Sari (Servis Motor, QRIS, & Panggilan Mekanik):**
   * Pada **Customer View (Mobile)**, ganti persona ke **Mbak Sari**.
   * Mbak Sari memesan *Jus Alpukat Segar* dari Toko Jus Buah menggunakan **QRIS**[cite: 2].
   * Pada **Staff View (Desktop)**, mekanik menekan tombol **`[🔔 Butuh Konfirmasi Mekanik]`** dan **`[Majukan Tahap ▶]`** pada tiket motor Mbak Sari.
   * Layar HP Mbak Sari seketika menampilkan notifikasi panggilan mekanik dan memperbarui progres servis motornya tanpa *refresh* halaman.

---

## 6. Spesifikasi UI/UX & Panduan Implementasi
* **Tech Stack Prototipe:** HTML5, Tailwind CSS (via CDN atau Vite), dan Vanilla JavaScript / React (SPA) tanpa ketergantungan *backend* eksternal agar siap di-*deploy* instan ke Vercel.
* **Aksesibilitas Visual:**
  * Gunakan ukuran teks minimal `16px` dan tombol aksi minimal tinggi `48px` pada tampilan *mobile* untuk memudahkan navigasi pengguna berusia 40+ tahun (Pak Anton).
  * Gunakan indikator warna semantik yang tegas: **Biru** (Menunggu Antrean), **Oranye/Kuning** (Sedang Dikerjakan/Dimasak), **Hijau** (Selesai/Diantar), dan **Merah** (Butuh Konfirmasi).