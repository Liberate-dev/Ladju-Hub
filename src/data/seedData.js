export const STORAGE_KEY = 'ladju_hub_db';

export const INITIAL_SEED_DATA = {
  activeTickets: [
    {
      ticketId: 'TRK-104',
      customerName: 'Pak Anton',
      personaType: 'logistics',
      personaLabel: 'Sopir Truk Logistik (42 thn)',
      serviceUnit: 'Toko Bahan Bangunan (Bongkar Muat)',
      cargoDetail: 'Bongkar 180 Sak Semen & Muat Besi Ulir',
      vehicleNo: 'N 8842 UV (Truk Engkel)',
      waitingSpot: 'Kursi Tunggu Garasi Blok B',
      status: 'IN_PROGRESS',
      stepIndex: 2,
      steps: [
        'Masuk Antrean',
        'Parkir Dermaga',
        'Proses Bongkar Muat',
        'Cek Surat Jalan',
        'Selesai'
      ],
      estimatedMinutesLeft: 45,
      needConfirmation: false,
      confirmationNote:
        'Petugas Gudang memanggil ke Loket Dermaga: Mohon konfirmasi jumlah sak semen & tanda tangan Surat Jalan (DO).',
      needAssistance: false,
      assistanceNote: '',
      updatedAt: '10:15 WIB'
    },
    {
      ticketId: 'SRV-209',
      customerName: 'Mbak Sari',
      personaType: 'vehicle_owner',
      personaLabel: 'Pemilik Kendaraan / Mahasiswi (23 thn)',
      serviceUnit: 'Bengkel Motor',
      cargoDetail: 'Servis Berkala CVT + Ganti Oli Mesin',
      vehicleNo: 'N 3129 TBM (Honda Vario)',
      waitingSpot: 'Ruang Tunggu Bengkel Kursi #3',
      status: 'IN_PROGRESS',
      stepIndex: 1,
      steps: [
        'Masuk Antrean',
        'Pengecekan & Servis',
        'Ganti Oli/Sparepart',
        'Uji Coba Akhir',
        'Selesai'
      ],
      estimatedMinutesLeft: 35,
      needConfirmation: false,
      confirmationNote:
        'Mekanik Bengkel memanggil: Perlu persetujuan penggantian kampas rem depan sebelum lanjut dipasang.',
      needAssistance: false,
      assistanceNote: '',
      updatedAt: '10:20 WIB'
    }
  ],
  fnbOrders: [
    {
      orderId: 'ORD-001',
      orderScope: 'CULINARY',
      ticketId: 'TRK-104',
      customerName: 'Pak Anton',
      vehicleNo: 'N 8842 UV (Truk Engkel)',
      deliverySpot: 'Kursi Tunggu Garasi Blok B',
      items: [
        {
          name: 'Paket Nasi Ayam Penyet Dapoerku',
          qty: 1,
          price: 15000,
          category: 'Dapoerku',
          group: 'culinary'
        },
        {
          name: 'Es Teh Manis Jumbo',
          qty: 1,
          price: 4000,
          category: 'Dapoerku',
          group: 'culinary'
        }
      ],
      totalPrice: 19000,
      paymentMethod: 'TUNAI (Bayar di Kursi)',
      status: 'COOKING',
      createdAt: '10:22 WIB'
    },
    {
      orderId: 'RTL-001',
      orderScope: 'DISTRICT',
      ticketId: 'SRV-209',
      customerName: 'Mbak Sari',
      vehicleNo: 'N 3129 TBM (Honda Vario)',
      deliverySpot: 'Dimuat ke Motor N 3129 TBM (Ruang Tunggu Kursi #3)',
      items: [
        {
          name: 'Telur Ayam Negeri Segar (1 Kg)',
          qty: 1,
          price: 27000,
          category: 'Ayam & Telur',
          group: 'district'
        }
      ],
      totalPrice: 27000,
      paymentMethod: 'QRIS / E-Wallet Instan',
      status: 'RECEIVED',
      createdAt: '10:24 WIB'
    }
  ],
  catalogItems: [
    {
      id: 'FNB-1',
      category: 'Dapoerku',
      group: 'culinary',
      name: 'Paket Nasi Ayam Goreng Kremes',
      price: 15000,
      badge: 'Ayam Potong Keluarga',
      desc: 'Nasi hangat, ayam potong segar bumbu kuning, kremesan renyah, lalapan & sambal korek.',
      prepTime: '8-10 mnt',
      available: true
    },
    {
      id: 'FNB-2',
      category: 'Dapoerku',
      group: 'culinary',
      name: 'Paket Nasi Telur Crispy + Sayur',
      price: 10000,
      badge: 'Hemat',
      desc: 'Nasi putih porsi kenyang, telur dadar crispy stok peternakan sendiri, tumis sayur harian.',
      prepTime: '5-7 mnt',
      available: true
    },
    {
      id: 'FNB-5',
      category: 'Dapoerku',
      group: 'culinary',
      name: 'Es Teh Manis Jumbo Garasi',
      price: 4000,
      badge: 'Pelepas Dahaga',
      desc: 'Teh seduh wangi melati ukuran gelas besar, pas untuk menemani waktu tunggu.',
      prepTime: '2 mnt',
      available: true
    },
    {
      id: 'FNB-3',
      category: 'Jus Buah',
      group: 'culinary',
      name: 'Jus Alpukat Segar',
      price: 8000,
      badge: 'Favorit',
      desc: 'Alpukat mentega kental dengan susu cokelat, diblender langsung dengan air mineral galon.',
      prepTime: '4 mnt',
      available: true
    },
    {
      id: 'FNB-4',
      category: 'Jus Buah',
      group: 'culinary',
      name: 'Es Jeruk Peras Murni',
      price: 6000,
      badge: 'Segar',
      desc: 'Perasan jeruk manis asli tanpa pemanis buatan, dingin dan menyegarkan.',
      prepTime: '3 mnt',
      available: true
    },
    {
      id: 'RTL-1',
      category: 'Toko Perkakas',
      group: 'district',
      name: 'Kunci Pas Set 8-24mm',
      price: 85000,
      badge: 'Siap Ambil',
      desc: 'Set kunci pas baja chrome vanadium 8 pcs, langsung disiapkan ke bagasi/kabin kendaraan Anda.',
      prepTime: 'Siap muat',
      available: true
    },
    {
      id: 'RTL-2',
      category: 'Ayam & Telur',
      group: 'district',
      name: 'Telur Ayam Negeri Segar (1 Kg)',
      price: 27000,
      badge: 'Stok Internal',
      desc: 'Telur ayam negeri panen pagi dari unit ternak keluarga, dikemas aman dalam tray.',
      prepTime: 'Siap muat',
      available: true
    },
    {
      id: 'RTL-3',
      category: 'Air Isi Ulang',
      group: 'district',
      name: 'Isi Ulang Galon Mineral',
      price: 6000,
      badge: 'Antar ke Kendaraan',
      desc: 'Air minum isi ulang filtrasi UV & RO, petugas siap bantu angkat langsung ke kendaraan.',
      prepTime: '5 mnt',
      available: true
    },
    {
      id: 'RTL-4',
      category: 'Toko Bahan Bangunan',
      group: 'district',
      name: 'Tali Tambang Pengikat Muatan (10m)',
      price: 32000,
      badge: 'Logistik & Armada',
      desc: 'Tali tambang nilon kuat diameter 10mm untuk pengaman terpal dan muatan bak truk.',
      prepTime: 'Siap muat',
      available: true
    }
  ]
};
