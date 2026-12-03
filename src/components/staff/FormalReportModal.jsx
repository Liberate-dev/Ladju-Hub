import React, { useState, useEffect } from 'react';
import { FilePdf, Printer, X, CheckCircle, Buildings } from '@phosphor-icons/react';
import { exportExecutivePdf } from '../../utils/exportExecutivePdf';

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

export default function FormalReportModal({
  isOpen,
  onClose,
  db,
  analytics,
  culinaryOrders,
  districtOrders,
  formatRupiah
}) {
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  // Lock background page scroll & allow Escape key to close while preview modal is open
  useEffect(() => {
    if (!isOpen) return undefined;

    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const now = new Date();
  const dateStamp = now.toISOString().slice(0, 10).replace(/-/g, '');
  const timeStamp = `${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}`;
  const docNumber = `LJH/EXEC/${dateStamp}-${timeStamp}`;
  const combinedOrders = [...culinaryOrders, ...districtOrders];

  const handleDownloadPdf = async () => {
    setIsGeneratingPdf(true);
    try {
      await exportExecutivePdf({
        db,
        analytics,
        culinaryOrders,
        districtOrders,
        formatRupiah
      });
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleFormalPrint = () => {
    document.body.classList.add('printing-formal-report');
    const cleanup = () => {
      document.body.classList.remove('printing-formal-report');
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);
    window.print();
    setTimeout(cleanup, 1500);
  };

  return (
    <div
      id="formal-report-modal-overlay"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-sm flex items-center justify-center p-2.5 sm:p-5 overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Pratinjau Laporan Eksekutif Resmi A4"
    >
      <div
        id="formal-report-modal-shell"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[860px] h-full max-h-[calc(100dvh-1.25rem)] sm:max-h-[calc(100dvh-2.5rem)] flex flex-col gap-3"
      >
        {/* Pinned Top Toolbar (Always visible, never scrolls out of sight, hidden when printing) */}
        <div className="shrink-0 w-full bg-white border border-slate-200 rounded-2xl px-4 py-3 shadow-lg flex flex-wrap items-center justify-between gap-3 print:hidden">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-blue-700 block">
              Pratinjau Format Dokumen Resmi (A4)
            </span>
            <h3 className="text-sm font-extrabold text-slate-900">
              Laporan Eksekutif Keuangan &amp; Kinerja Mitra — {docNumber}
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isGeneratingPdf}
              onClick={handleDownloadPdf}
              className="min-h-[38px] px-3.5 py-2 rounded-xl bg-[#dc2626] hover:bg-[#b91c1c] disabled:opacity-60 text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
            >
              <FilePdf size={16} weight="bold" />
              <span>{isGeneratingPdf ? 'Menyusun PDF...' : 'Unduh PDF Resmi'}</span>
            </button>

            <button
              type="button"
              onClick={handleFormalPrint}
              className="min-h-[38px] px-3.5 py-2 rounded-xl bg-[#0f172a] hover:bg-[#1e293b] text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
            >
              <Printer size={16} weight="bold" />
              <span>Cetak Dokumen A4</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700 flex items-center justify-center cursor-pointer"
              title="Tutup Pratinjau"
            >
              <X size={18} weight="bold" />
            </button>
          </div>
        </div>

        {/* Independently Scrollable Foreground Document Area */}
        <div
          id="formal-report-scroll-container"
          className="flex-1 min-h-0 w-full overflow-y-auto overscroll-contain stage-scroll rounded-xl pr-0.5 pb-2"
        >
          {/* Formal A4 Paper Sheet */}
          <div
            id="formal-report-print-root"
            className="w-full bg-white text-[#0f172a] border border-slate-300 shadow-2xl rounded-sm"
          >
            {/* Top Accent Strip */}
            <div className="h-2 bg-[#0f172a]" />
            <div className="h-1 bg-[#1d4ed8]" />

            <div className="p-6 sm:p-10 space-y-6 text-[12px] leading-relaxed">
              {/* KOP SURAT RESMI */}
              <header className="border-b-[3px] border-double border-[#0f172a] pb-4 text-center space-y-1">
                <div className="inline-flex items-center gap-2 text-xs font-extrabold tracking-widest uppercase text-[#1d4ed8]">
                  <Buildings size={15} weight="bold" />
                  <span>Sistem Manajemen Terpadu Kawasan</span>
                </div>
                <h1 className="text-xl sm:text-2xl font-black tracking-tight text-[#0f172a]">
                  LADJU HUB — KAWASAN BISNIS KELUARGA TERPADU
                </h1>
                <p className="text-[11px] font-semibold text-[#475569]">
                  Bengkel Motor &bull; Toko Bahan Bangunan &amp; Dermaga Logistik &bull; Depot Dapoerku &amp; Jus Buah &bull; Toko Ritel Distrik
                </p>
              </header>

              {/* JUDUL LAPORAN & METADATA */}
              <section className="space-y-3">
                <div className="text-center">
                  <h2 className="text-base font-black uppercase tracking-wide text-[#0f172a] underline underline-offset-4">
                    LAPORAN EKSEKUTIF KEUANGAN &amp; KINERJA PELAYANAN MITRA
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 bg-[#f8fafc] border border-[#cbd5e1] rounded-lg px-4 py-3 text-[11px]">
                  <div className="flex justify-between sm:justify-start gap-2">
                    <span className="font-bold text-[#475569] w-32 shrink-0">Nomor Dokumen</span>
                    <span className="font-mono-tabular font-extrabold text-[#0f172a]">: {docNumber}</span>
                  </div>
                  <div className="flex justify-between sm:justify-start gap-2">
                    <span className="font-bold text-[#475569] w-32 shrink-0">Unit Penyusun</span>
                    <span className="font-bold text-[#0f172a]">: Manajer Kawasan (Audit)</span>
                  </div>
                  <div className="flex justify-between sm:justify-start gap-2">
                    <span className="font-bold text-[#475569] w-32 shrink-0">Tanggal Cetak</span>
                    <span className="font-bold text-[#0f172a]">
                      : {formatDateLongID(now)}, {formatTimeWIB(now)}
                    </span>
                  </div>
                  <div className="flex justify-between sm:justify-start gap-2">
                    <span className="font-bold text-[#475569] w-32 shrink-0">Cakupan Data</span>
                    <span className="font-bold text-[#0f172a]">: Live Snapshot Lintas Unit</span>
                  </div>
                </div>
              </section>

              {/* BAB I: RINGKASAN EKSEKUTIF */}
              <section className="space-y-2 report-section-avoid-break">
                <h3 className="text-xs font-black uppercase tracking-wider bg-[#f1f5f9] border-l-4 border-[#1d4ed8] px-3 py-1.5 text-[#0f172a]">
                  Bab I. Ringkasan Eksekutif Kawasan
                </h3>
                <table className="w-full border-collapse border border-[#cbd5e1] text-[11px]">
                  <thead>
                    <tr className="bg-[#0f172a] text-white text-left">
                      <th className="border border-[#334155] px-3 py-2">Total Perputaran Ekonomi</th>
                      <th className="border border-[#334155] px-3 py-2">Realisasi vs Pipeline</th>
                      <th className="border border-[#334155] px-3 py-2">Konversi Cross-Selling</th>
                      <th className="border border-[#334155] px-3 py-2">Antrean &amp; Progres SLA</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border border-[#cbd5e1] px-3 py-2.5 align-top">
                        <div className="font-mono-tabular text-sm font-black text-[#059669]">
                          {formatRupiah(analytics.totalRevenue)}
                        </div>
                        <div className="text-[10px] text-[#475569] mt-0.5">
                          {db.fnbOrders.length} transaksi &bull; AOV {formatRupiah(analytics.avgOrderValue)}
                        </div>
                      </td>
                      <td className="border border-[#cbd5e1] px-3 py-2.5 align-top">
                        <div className="font-mono-tabular font-bold text-[#0f172a]">
                          Selesai: {formatRupiah(analytics.realizedRevenue)}
                        </div>
                        <div className="font-mono-tabular text-[10px] text-[#b45309] mt-0.5">
                          Proses: {formatRupiah(analytics.pipelineRevenue)}
                        </div>
                      </td>
                      <td className="border border-[#cbd5e1] px-3 py-2.5 align-top">
                        <div className="font-mono-tabular text-sm font-black text-[#d97706]">
                          {analytics.conversionRate}%
                        </div>
                        <div className="text-[10px] text-[#475569] mt-0.5">
                          {analytics.ticketsWithOrders} dari {analytics.totalVisitors} pengunjung
                        </div>
                      </td>
                      <td className="border border-[#cbd5e1] px-3 py-2.5 align-top">
                        <div className="font-mono-tabular font-bold text-[#0f172a]">
                          {analytics.totalVisitors} Kendaraan &bull; {analytics.activeOrdersCount} Order
                        </div>
                        <div className="text-[10px] text-[#1d4ed8] font-semibold mt-0.5">
                          Progres {analytics.allTicketsPerf.avgProgressPct}% (&plusmn;{analytics.allTicketsPerf.avgEtaMinutes} mnt)
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </section>

              {/* BAB II: LAPORAN KEUANGAN TERPADU */}
              <section className="space-y-3 report-section-avoid-break">
                <h3 className="text-xs font-black uppercase tracking-wider bg-[#f1f5f9] border-l-4 border-[#059669] px-3 py-1.5 text-[#0f172a]">
                  Bab II. Laporan Keuangan Terpadu per Unit Bisnis
                </h3>

                <table className="w-full border-collapse border border-[#cbd5e1] text-[11px]">
                  <thead>
                    <tr className="bg-[#059669] text-white">
                      <th className="border border-[#047857] px-2.5 py-2 text-center w-8">No</th>
                      <th className="border border-[#047857] px-3 py-2 text-left">Unit Bisnis</th>
                      <th className="border border-[#047857] px-3 py-2 text-left">Kelompok</th>
                      <th className="border border-[#047857] px-2.5 py-2 text-right">Qty</th>
                      <th className="border border-[#047857] px-2.5 py-2 text-right">Order</th>
                      <th className="border border-[#047857] px-3 py-2 text-right">Total Omzet (IDR)</th>
                      <th className="border border-[#047857] px-2.5 py-2 text-right">Porsi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analytics.categoryRows.map((row, idx) => (
                      <tr key={row.category} className={idx % 2 === 1 ? 'bg-[#f8fafc]' : 'bg-white'}>
                        <td className="border border-[#cbd5e1] px-2.5 py-1.5 text-center font-mono-tabular">
                          {idx + 1}
                        </td>
                        <td className="border border-[#cbd5e1] px-3 py-1.5 font-bold text-[#0f172a]">
                          {row.label}
                        </td>
                        <td className="border border-[#cbd5e1] px-3 py-1.5 text-[#475569]">
                          {row.group}
                        </td>
                        <td className="border border-[#cbd5e1] px-2.5 py-1.5 text-right font-mono-tabular">
                          {row.qtySold}
                        </td>
                        <td className="border border-[#cbd5e1] px-2.5 py-1.5 text-right font-mono-tabular">
                          {row.txCount}
                        </td>
                        <td className="border border-[#cbd5e1] px-3 py-1.5 text-right font-mono-tabular font-bold">
                          {formatRupiah(row.revenue)}
                        </td>
                        <td className="border border-[#cbd5e1] px-2.5 py-1.5 text-right font-mono-tabular">
                          {row.sharePct}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-[#0f172a] text-white font-extrabold">
                      <td colSpan={3} className="border border-[#0f172a] px-3 py-2">
                        TOTAL PENDAPATAN KAWASAN
                      </td>
                      <td className="border border-[#0f172a] px-2.5 py-2 text-right font-mono-tabular">
                        {analytics.categoryRows.reduce((s, r) => s + r.qtySold, 0)}
                      </td>
                      <td className="border border-[#0f172a] px-2.5 py-2 text-right font-mono-tabular">
                        {db.fnbOrders.length}
                      </td>
                      <td className="border border-[#0f172a] px-3 py-2 text-right font-mono-tabular text-[#34d399]">
                        {formatRupiah(analytics.totalRevenue)}
                      </td>
                      <td className="border border-[#0f172a] px-2.5 py-2 text-right font-mono-tabular">
                        100%
                      </td>
                    </tr>
                  </tfoot>
                </table>

                {/* Payment & Top Items */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <table className="w-full border-collapse border border-[#cbd5e1] text-[11px]">
                    <thead>
                      <tr className="bg-[#1e293b] text-white text-left">
                        <th className="border border-[#334155] px-2.5 py-1.5">Metode Bayar</th>
                        <th className="border border-[#334155] px-2 py-1.5 text-right">Tx</th>
                        <th className="border border-[#334155] px-2.5 py-1.5 text-right">Nominal</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="border border-[#cbd5e1] px-2.5 py-1.5 font-semibold">
                          Tunai (Bayar di Kursi)
                        </td>
                        <td className="border border-[#cbd5e1] px-2 py-1.5 text-right font-mono-tabular">
                          {analytics.cashOrdersCount}
                        </td>
                        <td className="border border-[#cbd5e1] px-2.5 py-1.5 text-right font-mono-tabular font-bold">
                          {formatRupiah(analytics.cashRevenue)}
                        </td>
                      </tr>
                      <tr className="bg-[#f8fafc]">
                        <td className="border border-[#cbd5e1] px-2.5 py-1.5 font-semibold">
                          QRIS / E-Wallet Instan
                        </td>
                        <td className="border border-[#cbd5e1] px-2 py-1.5 text-right font-mono-tabular">
                          {analytics.qrisOrdersCount}
                        </td>
                        <td className="border border-[#cbd5e1] px-2.5 py-1.5 text-right font-mono-tabular font-bold">
                          {formatRupiah(analytics.qrisRevenue)}
                        </td>
                      </tr>
                    </tbody>
                  </table>

                  <table className="w-full border-collapse border border-[#cbd5e1] text-[11px]">
                    <thead>
                      <tr className="bg-[#d97706] text-white text-left">
                        <th className="border border-[#b45309] px-2.5 py-1.5">Produk / Menu Terlaris</th>
                        <th className="border border-[#b45309] px-2 py-1.5 text-right">Qty</th>
                        <th className="border border-[#b45309] px-2.5 py-1.5 text-right">Omzet</th>
                      </tr>
                    </thead>
                    <tbody>
                      {analytics.topItems.slice(0, 4).map((it, idx) => (
                        <tr key={`${it.name}-${idx}`} className={idx % 2 === 1 ? 'bg-[#f8fafc]' : 'bg-white'}>
                          <td className="border border-[#cbd5e1] px-2.5 py-1.5 font-semibold truncate max-w-[170px]">
                            {idx + 1}. {it.name}
                          </td>
                          <td className="border border-[#cbd5e1] px-2 py-1.5 text-right font-mono-tabular">
                            {it.qty}
                          </td>
                          <td className="border border-[#cbd5e1] px-2.5 py-1.5 text-right font-mono-tabular font-bold">
                            {formatRupiah(it.revenue)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* BAB III: LAPORAN PELAYANAN & KECEPATAN MITRA */}
              <section className="space-y-2.5 report-section-avoid-break">
                <h3 className="text-xs font-black uppercase tracking-wider bg-[#f1f5f9] border-l-4 border-[#1d4ed8] px-3 py-1.5 text-[#0f172a]">
                  Bab III. Laporan Pelayanan &amp; Kecepatan Masing-Masing Mitra
                </h3>

                <table className="w-full border-collapse border border-[#cbd5e1] text-[11px]">
                  <thead>
                    <tr className="bg-[#1d4ed8] text-white text-left">
                      <th className="border border-[#1e40af] px-2.5 py-2">Unit Mitra &amp; PIC</th>
                      <th className="border border-[#1e40af] px-2.5 py-2">Beban Antrean</th>
                      <th className="border border-[#1e40af] px-2.5 py-2">Penyelesaian</th>
                      <th className="border border-[#1e40af] px-2.5 py-2">Kecepatan &amp; Estimasi</th>
                      <th className="border border-[#1e40af] px-2.5 py-2">Output / Omzet</th>
                      <th className="border border-[#1e40af] px-2.5 py-2">Status SLA</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analytics.unitSummaryRows.map((u, idx) => (
                      <tr key={u.key} className={idx % 2 === 1 ? 'bg-[#f8fafc]' : 'bg-white'}>
                        <td className="border border-[#cbd5e1] px-2.5 py-2">
                          <div className="font-bold text-[#0f172a]">{u.unitName}</div>
                          <div className="text-[10px] text-[#64748b]">{u.pic}</div>
                        </td>
                        <td className="border border-[#cbd5e1] px-2.5 py-2 font-mono-tabular font-semibold">
                          {u.queueText}
                        </td>
                        <td className="border border-[#cbd5e1] px-2.5 py-2 font-mono-tabular">
                          {u.completionText}
                        </td>
                        <td className="border border-[#cbd5e1] px-2.5 py-2 font-semibold text-[#1e40af]">
                          {u.speedText}
                        </td>
                        <td className="border border-[#cbd5e1] px-2.5 py-2 font-mono-tabular font-bold">
                          {u.revenueText}
                        </td>
                        <td className="border border-[#cbd5e1] px-2.5 py-2 font-bold">
                          <span className="inline-flex items-center gap-1 text-[#047857]">
                            <CheckCircle size={12} weight="bold" />
                            {u.statusLabel}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>

              {/* BAB IV: LAMPIRAN ANTREAN SAAT INI */}
              <section className="space-y-2.5 report-section-avoid-break">
                <h3 className="text-xs font-black uppercase tracking-wider bg-[#f1f5f9] border-l-4 border-[#0f172a] px-3 py-1.5 text-[#0f172a]">
                  Bab IV. Lampiran Snapshot Antrean Layanan Saat Ini
                </h3>

                <table className="w-full border-collapse border border-[#cbd5e1] text-[11px]">
                  <thead>
                    <tr className="bg-[#0f172a] text-white text-left">
                      <th className="border border-[#334155] px-2.5 py-1.5">ID Tiket</th>
                      <th className="border border-[#334155] px-2.5 py-1.5">Pelanggan &amp; Nopol</th>
                      <th className="border border-[#334155] px-2.5 py-1.5">Unit Layanan</th>
                      <th className="border border-[#334155] px-2.5 py-1.5">Tahap Pengerjaan</th>
                      <th className="border border-[#334155] px-2.5 py-1.5 text-right">Sisa Waktu</th>
                    </tr>
                  </thead>
                  <tbody>
                    {db.activeTickets.map((t, idx) => (
                      <tr key={t.ticketId} className={idx % 2 === 1 ? 'bg-[#f8fafc]' : 'bg-white'}>
                        <td className="border border-[#cbd5e1] px-2.5 py-1.5 font-mono-tabular font-bold">
                          {t.ticketId}
                        </td>
                        <td className="border border-[#cbd5e1] px-2.5 py-1.5">
                          <span className="font-bold">{t.customerName}</span> ({t.vehicleNo})
                        </td>
                        <td className="border border-[#cbd5e1] px-2.5 py-1.5">{t.serviceUnit}</td>
                        <td className="border border-[#cbd5e1] px-2.5 py-1.5">
                          Tahap {t.stepIndex + 1}/{t.steps.length}: {t.steps[t.stepIndex]}
                        </td>
                        <td className="border border-[#cbd5e1] px-2.5 py-1.5 text-right font-mono-tabular font-bold">
                          {t.status === 'COMPLETED' ? 'SELESAI' : `±${t.estimatedMinutesLeft} mnt`}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <table className="w-full border-collapse border border-[#cbd5e1] text-[11px]">
                  <thead>
                    <tr className="bg-[#334155] text-white text-left">
                      <th className="border border-[#475569] px-2.5 py-1.5">No. Order</th>
                      <th className="border border-[#475569] px-2.5 py-1.5">Unit</th>
                      <th className="border border-[#475569] px-2.5 py-1.5">Pelanggan</th>
                      <th className="border border-[#475569] px-2.5 py-1.5">Rincian Item</th>
                      <th className="border border-[#475569] px-2.5 py-1.5 text-right">Total</th>
                      <th className="border border-[#475569] px-2.5 py-1.5">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {combinedOrders.map((o, idx) => (
                      <tr key={o.orderId} className={idx % 2 === 1 ? 'bg-[#f8fafc]' : 'bg-white'}>
                        <td className="border border-[#cbd5e1] px-2.5 py-1.5 font-mono-tabular font-bold">
                          {o.orderId}
                        </td>
                        <td className="border border-[#cbd5e1] px-2.5 py-1.5">
                          {o.orderScope === 'DISTRICT' ? 'Ritel' : 'Dapoerku'}
                        </td>
                        <td className="border border-[#cbd5e1] px-2.5 py-1.5 font-semibold">
                          {o.customerName} (#{o.ticketId})
                        </td>
                        <td className="border border-[#cbd5e1] px-2.5 py-1.5">
                          {(o.items || []).map((i) => `${i.qty}x ${i.name}`).join(', ')}
                        </td>
                        <td className="border border-[#cbd5e1] px-2.5 py-1.5 text-right font-mono-tabular font-bold">
                          {formatRupiah(o.totalPrice)}
                        </td>
                        <td className="border border-[#cbd5e1] px-2.5 py-1.5 font-semibold">
                          {getOrderStatusLabel(o)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>

              {/* BAB V: BLOK PENGESAHAN RESMI */}
              <footer className="pt-4 border-t border-[#cbd5e1] flex flex-col sm:flex-row sm:items-end justify-between gap-6 report-section-avoid-break">
                <div className="text-[10px] text-[#64748b] space-y-0.5">
                  <div className="font-bold text-[#334155]">Catatan Audit Sistem:</div>
                  <div>Laporan ini dihasilkan otomatis oleh Ladju Hub Command Center (Mode Read-Only Audit).</div>
                  <div>Seluruh angka mencerminkan data operasional real-time kawasan pada waktu cetak.</div>
                </div>

                <div className="text-left sm:text-center min-w-[230px] text-[11px]">
                  <div>Kawasan Ladju, {formatDateLongID(now)}</div>
                  <div className="font-bold mt-0.5">Mengetahui &amp; Memeriksa,</div>
                  <div className="font-extrabold text-[#0f172a]">Manajer Eksekutif Kawasan Ladju Hub</div>
                  <div className="h-14" />
                  <div className="border-t border-[#64748b] pt-1 font-extrabold text-[#0f172a]">
                    Pengelola Kawasan Ladju
                  </div>
                  <div className="text-[10px] text-[#64748b]">Verifikasi Digital Resmi</div>
                </div>
              </footer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
