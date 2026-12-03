# Rencana Implementasi: LadjuHub (Tugas Kuliah - Real Web App)

Dokumen ini merupakan panduan arsitektur dan implementasi teknis untuk tugas kuliah pengembangan web terintegrasi **LadjuHub**, dengan prinsip **CLEAN Architecture**, **SOLID**, sistem routing subfolder (`/` dan `/mitra`), autentikasi terisolasi per mitra bisnis, serta **Interactive Motion Intro Experience** di sisi pelanggan.

---

## 1. Sasaran & Prinsip Utama

1. **Simpel, Bersih, & Zero-Hassle Setup:**
   - Tidak memerlukan setup database cloud yang ribet. Cukup clone repositori, jalankan satu perintah, langsung berjalan di laptop siapa pun (termasuk saat demo di depan dosen/penguji).
2. **CLEAN Architecture & SOLID Principles:**
   - **Single Responsibility (SRP):** Layer Entity, Repository, Service/Use-Case, dan UI terpisah rapi. Sangat bagus untuk penjelasan bab arsitektur laporan kuliah.
   - **Open/Closed (OCP):** Penambahan mitra/tenant baru mudah dilakukan tanpa mengutak-atik alur antrean yang sudah ada.
   - **Liskov Substitution (LSP):** Abstraksi Repository (bisa bertukar antara InMemory/File/Database adapter tanpa mengubah controller).
   - **Interface Segregation (ISP):** Antarmuka API dan hak akses terspesialisasi per unit kerja mitra.
   - **Dependency Inversion (DIP):** Modul presentasi bergantung pada abstraksi interface service, bukan implementasi langsung.
3. **Pembagian Tampilan (Subfolder Biasa):**
   - **`/` : Customer View** (Desain **Mobile Responsive First**, dilengkapi **Interactive Intro Motion / Onboarding** pengenalan kawasan & alur tunggu, ramah bagi sopir truk dan pemilik motor tanpa beban login).
   - **`/mitra` : Mitra & Karyawan View** (Desain **Full Desktop Dashboard**, login 1 user per mitra, menu terisolasi khusus unitnya).

---

## 2. Tech Stack Sederhana & Efektif

| Layer | Teknologi | Peran & Alasan |
|---|---|---|
| **Frontend** | **React 18 + Vite** | Ringan, cepat, reaktif, standar industri modern. |
| **Animation & Motion** | **`framer-motion` / Motion CSS** | Memberikan animasi intro *smooth*, transisi tab fluid, micro-interactions, dan *high-end polish* untuk demo kuliah. |
| **Styling** | **Tailwind CSS v4 + `@phosphor-icons/react`** | Desain clean, modern, responsif, tanpa emoji amatir. |
| **Routing** | **Client-side Subfolder Router (`/` dan `/mitra`)** | Simpel, tidak perlu konfigurasi DNS/Subdomain. |
| **Backend & API** | **Node.js (Express.js)** | REST API terstruktur, modular, dan mudah dipahami. |
| **Realtime Sync** | **WebSocket / Server-Sent Events (SSE)** | Sinkronisasi instan dua arah antara HP Customer dan Desktop Mitra. |
| **Database** | **SQLite / File-Based Persistent DB** | File lokal mandiri, tanpa instalasi server DB eksternal, konsisten dan aman. |
| **Autentikasi Mitra** | **JWT / Secure Session Token** | Autentikasi stateless dengan role/unit scope per mitra. |

---

## 3. Fitur Spesial Customer: Interactive Motion Intro Experience

Pada saat pelanggan pertama kali membuka URL `/`:
1. **Fluid Intro Card / Splash Screen (Hypermotion):**
   - Animasi sambutan visual: *"Selamat Datang di Ladju Hub — Kawasan Bisnis Terpadu Keluarga"*.
   - Visualisasi 3 pilar layanan kawasan: *Live Tracking Kendaraan*, *Pesan Santap Dapoerku ke Kursi Tunggu*, dan *Belanja Ritel Langsung Muat*.
2. **Pilihan Persona Cepat (1-Klik):**
   - **[🚙 Saya Mbak Sari - Servis Motor]** $\rightarrow$ Langsung masuk ke live tracker Bengkel Motor pit #2.
   - **[🚚 Saya Pak Anton - Logistik Truk]** $\rightarrow$ Langsung masuk ke live tracker Dermaga Bongkar Muat.
   - **[☕ Saya Pengunjung Umum / Mau Kuliner]** $\rightarrow$ Langsung masuk ke katalog Dapoerku & Ritel.
3. Tombol *"Lewati Intro"* dan opsi *"Jangan tampilkan lagi"* (disimpan di `sessionStorage`/`localStorage`) agar saat demo bisa dibuka berulang atau langsung masuk.

---

## 4. Matriks Akun Mitra & Isolasi Hak Akses (RBAC)

Saat membuka halaman `/mitra`, sistem menyajikan form login. Disediakan kredensial siap pakai untuk demo:

| Username | Password | Unit Bisnis | Menu yang Dapat Diakses | Isolasi Data |
|---|---|---|---|---|
| `mitra_bengkel` | `ladju123` | **Bengkel Motor** | • Work order pit servis motor (`SRV-*`)<br>• Kontrol tahapan mekanik<br>• Koreksi estimasi menit<br>• Panggil konfirmasi pemilik motor | **Terkunci ke Bengkel.** Tidak dapat melihat pesanan makanan atau bongkar muat. |
| `mitra_logistik` | `ladju123` | **Toko Bangunan & Logistik** | • Tiket truk bongkar muat (`TRK-*`)<br>• Cek Surat Jalan (DO)<br>• Stepper dermaga logistik<br>• Katalog material semen/besi | **Terkunci ke Logistik.** Tidak dapat melihat pesanan servis motor atau dapoerku. |
| `mitra_dapoerku` | `ladju123` | **Dapoerku & Jus Buah** | • Antrean pesanan kuliner (`ORD-*`)<br>• Tombol aksi: Masak $\rightarrow$ Antar Kursi $\rightarrow$ Selesai<br>• Tambah menu baru F&B<br>• Saklar ketersediaan stok menu | **Terkunci ke Kuliner.** Hanya memproses makanan dan minuman. |
| `mitra_ritel` | `ladju123` | **Toko Ritel Distrik** (Perkakas, Galon, Telur) | • Antrean barang ritel (`RTL-*`)<br>• Tombol aksi: Siapkan $\rightarrow$ Muat ke Kendaraan $\rightarrow$ Selesai<br>• Tambah produk ritel baru<br>• Saklar stok barang | **Terkunci ke Ritel.** Hanya memproses barang yang dimuat ke kendaraan. |
| `admin_kawasan` | `ladju123` | **Pengelola Kawasan (Keluarga Ladju)** | • Konsolidasi seluruh 4 meja kerja di atas<br>• Widget Metrik Sinergi Ekonomi Kawasan | Akses eksekutif ke semua unit. |

*Catatan: Pelanggan di `/` tidak perlu login, langsung menikmati layanan.*

---

## 5. Struktur Arsitektur CLEAN

```text
LadjuHub/
├── server/                           # Backend Node.js
│   ├── src/
│   │   ├── core/                     # [Domain Layer]
│   │   │   ├── entities/             # Ticket.js, Order.js, CatalogItem.js, User.js
│   │   │   └── repositories/         # IUserRepository.js, ITicketRepository.js, etc.
│   │   ├── use-cases/                # [Application Layer / Services]
│   │   │   ├── auth/                 # LoginMitraUseCase.js, VerifyTokenUseCase.js
│   │   │   ├── tickets/              # UpdateTicketStepUseCase.js, AdjustTimeUseCase.js
│   │   │   ├── orders/               # CreateOrderUseCase.js, UpdateOrderStatusUseCase.js
│   │   │   └── catalog/              # ToggleStockUseCase.js, AddCatalogItemUseCase.js
│   │   ├── infrastructure/           # [Data Layer]
│   │   │   ├── db/                   # SQLite / File Storage adapter
│   │   │   └── repositories/         # SqliteTicketRepository.js, etc.
│   │   ├── presentation/             # [Interface Layer]
│   │   │   ├── controllers/          # AuthController.js, TicketController.js, etc.
│   │   │   ├── middlewares/          # authMiddleware.js, roleGuard.js
│   │   │   └── websocket/            # realtimeHub.js
│   │   └── index.js                  # Entry point backend
│   └── package.json
│
├── src/                              # Frontend React
│   ├── core/                         # Definisi tipe & domain frontend
│   ├── services/                     # ApiClient.js, AuthService.js, WebSocketClient.js
│   ├── context/                      # AuthContext.jsx & LadjuContext.jsx
│   ├── components/
│   │   ├── intro/                    # [Motion Intro / Onboarding Experience]
│   │   │   └── CustomerIntroModal.jsx
│   │   ├── customer/                 # Tampilan Pelanggan (Mobile First di '/')
│   │   │   ├── CustomerLayout.jsx
│   │   │   ├── HomeView.jsx
│   │   │   ├── TrackerCard.jsx
│   │   │   └── CulinaryCatalog.jsx
│   │   └── staff/                    # Tampilan Mitra (Desktop di '/mitra')
│   │       ├── MitraLoginView.jsx    # Form Login Mitra
│   │       ├── MitraLayout.jsx       # Layout Dashboard Desktop
│   │       └── desks/                # Meja kerja spesifik per unit mitra
│   ├── App.jsx                       # Subfolder Router ('/' & '/mitra')
│   └── main.jsx
├── plan.md
└── package.json
```

---

## 6. Rencana Langkah Eksekusi (Roadmap)

- **Langkah 1:** Pasang library `framer-motion` & buat modul backend Node.js Express modular di folder `server/` lengkap dengan REST API, WebSocket, dan akun seed mitra.
- **Langkah 2:** Buat komponen `CustomerIntroModal.jsx` dengan animasi motion halus (branding LadjuHub, intro ekosistem kawasan, & 1-tap persona selector).
- **Langkah 3:** Implementasi Subfolder Router di `App.jsx`:
  - `/` $\rightarrow$ Customer Mobile First (+ Intro Motion).
  - `/mitra` $\rightarrow$ Mitra Desktop Dashboard (+ Login Form & isolasi meja kerja per akun).
- **Langkah 4:** Sambungkan Frontend ke REST API & WebSocket Realtime.
- **Langkah 5:** Pengujian menyeluruh skenario demo tugas kuliah.
