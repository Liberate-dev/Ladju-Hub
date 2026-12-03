# Ladju Hub — Render Layar HD (High Definition Assets)

Koleksi render visual beresolusi tinggi (**HD / Retina / 4K UHD**) untuk seluruh halaman, menu fasilitas, dan meja kerja operasional **Ladju Hub**.

Dibuat menggunakan automated script [`scripts/capture-hd.js`](../scripts/capture-hd.js) dengan rasio skala piksel tinggi (`deviceScaleFactor: 2` untuk desktop & `deviceScaleFactor: 3` untuk mobile) dan font rendering optimal.

Untuk me-render ulang seluruh halaman kapan saja:
```bash
npm run render
```

---

## Daftar File Render HD

### 1. Dual-POV Stage (Keynote Presentation)
- **Resolusi:** `3840 x 2160` (4K UHD)
- [`01-split-screen/split-screen-keynote.png`](01-split-screen/split-screen-keynote.png): Layar panggung demonstrasi split-screen asimetris (Mockup Ponsel Pelanggan + Monitor Dashboard Staf).

### 2. Layar Mobile Pelanggan (Customer View)
- **Resolusi:** `1290 x 2796` (Super Retina Mobile HD)
- [`02-customer-mobile/01-customer-beranda-kawasan.png`](02-customer-mobile/01-customer-beranda-kawasan.png): Beranda Portal Kawasan (Pak Anton TRK-104, info kendaraan aktif, 4 akses cepat, direktori 8 unit bisnis keluarga).
- [`02-customer-mobile/02-customer-bengkel-motor.png`](02-customer-mobile/02-customer-bengkel-motor.png): Fasilitas Bengkel Motor (Status pit servis, stepper tahapan, rincian mekanik, tombol panggil mekanik).
- [`02-customer-mobile/03-customer-logistik-bongkarmuat.png`](02-customer-mobile/03-customer-logistik-bongkarmuat.png): Fasilitas Dermaga Logistik & Bongkar Muat Bahan Bangunan (DO semen, stepper progres, tombol panggil dermaga).
- [`02-customer-mobile/04-customer-dapoerku-jus.png`](02-customer-mobile/04-customer-dapoerku-jus.png): Katalog Kuliner Depot Dapoerku & Jus Segar (Menu santap hangat & minuman diantar ke kursi).
- [`02-customer-mobile/05-customer-toko-ritel.png`](02-customer-mobile/05-customer-toko-ritel.png): Katalog Toko Ritel Kawasan (Material bangunan, perkakas, telur segar, air galon).
- [`02-customer-mobile/06-customer-pesanan-keranjang.png`](02-customer-mobile/06-customer-pesanan-keranjang.png): Live Tracker Pesanan Aktif & Keranjang Belanja.
- [`02-customer-mobile/07-customer-persona-mbak-sari.png`](02-customer-mobile/07-customer-persona-mbak-sari.png): Beranda Pelanggan Persona 2 (Mbak Sari - Honda Vario SRV-209).

### 3. Dashboard Desktop Karyawan (Staff View)
- **Resolusi:** `3840 x 2160` (4K UHD)
- [`03-staff-desktop/01-staff-logistik-bongkarmuat.png`](03-staff-desktop/01-staff-logistik-bongkarmuat.png): Meja Kerja Staf Toko Bahan Bangunan & Dermaga Logistik.
- [`03-staff-desktop/02-staff-bengkel-motor.png`](03-staff-desktop/02-staff-bengkel-motor.png): Meja Kerja Staf Mekanik Bengkel Motor.
- [`03-staff-desktop/03-staff-dapoerku-jus.png`](03-staff-desktop/03-staff-dapoerku-jus.png): Meja Kerja Staf Dapur Dapoerku & Toko Jus Buah.
- [`03-staff-desktop/04-staff-toko-ritel.png`](03-staff-desktop/04-staff-toko-ritel.png): Meja Kerja Staf Toko Ritel & Muat Barang ke Kendaraan.
- [`03-staff-desktop/05-staff-manajer-kawasan-overview.png`](03-staff-desktop/05-staff-manajer-kawasan-overview.png): Meja Kerja Manajer Kawasan — Executive Overview & Metrik Sinergi Ekonomi.

### 4. Form & Work Order Staf (Modal/Dialog Views)
- **Resolusi:** `3840 x 2160` (4K UHD)
- [`04-staff-forms/01-staff-form-input-do-logistik.png`](04-staff-forms/01-staff-form-input-do-logistik.png): Form Input Surat Jalan (DO) Truk Bongkar Muat Baru.
- [`04-staff-forms/02-staff-form-input-work-order-bengkel.png`](04-staff-forms/02-staff-form-input-work-order-bengkel.png): Form Input Work Order Servis Motor Bengkel.
- [`04-staff-forms/03-staff-form-tambah-menu-dapoerku.png`](04-staff-forms/03-staff-form-tambah-menu-dapoerku.png): Form Tambah Menu Kuliner Dapoerku / Jus Buah.
- [`04-staff-forms/04-staff-form-tambah-produk-ritel.png`](04-staff-forms/04-staff-form-tambah-produk-ritel.png): Form Tambah Produk Ritel Kawasan.

### 5. Full-Page Top-to-Bottom (Capture Halaman Penuh)
- [`05-fullpage/fullpage-customer-beranda.png`](05-fullpage/fullpage-customer-beranda.png): `1290 x 5112`
- [`05-fullpage/fullpage-customer-dapoerku.png`](05-fullpage/fullpage-customer-dapoerku.png): `1290 x 5304`
- [`05-fullpage/fullpage-customer-toko-ritel.png`](05-fullpage/fullpage-customer-toko-ritel.png): `1290 x 5094`
- [`05-fullpage/fullpage-staff-manajer-all.png`](05-fullpage/fullpage-staff-manajer-all.png): `3840 x 2592`
