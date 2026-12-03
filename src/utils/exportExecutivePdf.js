/**
 * Formal A4 Executive PDF Report Generator (Client-Side Vector PDF via jsPDF + AutoTable)
 * Uses dynamic import so main bundle stays lightweight until Admin clicks Unduh PDF.
 */

function formatDateLongID(date) {
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  }).format(date);
}

function formatTimeWIB(date) {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${hh}:${mm} WIB`;
}

function getOrderStatusLabel(order) {
  const isDistrict = order.orderScope === 'DISTRICT';
  const map = isDistrict
    ? {
        RECEIVED: 'Pesanan Masuk',
        COOKING: 'Dikemas',
        DELIVERING: 'Dimuat ke Kendaraan',
        COMPLETED: 'Selesai Dimuat'
      }
    : {
        RECEIVED: 'Pesanan Masuk',
        COOKING: 'Sedang Dimasak',
        DELIVERING: 'Diantar ke Kursi',
        COMPLETED: 'Selesai Disajikan'
      };
  return map[order.status] || order.status;
}

export async function exportExecutivePdf({
  db,
  analytics,
  culinaryOrders,
  districtOrders,
  formatRupiah
}) {
  const [{ jsPDF }, autoTableModule] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable')
  ]);
  const autoTable = autoTableModule.default || autoTableModule;

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const now = new Date();
  const dateStamp = now.toISOString().slice(0, 10).replace(/-/g, '');
  const timeStamp = `${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}`;
  const docNumber = `LJH/EXEC/${dateStamp}-${timeStamp}`;

  const pageWidth = doc.internal.pageSize.getWidth(); // 210mm
  const pageHeight = doc.internal.pageSize.getHeight(); // 297mm
  const marginX = 15;
  const contentWidth = pageWidth - marginX * 2; // 180mm

  // Helper to ensure enough vertical space or add new page cleanly
  const ensureSpace = (neededMm, currentY) => {
    if (currentY + neededMm > pageHeight - 20) {
      doc.addPage();
      return 22;
    }
    return currentY;
  };

  const drawSectionHeading = (title, yPos) => {
    const y = ensureSpace(18, yPos);
    doc.setFillColor(241, 245, 249);
    doc.rect(marginX, y, contentWidth, 7, 'F');
    doc.setDrawColor(29, 78, 216);
    doc.setLineWidth(0.8);
    doc.line(marginX, y, marginX, y + 7);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    doc.text(title, marginX + 3, y + 4.8);
    return y + 10;
  };

  // =========================================================================
  // 1. KOP SURAT RESMI (OFFICIAL LETTERHEAD)
  // =========================================================================
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 4.5, 'F');
  doc.setFillColor(29, 78, 216);
  doc.rect(0, 4.5, pageWidth, 1.2, 'F');

  let y = 13;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(15, 23, 42);
  doc.text('LADJU HUB — KAWASAN BISNIS KELUARGA TERPADU', pageWidth / 2, y, {
    align: 'center'
  });

  y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text(
    'Bengkel Motor  •  Toko Bahan Bangunan & Dermaga Logistik  •  Depot Dapoerku & Jus Buah  •  Toko Ritel Distrik',
    pageWidth / 2,
    y,
    { align: 'center' }
  );

  y += 3.5;
  doc.setDrawColor(15, 23, 42);
  doc.setLineWidth(0.7);
  doc.line(marginX, y, pageWidth - marginX, y);
  doc.setDrawColor(148, 163, 184);
  doc.setLineWidth(0.25);
  doc.line(marginX, y + 1.1, pageWidth - marginX, y + 1.1);

  // =========================================================================
  // 2. JUDUL DOKUMEN & METADATA RESMI
  // =========================================================================
  y += 8;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.setTextColor(15, 23, 42);
  doc.text('LAPORAN EKSEKUTIF KEUANGAN & KINERJA PELAYANAN MITRA', pageWidth / 2, y, {
    align: 'center'
  });

  y += 5;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.3);
  doc.roundedRect(marginX, y, contentWidth, 16, 1.5, 1.5, 'FD');

  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.setFont('helvetica', 'bold');
  doc.text('Nomor Dokumen', marginX + 3, y + 5.5);
  doc.text('Tanggal Cetak', marginX + 3, y + 11.5);
  doc.text('Unit Penyusun', marginX + 94, y + 5.5);
  doc.text('Periode Snapshot', marginX + 94, y + 11.5);

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(15, 23, 42);
  doc.text(`:  ${docNumber}`, marginX + 31, y + 5.5);
  doc.text(`:  ${formatDateLongID(now)}, ${formatTimeWIB(now)}`, marginX + 31, y + 11.5);
  doc.text(':  Manajer Kawasan (Audit Read-Only)', marginX + 122, y + 5.5);
  doc.text(':  Live Data Operasional Lintas Unit', marginX + 122, y + 11.5);

  y += 22;

  // =========================================================================
  // BAB I — RINGKASAN EKSEKUTIF (KPI UTAMA)
  // =========================================================================
  y = drawSectionHeading('BAB I. RINGKASAN EKSEKUTIF KAWASAN', y);

  autoTable(doc, {
    startY: y,
    margin: { left: marginX, right: marginX },
    theme: 'grid',
    head: [
      [
        'Total Perputaran Ekonomi',
        'Omzet Terealisasi vs Pipeline',
        'Konversi Cross-Selling',
        'Antrean & Rerata Progres SLA'
      ]
    ],
    body: [
      [
        `${formatRupiah(analytics.totalRevenue)}\n(${db.fnbOrders.length} transaksi • AOV ${formatRupiah(
          analytics.avgOrderValue
        )})`,
        `Selesai: ${formatRupiah(analytics.realizedRevenue)}\nProses: ${formatRupiah(
          analytics.pipelineRevenue
        )}`,
        `${analytics.conversionRate}%\n(${analytics.ticketsWithOrders} dari ${analytics.totalVisitors} pengunjung)`,
        `${analytics.totalVisitors} Kendaraan • ${analytics.activeOrdersCount} Order Aktif\nProgres ${analytics.allTicketsPerf.avgProgressPct}% (±${analytics.allTicketsPerf.avgEtaMinutes} mnt)`
      ]
    ],
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8,
      halign: 'left'
    },
    bodyStyles: {
      fontSize: 8.2,
      textColor: [15, 23, 42],
      cellPadding: 3
    }
  });

  y = doc.lastAutoTable.finalY + 8;

  // =========================================================================
  // BAB II — LAPORAN KEUANGAN TERPADU
  // =========================================================================
  y = drawSectionHeading('BAB II. LAPORAN KEUANGAN TERPADU PER UNIT BISNIS', y);

  autoTable(doc, {
    startY: y,
    margin: { left: marginX, right: marginX },
    theme: 'grid',
    head: [['No', 'Unit Bisnis', 'Kelompok', 'Item Terjual', 'Order', 'Total Omzet (IDR)', 'Kontribusi']],
    body: analytics.categoryRows.map((row, idx) => [
      String(idx + 1),
      row.label,
      row.group,
      String(row.qtySold),
      String(row.txCount),
      formatRupiah(row.revenue),
      `${row.sharePct}%`
    ]),
    foot: [
      [
        '',
        'TOTAL PENDAPATAN KAWASAN',
        '',
        String(analytics.categoryRows.reduce((s, r) => s + r.qtySold, 0)),
        String(db.fnbOrders.length),
        formatRupiah(analytics.totalRevenue),
        '100%'
      ]
    ],
    headStyles: {
      fillColor: [5, 150, 105],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8
    },
    footStyles: {
      fillColor: [15, 23, 42],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8
    },
    bodyStyles: {
      fontSize: 8,
      textColor: [15, 23, 42]
    },
    columnStyles: {
      0: { halign: 'center', cellWidth: 10 },
      3: { halign: 'right', cellWidth: 20 },
      4: { halign: 'right', cellWidth: 15 },
      5: { halign: 'right', cellWidth: 34, fontStyle: 'bold' },
      6: { halign: 'right', cellWidth: 20 }
    }
  });

  y = doc.lastAutoTable.finalY + 6;
  y = ensureSpace(38, y);

  // 2.2 Rekap Metode Pembayaran & Realisasi + Top Produk
  autoTable(doc, {
    startY: y,
    margin: { left: marginX, right: marginX },
    theme: 'grid',
    head: [['Metode Pembayaran / Status', 'Jumlah Transaksi', 'Nominal (IDR)', 'Porsi Omzet']],
    body: [
      [
        'Tunai (Bayar di Kursi)',
        String(analytics.cashOrdersCount),
        formatRupiah(analytics.cashRevenue),
        `${
          analytics.totalRevenue > 0
            ? Math.round((analytics.cashRevenue / analytics.totalRevenue) * 100)
            : 0
        }%`
      ],
      [
        'QRIS / E-Wallet Instan',
        String(analytics.qrisOrdersCount),
        formatRupiah(analytics.qrisRevenue),
        `${
          analytics.totalRevenue > 0
            ? Math.round((analytics.qrisRevenue / analytics.totalRevenue) * 100)
            : 0
        }%`
      ],
      [
        'Pendapatan Terealisasi (Order Selesai)',
        String(
          db.fnbOrders.filter((o) => o.status === 'COMPLETED').length
        ),
        formatRupiah(analytics.realizedRevenue),
        `${
          analytics.totalRevenue > 0
            ? Math.round((analytics.realizedRevenue / analytics.totalRevenue) * 100)
            : 0
        }%`
      ],
      [
        'Pendapatan Berjalan (Dalam Proses)',
        String(
          db.fnbOrders.filter((o) => o.status !== 'COMPLETED').length
        ),
        formatRupiah(analytics.pipelineRevenue),
        `${
          analytics.totalRevenue > 0
            ? Math.round((analytics.pipelineRevenue / analytics.totalRevenue) * 100)
            : 0
        }%`
      ]
    ],
    headStyles: {
      fillColor: [30, 41, 59],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8
    },
    bodyStyles: { fontSize: 8, textColor: [15, 23, 42] },
    columnStyles: {
      1: { halign: 'right', cellWidth: 30 },
      2: { halign: 'right', cellWidth: 38, fontStyle: 'bold' },
      3: { halign: 'right', cellWidth: 25 }
    }
  });

  y = doc.lastAutoTable.finalY + 6;

  if (analytics.topItems.length > 0) {
    y = ensureSpace(36, y);
    autoTable(doc, {
      startY: y,
      margin: { left: marginX, right: marginX },
      theme: 'grid',
      head: [['Peringkat', 'Menu / Produk Terlaris', 'Unit Kategori', 'Qty Terjual', 'Total Penjualan']],
      body: analytics.topItems.map((it, idx) => [
        `#${idx + 1}`,
        it.name,
        it.category,
        String(it.qty),
        formatRupiah(it.revenue)
      ]),
      headStyles: {
        fillColor: [217, 119, 6],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 8
      },
      bodyStyles: { fontSize: 8, textColor: [15, 23, 42] },
      columnStyles: {
        0: { halign: 'center', cellWidth: 18 },
        3: { halign: 'right', cellWidth: 22 },
        4: { halign: 'right', cellWidth: 36, fontStyle: 'bold' }
      }
    });
    y = doc.lastAutoTable.finalY + 8;
  }

  // =========================================================================
  // BAB III — LAPORAN PELAYANAN & KECEPATAN MASING-MASING MITRA
  // =========================================================================
  y = drawSectionHeading('BAB III. LAPORAN PELAYANAN & KECEPATAN MASING-MASING MITRA', y);

  autoTable(doc, {
    startY: y,
    margin: { left: marginX, right: marginX },
    theme: 'grid',
    head: [
      [
        'Unit Mitra & PIC',
        'Beban Antrean',
        'Penyelesaian',
        'Kecepatan & Estimasi Waktu',
        'Output / Omzet',
        'Status SLA'
      ]
    ],
    body: analytics.unitSummaryRows.map((u) => [
      `${u.unitName}\n(${u.pic})`,
      u.queueText,
      u.completionText,
      u.speedText,
      u.revenueText,
      u.statusLabel
    ]),
    headStyles: {
      fillColor: [29, 78, 216],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 7.8
    },
    bodyStyles: {
      fontSize: 7.7,
      textColor: [15, 23, 42],
      cellPadding: 2.5
    }
  });

  y = doc.lastAutoTable.finalY + 6;
  y = ensureSpace(32, y);

  // Rincian status order Dapoerku vs Ritel
  autoTable(doc, {
    startY: y,
    margin: { left: marginX, right: marginX },
    theme: 'grid',
    head: [
      [
        'Unit Layanan Order',
        'Masuk',
        'Diproses / Masak',
        'Antar / Muat',
        'Selesai',
        'Rasio Selesai',
        'Ketersediaan Katalog'
      ]
    ],
    body: [
      [
        'Dapoerku & Toko Jus Buah',
        String(analytics.culinaryPerf.received),
        String(analytics.culinaryPerf.processing),
        String(analytics.culinaryPerf.delivering),
        String(analytics.culinaryPerf.completed),
        `${analytics.culinaryPerf.completionRate}%`,
        `${analytics.culinaryPerf.availableCount}/${analytics.culinaryPerf.totalCatalogCount} Menu Tersedia`
      ],
      [
        'Toko Ritel & Bangunan Distrik',
        String(analytics.districtPerf.received),
        String(analytics.districtPerf.processing),
        String(analytics.districtPerf.delivering),
        String(analytics.districtPerf.completed),
        `${analytics.districtPerf.completionRate}%`,
        `${analytics.districtPerf.availableCount}/${analytics.districtPerf.totalCatalogCount} Produk Siap`
      ]
    ],
    headStyles: {
      fillColor: [51, 65, 85],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 7.8
    },
    bodyStyles: { fontSize: 7.8, textColor: [15, 23, 42] },
    columnStyles: {
      1: { halign: 'center' },
      2: { halign: 'center' },
      3: { halign: 'center' },
      4: { halign: 'center' },
      5: { halign: 'right', fontStyle: 'bold' }
    }
  });

  y = doc.lastAutoTable.finalY + 8;

  // =========================================================================
  // BAB IV — LAMPIRAN SNAPSHOT ANTREAN LAYANAN SAAT INI
  // =========================================================================
  y = drawSectionHeading('BAB IV. LAMPIRAN ANTREAN LAYANAN SAAT INI (SNAPSHOT)', y);

  autoTable(doc, {
    startY: y,
    margin: { left: marginX, right: marginX },
    theme: 'grid',
    head: [['Kode Tiket', 'Pelanggan & Nopol', 'Unit Layanan', 'Tahap Saat Ini', 'Sisa Waktu', 'Status']],
    body:
      db.activeTickets.length === 0
        ? [['-', 'Belum ada antrean kendaraan aktif', '-', '-', '-', '-']]
        : db.activeTickets.map((t) => [
            t.ticketId,
            `${t.customerName}\n${t.vehicleNo}`,
            t.serviceUnit,
            `${t.stepIndex + 1}/${t.steps.length}: ${t.steps[t.stepIndex] || '-'}`,
            t.status === 'COMPLETED' ? 'Selesai' : `±${t.estimatedMinutesLeft} mnt`,
            t.needConfirmation ? 'Konfirmasi' : t.status
          ]),
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 7.8
    },
    bodyStyles: { fontSize: 7.6, textColor: [15, 23, 42] }
  });

  y = doc.lastAutoTable.finalY + 6;
  y = ensureSpace(36, y);

  const combinedOrders = [...culinaryOrders, ...districtOrders];
  autoTable(doc, {
    startY: y,
    margin: { left: marginX, right: marginX },
    theme: 'grid',
    head: [['No. Order', 'Unit', 'Pelanggan', 'Rincian Pesanan', 'Pembayaran', 'Total', 'Status']],
    body:
      combinedOrders.length === 0
        ? [['-', '-', '-', 'Belum ada pesanan aktif', '-', '-', '-']]
        : combinedOrders.map((o) => [
            o.orderId,
            o.orderScope === 'DISTRICT' ? 'Ritel' : 'Dapoerku',
            `${o.customerName}\n(#${o.ticketId})`,
            (o.items || []).map((i) => `${i.qty}x ${i.name}`).join(', '),
            String(o.paymentMethod || '').includes('QRIS') ? 'QRIS' : 'Tunai',
            formatRupiah(o.totalPrice),
            getOrderStatusLabel(o)
          ]),
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 7.8
    },
    bodyStyles: { fontSize: 7.5, textColor: [15, 23, 42] },
    columnStyles: {
      5: { halign: 'right', fontStyle: 'bold' }
    }
  });

  y = doc.lastAutoTable.finalY + 12;

  // =========================================================================
  // BAB V — BLOK PENGESAHAN RESMI
  // =========================================================================
  y = ensureSpace(42, y);
  const sigX = pageWidth - marginX - 64;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  doc.text(`Kawasan Ladju, ${formatDateLongID(now)}`, sigX, y);
  doc.text('Mengetahui & Memeriksa,', sigX, y + 5);
  doc.setFont('helvetica', 'bold');
  doc.text('Manajer Eksekutif Kawasan Ladju Hub', sigX, y + 10);

  doc.setDrawColor(148, 163, 184);
  doc.setLineWidth(0.35);
  doc.line(sigX, y + 28, sigX + 60, y + 28);
  doc.setFont('helvetica', 'bold');
  doc.text('Pengelola Kawasan Ladju', sigX, y + 33);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text('Verifikasi Digital Read-Only Audit', sigX, y + 37);

  // =========================================================================
  // RUNNING FOOTER ON EVERY PAGE
  // =========================================================================
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p += 1) {
    doc.setPage(p);
    if (p > 1) {
      doc.setFillColor(15, 23, 42);
      doc.rect(0, 0, pageWidth, 3, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(100, 116, 139);
      doc.text(`LADJU HUB — LAPORAN EKSEKUTIF AUDIT (${docNumber})`, marginX, 10);
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.25);
      doc.line(marginX, 12, pageWidth - marginX, 12);
    }

    const footerY = pageHeight - 10;
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.25);
    doc.line(marginX, footerY - 3.5, pageWidth - marginX, footerY - 3.5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text('Dokumen Resmi Internal Ladju Hub  •  Laporan Keuangan & Kinerja Mitra', marginX, footerY);
    doc.setFont('helvetica', 'bold');
    doc.text(`Halaman ${p} dari ${totalPages}`, pageWidth - marginX, footerY, { align: 'right' });
  }

  doc.save(`Laporan-Eksekutif-LadjuHub-${now.toISOString().slice(0, 10)}.pdf`);
}
