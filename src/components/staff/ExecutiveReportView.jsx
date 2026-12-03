import React, { useMemo, useState } from 'react';
import {
  Users,
  TrendUp,
  CurrencyCircleDollar,
  ForkKnife,
  Wrench,
  Truck,
  Storefront,
  Gauge,
  Clock,
  CheckCircle,
  WarningCircle,
  Wallet,
  QrCode,
  ChartBar,
  FileCsv,
  FilePdf,
  Printer,
  ListChecks,
  Eye
} from '@phosphor-icons/react';
import FormalReportModal from './FormalReportModal';
import { exportExecutivePdf } from '../../utils/exportExecutivePdf';

const UNIT_CATEGORY_META = {
  Dapoerku: { label: 'Depot Dapoerku', group: 'Kuliner', color: 'bg-[#d97706]' },
  'Jus Buah': { label: 'Toko Jus Buah', group: 'Kuliner', color: 'bg-[#f59e0b]' },
  'Toko Bahan Bangunan': { label: 'Toko Bahan Bangunan', group: 'Logistik & Ritel', color: 'bg-[#1d4ed8]' },
  'Toko Perkakas': { label: 'Toko Perkakas', group: 'Ritel Distrik', color: 'bg-[#0f172a]' },
  'Ayam & Telur': { label: 'Ayam Potong & Telur', group: 'Ritel Distrik', color: 'bg-[#059669]' },
  'Air Isi Ulang': { label: 'Depot Air Isi Ulang', group: 'Ritel Distrik', color: 'bg-[#0284c7]' }
};

function computeElapsedMinutes(ts) {
  if (!ts) return null;
  const ms = Date.now() - new Date(ts).getTime();
  if (Number.isNaN(ms) || ms < 0) return null;
  return Math.max(1, Math.round(ms / 60000));
}

function parsePrepTimeAvg(prepTimeStr) {
  if (!prepTimeStr) return null;
  const nums = String(prepTimeStr).match(/\d+/g);
  if (!nums || nums.length === 0) return null;
  const parsed = nums.map(Number).filter((n) => !Number.isNaN(n));
  if (parsed.length === 0) return null;
  return parsed.reduce((a, b) => a + b, 0) / parsed.length;
}

export default function ExecutiveReportView({
  db,
  logisticsTickets,
  workshopTickets,
  culinaryOrders,
  districtOrders,
  renderTicketCard,
  renderOrderCard,
  formatRupiah
}) {
  const [reportTab, setReportTab] = useState('OVERVIEW'); // 'OVERVIEW' | 'FINANCE' | 'PERFORMANCE' | 'QUEUES'
  const [showFormalModal, setShowFormalModal] = useState(false);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);

  const analytics = useMemo(() => {
    const allTickets = db.activeTickets || [];
    const allOrders = db.fnbOrders || [];
    const allCatalog = db.catalogItems || [];

    // 1. Cross-selling & Queue Totals
    const totalVisitors = allTickets.length;
    const ticketsWithOrders = new Set(allOrders.map((o) => o.ticketId)).size;
    const conversionRate =
      totalVisitors > 0 ? Math.round((ticketsWithOrders / totalVisitors) * 100) : 0;

    // 2. Financial Breakdown
    const totalRevenue = allOrders.reduce((s, o) => s + (Number(o.totalPrice) || 0), 0);
    const realizedRevenue = allOrders
      .filter((o) => o.status === 'COMPLETED')
      .reduce((s, o) => s + (Number(o.totalPrice) || 0), 0);
    const pipelineRevenue = totalRevenue - realizedRevenue;
    const avgOrderValue = allOrders.length > 0 ? Math.round(totalRevenue / allOrders.length) : 0;

    const culinaryRevenue = culinaryOrders.reduce((s, o) => s + (Number(o.totalPrice) || 0), 0);
    const districtRevenue = districtOrders.reduce((s, o) => s + (Number(o.totalPrice) || 0), 0);

    // Payment Method Split
    const qrisOrders = allOrders.filter((o) =>
      String(o.paymentMethod || '').toUpperCase().includes('QRIS')
    );
    const cashOrders = allOrders.filter(
      (o) => !String(o.paymentMethod || '').toUpperCase().includes('QRIS')
    );
    const qrisRevenue = qrisOrders.reduce((s, o) => s + (Number(o.totalPrice) || 0), 0);
    const cashRevenue = cashOrders.reduce((s, o) => s + (Number(o.totalPrice) || 0), 0);

    // Category Revenue Table
    const categoryMap = new Map();
    Object.keys(UNIT_CATEGORY_META).forEach((cat) => {
      categoryMap.set(cat, {
        category: cat,
        label: UNIT_CATEGORY_META[cat].label,
        group: UNIT_CATEGORY_META[cat].group,
        color: UNIT_CATEGORY_META[cat].color,
        qtySold: 0,
        orderIds: new Set(),
        revenue: 0
      });
    });

    // Top Selling Items
    const itemMap = new Map();

    allOrders.forEach((order) => {
      (order.items || []).forEach((item) => {
        const cat = item.category || (item.group === 'district' ? 'Toko Perkakas' : 'Dapoerku');
        if (!categoryMap.has(cat)) {
          categoryMap.set(cat, {
            category: cat,
            label: cat,
            group: item.group === 'district' ? 'Ritel Distrik' : 'Kuliner',
            color: 'bg-[#475569]',
            qtySold: 0,
            orderIds: new Set(),
            revenue: 0
          });
        }
        const entry = categoryMap.get(cat);
        const lineRevenue = (Number(item.price) || 0) * (Number(item.qty) || 1);
        entry.qtySold += Number(item.qty) || 1;
        entry.revenue += lineRevenue;
        entry.orderIds.add(order.orderId);

        const itemKey = `${item.name}__${cat}`;
        const prevItem = itemMap.get(itemKey) || {
          name: item.name,
          category: cat,
          qty: 0,
          revenue: 0
        };
        prevItem.qty += Number(item.qty) || 1;
        prevItem.revenue += lineRevenue;
        itemMap.set(itemKey, prevItem);
      });
    });

    const categoryRows = Array.from(categoryMap.values())
      .map((row) => ({
        ...row,
        txCount: row.orderIds.size,
        sharePct: totalRevenue > 0 ? Math.round((row.revenue / totalRevenue) * 100) : 0
      }))
      .sort((a, b) => b.revenue - a.revenue);

    const topItems = Array.from(itemMap.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 6);

    // 3. Per-Unit Service Performance & Speed Metrics
    const summarizeTickets = (tickets) => {
      const total = tickets.length;
      const completed = tickets.filter(
        (t) => t.status === 'COMPLETED' || t.stepIndex >= (t.steps?.length || 5) - 1
      ).length;
      const active = total - completed;
      const avgStep =
        total > 0
          ? tickets.reduce((s, t) => s + (Number(t.stepIndex || 0) + 1), 0) / total
          : 0;
      const avgProgressPct =
        total > 0
          ? Math.round(
              tickets.reduce((s, t) => {
                const len = Math.max(1, (t.steps || []).length - 1);
                return s + Math.min(100, Math.round((Number(t.stepIndex || 0) / len) * 100));
              }, 0) / total
            )
          : 0;
      const avgEtaMinutes =
        total > 0
          ? Math.round(
              tickets.reduce((s, t) => s + (Number(t.estimatedMinutesLeft) || 0), 0) / total
            )
          : 0;
      const elapsedList = tickets
        .map((t) => computeElapsedMinutes(t.createdAtTs))
        .filter((v) => v !== null);
      const avgElapsedMinutes =
        elapsedList.length > 0
          ? Math.round(elapsedList.reduce((a, b) => a + b, 0) / elapsedList.length)
          : null;
      const confirmCalls = tickets.filter((t) => t.needConfirmation).length;
      const assistCalls = tickets.filter((t) => t.needAssistance).length;

      return {
        total,
        active,
        completed,
        avgStep: Number(avgStep.toFixed(1)),
        avgProgressPct,
        avgEtaMinutes,
        avgElapsedMinutes,
        confirmCalls,
        assistCalls
      };
    };

    const summarizeOrders = (orders, catalogList) => {
      const total = orders.length;
      const received = orders.filter((o) => o.status === 'RECEIVED').length;
      const processing = orders.filter((o) => o.status === 'COOKING').length;
      const delivering = orders.filter((o) => o.status === 'DELIVERING').length;
      const completed = orders.filter((o) => o.status === 'COMPLETED').length;
      const active = total - completed;
      const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
      const revenue = orders.reduce((s, o) => s + (Number(o.totalPrice) || 0), 0);

      const prepAvgs = catalogList
        .map((c) => parsePrepTimeAvg(c.prepTime))
        .filter((v) => v !== null);
      const avgTargetPrepMin =
        prepAvgs.length > 0
          ? Math.round(prepAvgs.reduce((a, b) => a + b, 0) / prepAvgs.length)
          : null;

      const elapsedList = orders
        .map((o) => computeElapsedMinutes(o.createdAtTs))
        .filter((v) => v !== null);
      const avgElapsedMinutes =
        elapsedList.length > 0
          ? Math.round(elapsedList.reduce((a, b) => a + b, 0) / elapsedList.length)
          : null;

      const availableCount = catalogList.filter((i) => i.available !== false).length;

      return {
        total,
        received,
        processing,
        delivering,
        completed,
        active,
        completionRate,
        revenue,
        avgTargetPrepMin,
        avgElapsedMinutes,
        availableCount,
        totalCatalogCount: catalogList.length
      };
    };

    const workshopPerf = summarizeTickets(workshopTickets);
    const logisticsPerf = summarizeTickets(logisticsTickets);

    const buildingCatalog = allCatalog.filter(
      (i) => i.category === 'Toko Bahan Bangunan' || i.category === 'Toko Perkakas'
    );
    const culinaryCatalog = allCatalog.filter((i) => i.group === 'culinary');
    const districtCatalog = allCatalog.filter((i) => i.group === 'district');

    const culinaryPerf = summarizeOrders(culinaryOrders, culinaryCatalog);
    const districtPerf = summarizeOrders(districtOrders, districtCatalog);

    const activeOrdersCount = culinaryPerf.active + districtPerf.active;

    // Overall speed indicator across active tickets
    const allTicketsPerf = summarizeTickets(allTickets);

    const unitSummaryRows = [
      {
        key: 'WORKSHOP',
        unitName: 'Bengkel Motor Ladju',
        pic: 'Mas Budi (Mekanik)',
        queueText: `${workshopPerf.active} Aktif / ${workshopPerf.total} Total`,
        completionText: `${workshopPerf.completed}/${workshopPerf.total} Selesai (${workshopPerf.avgProgressPct}% progres)`,
        speedText: workshopPerf.avgElapsedMinutes
          ? `${workshopPerf.avgElapsedMinutes} mnt berjalan • sisa ±${workshopPerf.avgEtaMinutes} mnt`
          : `Estimasi sisa ±${workshopPerf.avgEtaMinutes} mnt (Tahap ${workshopPerf.avgStep}/5)`,
        revenueText: 'Jasa Servis Pit (Work Order)',
        statusLabel:
          workshopPerf.confirmCalls + workshopPerf.assistCalls > 0
            ? `${workshopPerf.confirmCalls + workshopPerf.assistCalls} Panggilan Aktif`
            : 'Lancar Sesuai SLA',
        statusTone:
          workshopPerf.confirmCalls + workshopPerf.assistCalls > 0 ? 'amber' : 'emerald'
      },
      {
        key: 'LOGISTICS',
        unitName: 'Toko Bangunan & Dermaga Logistik',
        pic: 'Pak Yanto (Gudang & DO)',
        queueText: `${logisticsPerf.active} Truk Aktif / ${logisticsPerf.total} Total`,
        completionText: `${logisticsPerf.completed}/${logisticsPerf.total} Selesai (${logisticsPerf.avgProgressPct}% progres)`,
        speedText: logisticsPerf.avgElapsedMinutes
          ? `${logisticsPerf.avgElapsedMinutes} mnt di dermaga • sisa ±${logisticsPerf.avgEtaMinutes} mnt`
          : `Estimasi sisa ±${logisticsPerf.avgEtaMinutes} mnt (Tahap ${logisticsPerf.avgStep}/5)`,
        revenueText: `${buildingCatalog.filter((i) => i.available !== false).length}/${buildingCatalog.length} Material Siap`,
        statusLabel:
          logisticsPerf.confirmCalls + logisticsPerf.assistCalls > 0
            ? `${logisticsPerf.confirmCalls + logisticsPerf.assistCalls} Butuh Cek DO/Kursi`
            : 'Dermaga Terkendali',
        statusTone:
          logisticsPerf.confirmCalls + logisticsPerf.assistCalls > 0 ? 'amber' : 'emerald'
      },
      {
        key: 'DAPOERKU',
        unitName: 'Dapoerku & Toko Jus Buah',
        pic: 'Bu Siti (Kasir & Dapur)',
        queueText: `${culinaryPerf.active} Antrean / ${culinaryPerf.total} Pesanan`,
        completionText: `${culinaryPerf.completed}/${culinaryPerf.total} Selesai (${culinaryPerf.completionRate}%)`,
        speedText: culinaryPerf.avgElapsedMinutes
          ? `Rerata antre ${culinaryPerf.avgElapsedMinutes} mnt (Target ~${culinaryPerf.avgTargetPrepMin || 5} mnt)`
          : `Target racik ~${culinaryPerf.avgTargetPrepMin || 5} mnt/menu`,
        revenueText: formatRupiah(culinaryPerf.revenue),
        statusLabel:
          culinaryPerf.received > 2
            ? 'Antrean Dapur Padat'
            : culinaryPerf.active > 0
            ? 'Aktif Memasak / Antar'
            : 'Semua Tersaji',
        statusTone: culinaryPerf.received > 2 ? 'amber' : 'emerald'
      },
      {
        key: 'DISTRICT',
        unitName: 'Toko Ritel & Bangunan Distrik',
        pic: 'Mas Dimas (Kasir Ritel)',
        queueText: `${districtPerf.active} Antrean / ${districtPerf.total} Pesanan`,
        completionText: `${districtPerf.completed}/${districtPerf.total} Selesai (${districtPerf.completionRate}%)`,
        speedText: districtPerf.avgElapsedMinutes
          ? `Rerata kemas ${districtPerf.avgElapsedMinutes} mnt (Target Siap Muat)`
          : 'Target < 5 mnt muat ke bagasi',
        revenueText: formatRupiah(districtPerf.revenue),
        statusLabel:
          districtPerf.received > 2
            ? 'Antrean Kemas Padat'
            : districtPerf.active > 0
            ? 'Proses Kemas / Muat'
            : 'Semua Termuat',
        statusTone: districtPerf.received > 2 ? 'amber' : 'emerald'
      }
    ];

    return {
      totalVisitors,
      ticketsWithOrders,
      conversionRate,
      totalRevenue,
      realizedRevenue,
      pipelineRevenue,
      avgOrderValue,
      culinaryRevenue,
      districtRevenue,
      qrisOrdersCount: qrisOrders.length,
      cashOrdersCount: cashOrders.length,
      qrisRevenue,
      cashRevenue,
      categoryRows,
      topItems,
      workshopPerf,
      logisticsPerf,
      culinaryPerf,
      districtPerf,
      buildingCatalog,
      activeOrdersCount,
      allTicketsPerf,
      unitSummaryRows
    };
  }, [db, logisticsTickets, workshopTickets, culinaryOrders, districtOrders, formatRupiah]);

  const handleExportCsv = () => {
    const lines = [
      ['LAPORAN EKSEKUTIF KAWASAN LADJU HUB', new Date().toLocaleString('id-ID')],
      [],
      ['RINGKASAN KEUANGAN PER UNIT BISNIS'],
      ['Unit Bisnis', 'Kategori', 'Qty Terjual', 'Jumlah Transaksi', 'Omzet (IDR)', 'Kontribusi (%)'],
      ...analytics.categoryRows.map((r) => [
        `"${r.label}"`,
        `"${r.group}"`,
        r.qtySold,
        r.txCount,
        r.revenue,
        `${r.sharePct}%`
      ]),
      ['TOTAL OMZET', '', '', db.fnbOrders.length, analytics.totalRevenue, '100%'],
      [],
      ['RINGKASAN KINERJA & KECEPATAN MITRA'],
      ['Unit Mitra', 'Penanggung Jawab', 'Beban Antrean', 'Tingkat Selesai', 'Metrik Kecepatan', 'Status'],
      ...analytics.unitSummaryRows.map((u) => [
        `"${u.unitName}"`,
        `"${u.pic}"`,
        `"${u.queueText}"`,
        `"${u.completionText}"`,
        `"${u.speedText}"`,
        `"${u.statusLabel}"`
      ])
    ];

    const csvContent = '\uFEFF' + lines.map((row) => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `laporan-eksekutif-ladjuhub-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Executive Control & Report Section Bar */}
      <div className="bg-white border border-[#cbd5e1] rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { key: 'OVERVIEW', label: 'Ringkasan Lengkap', icon: ChartBar },
            { key: 'FINANCE', label: 'Laporan Keuangan', icon: CurrencyCircleDollar },
            { key: 'PERFORMANCE', label: 'Kinerja & Kecepatan Mitra', icon: Gauge },
            { key: 'QUEUES', label: 'Antrean Aktif Semua Layanan', icon: ListChecks }
          ].map((tab) => {
            const Icon = tab.icon;
            const active = reportTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setReportTab(tab.key)}
                className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 border transition-all cursor-pointer ${
                  active
                    ? 'bg-[#0f172a] text-white border-[#0f172a]'
                    : 'bg-[#f8fafc] text-[#334155] border-[#cbd5e1] hover:bg-[#f1f5f9]'
                }`}
              >
                <Icon size={16} weight="bold" className={active ? 'text-[#60a5fa]' : 'text-[#475569]'} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0 print:hidden">
          <button
            type="button"
            onClick={handleExportCsv}
            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#ecfdf5] hover:bg-[#d1fae5] text-[#047857] border border-[#6ee7b7] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
          >
            <FileCsv size={16} weight="bold" />
            <span>Ekspor CSV</span>
          </button>
          <button
            type="button"
            disabled={isDownloadingPdf}
            onClick={async () => {
              setIsDownloadingPdf(true);
              try {
                await exportExecutivePdf({
                  db,
                  analytics,
                  culinaryOrders,
                  districtOrders,
                  formatRupiah
                });
              } finally {
                setIsDownloadingPdf(false);
              }
            }}
            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#fef2f2] hover:bg-[#fee2e2] disabled:opacity-60 text-[#b91c1c] border border-[#fca5a5] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
          >
            <FilePdf size={16} weight="bold" />
            <span>{isDownloadingPdf ? 'Menyusun PDF...' : 'Unduh PDF Resmi'}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowFormalModal(true)}
            className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#0f172a] hover:bg-[#1e293b] text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
          >
            <Printer size={16} weight="bold" />
            <span>Format Laporan &amp; Cetak A4</span>
          </button>
        </div>
      </div>

      {/* 1. Top 4 Executive KPI Cards */}
      <section
        aria-label="Metrik Sinergi Ekonomi & Layanan Kawasan"
        className="bg-white border border-[#cbd5e1] rounded-2xl grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#e2e8f0]"
      >
        <div className="p-4 sm:p-5 flex items-center justify-between gap-3">
          <div>
            <span className="text-xs font-bold text-[#475569] block">
              Total Perputaran Ekonomi
            </span>
            <span className="font-mono-tabular text-2xl font-extrabold text-[#059669] mt-1 block">
              {formatRupiah(analytics.totalRevenue)}
            </span>
            <span className="text-xs font-medium text-[#64748b] mt-0.5 block">
              AOV {formatRupiah(analytics.avgOrderValue)} • {db.fnbOrders.length} transaksi
            </span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-[#ecfdf5] text-[#059669] flex items-center justify-center shrink-0">
            <CurrencyCircleDollar size={24} weight="bold" />
          </div>
        </div>

        <div className="p-4 sm:p-5 flex items-center justify-between gap-3">
          <div>
            <span className="text-xs font-bold text-[#475569] block">
              Konversi Cross-Selling Kawasan
            </span>
            <span className="font-mono-tabular text-2xl font-extrabold text-[#d97706] mt-1 block">
              {analytics.conversionRate}%
            </span>
            <span className="text-xs font-medium text-[#64748b] mt-0.5 block">
              {analytics.ticketsWithOrders} dari {analytics.totalVisitors} pengunjung berbelanja
            </span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-[#fffbeb] text-[#d97706] flex items-center justify-center shrink-0">
            <TrendUp size={24} weight="bold" />
          </div>
        </div>

        <div className="p-4 sm:p-5 flex items-center justify-between gap-3">
          <div>
            <span className="text-xs font-bold text-[#475569] block">
              Antrean Aktif Lintas Layanan
            </span>
            <span className="font-mono-tabular text-2xl font-extrabold text-[#0f172a] mt-1 block">
              {analytics.totalVisitors} Unit • {analytics.activeOrdersCount} Order
            </span>
            <span className="text-xs font-medium text-[#64748b] mt-0.5 block">
              {logisticsTickets.length} Truk Logistik • {workshopTickets.length} Motor Servis
            </span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-[#eff6ff] text-[#1d4ed8] flex items-center justify-center shrink-0">
            <Users size={24} weight="bold" />
          </div>
        </div>

        <div className="p-4 sm:p-5 flex items-center justify-between gap-3">
          <div>
            <span className="text-xs font-bold text-[#475569] block">
              Rerata Progres &amp; Estimasi SLA
            </span>
            <span className="font-mono-tabular text-2xl font-extrabold text-[#1d4ed8] mt-1 block">
              {analytics.allTicketsPerf.avgProgressPct}% • ±{analytics.allTicketsPerf.avgEtaMinutes} mnt
            </span>
            <span className="text-xs font-medium text-[#64748b] mt-0.5 block">
              Selesai order: {analytics.culinaryPerf.completed + analytics.districtPerf.completed}/{db.fnbOrders.length} selesai
            </span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-[#f1f5f9] text-[#0f172a] flex items-center justify-center shrink-0">
            <Gauge size={24} weight="bold" />
          </div>
        </div>
      </section>

      {/* 2. LAPORAN KEUANGAN LENGKAP */}
      {(reportTab === 'OVERVIEW' || reportTab === 'FINANCE') && (
        <section aria-label="Laporan Keuangan Kawasan Ladju" className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#059669] text-white flex items-center justify-center">
                <CurrencyCircleDollar size={20} weight="bold" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-[#0f172a]">
                  Laporan Keuangan Terpadu Kawasan
                </h2>
                <p className="text-xs font-medium text-[#475569]">
                  Rekapitulasi omzet per sub-unit bisnis, metode pembayaran, dan produk terlaris
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-[11px] font-bold text-slate-600">
              <Eye size={13} weight="bold" />
              Audit Read-Only
            </span>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            {/* Table: Revenue by Business Unit */}
            <div className="xl:col-span-7 bg-white border border-[#cbd5e1] rounded-2xl overflow-hidden">
              <div className="px-4 py-3.5 bg-[#f8fafc] border-b border-[#e2e8f0] flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-[#0f172a]">
                  Rincian Pendapatan per Unit Bisnis
                </h3>
                <span className="font-mono-tabular text-xs font-bold text-[#059669]">
                  {analytics.categoryRows.length} Sub-Unit
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#e2e8f0] text-[11px] font-extrabold uppercase tracking-wider text-[#64748b] bg-[#f8fafc]/60">
                      <th className="py-2.5 px-4">Unit Bisnis</th>
                      <th className="py-2.5 px-3 text-right">Item Terjual</th>
                      <th className="py-2.5 px-3 text-right">Order</th>
                      <th className="py-2.5 px-4 text-right">Total Omzet</th>
                      <th className="py-2.5 px-4 w-32">Kontribusi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e2e8f0] text-xs sm:text-sm">
                    {analytics.categoryRows.map((row) => (
                      <tr key={row.category} className="hover:bg-[#f8fafc]">
                        <td className="py-3 px-4">
                          <div className="font-extrabold text-[#0f172a]">{row.label}</div>
                          <div className="text-[11px] font-semibold text-[#64748b]">{row.group}</div>
                        </td>
                        <td className="py-3 px-3 text-right font-mono-tabular font-bold text-[#334155]">
                          {row.qtySold}
                        </td>
                        <td className="py-3 px-3 text-right font-mono-tabular font-bold text-[#334155]">
                          {row.txCount}
                        </td>
                        <td className="py-3 px-4 text-right font-mono-tabular font-extrabold text-[#0f172a]">
                          {formatRupiah(row.revenue)}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-2 bg-[#e2e8f0] rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full ${row.color}`}
                                style={{ width: `${Math.max(row.sharePct, row.revenue > 0 ? 6 : 0)}%` }}
                              />
                            </div>
                            <span className="font-mono-tabular text-xs font-extrabold text-[#334155] w-9 text-right">
                              {row.sharePct}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-[#0f172a] text-white text-xs sm:text-sm font-extrabold">
                      <td className="py-3 px-4">TOTAL PENDAPATAN KAWASAN</td>
                      <td className="py-3 px-3 text-right font-mono-tabular">
                        {analytics.categoryRows.reduce((s, r) => s + r.qtySold, 0)}
                      </td>
                      <td className="py-3 px-3 text-right font-mono-tabular">
                        {db.fnbOrders.length}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-tabular text-[#34d399]">
                        {formatRupiah(analytics.totalRevenue)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-tabular">100%</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            {/* Right 5 Cols: Payment Methods, Realization & Top Items */}
            <div className="xl:col-span-5 space-y-4">
              {/* Realization & Payment Breakdown */}
              <div className="bg-white border border-[#cbd5e1] rounded-2xl p-4 space-y-3.5">
                <h3 className="text-sm font-extrabold text-[#0f172a]">
                  Status Realisasi &amp; Metode Pembayaran
                </h3>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="p-3 rounded-xl bg-[#ecfdf5] border border-[#a7f3d0]">
                    <span className="text-[11px] font-bold text-[#047857] block">
                      Terealisasi (Selesai)
                    </span>
                    <span className="font-mono-tabular text-base sm:text-lg font-extrabold text-[#065f46] mt-0.5 block">
                      {formatRupiah(analytics.realizedRevenue)}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#fffbeb] border border-[#fde68a]">
                    <span className="text-[11px] font-bold text-[#b45309] block">
                      Berjalan (Pipeline)
                    </span>
                    <span className="font-mono-tabular text-base sm:text-lg font-extrabold text-[#92400e] mt-0.5 block">
                      {formatRupiah(analytics.pipelineRevenue)}
                    </span>
                  </div>
                </div>

                <div className="space-y-2 pt-1 border-t border-[#e2e8f0]">
                  <div className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-[#f8fafc] border border-[#e2e8f0]">
                    <div className="flex items-center gap-2 font-bold text-[#0f172a]">
                      <Wallet size={16} weight="bold" className="text-[#d97706]" />
                      <span>Tunai (Bayar di Kursi)</span>
                      <span className="font-mono-tabular text-[11px] text-[#64748b]">
                        ({analytics.cashOrdersCount} tx)
                      </span>
                    </div>
                    <span className="font-mono-tabular font-extrabold text-[#0f172a]">
                      {formatRupiah(analytics.cashRevenue)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-[#f8fafc] border border-[#e2e8f0]">
                    <div className="flex items-center gap-2 font-bold text-[#0f172a]">
                      <QrCode size={16} weight="bold" className="text-[#1d4ed8]" />
                      <span>QRIS / E-Wallet Instan</span>
                      <span className="font-mono-tabular text-[11px] text-[#64748b]">
                        ({analytics.qrisOrdersCount} tx)
                      </span>
                    </div>
                    <span className="font-mono-tabular font-extrabold text-[#0f172a]">
                      {formatRupiah(analytics.qrisRevenue)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Top Selling Products */}
              <div className="bg-white border border-[#cbd5e1] rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-[#0f172a]">
                    Menu &amp; Barang Terlaris
                  </h3>
                  <span className="text-[11px] font-bold text-[#64748b]">Top {analytics.topItems.length}</span>
                </div>

                {analytics.topItems.length === 0 ? (
                  <p className="text-xs text-[#64748b] py-3 text-center">
                    Belum ada transaksi produk tercatat.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {analytics.topItems.map((it, idx) => (
                      <div
                        key={`${it.name}-${idx}`}
                        className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#f8fafc] border border-[#e2e8f0] text-xs"
                      >
                        <div className="min-w-0">
                          <div className="font-extrabold text-[#0f172a] truncate">
                            {idx + 1}. {it.name}
                          </div>
                          <div className="text-[11px] text-[#64748b] font-semibold">
                            {it.category} • <span className="font-mono-tabular">{it.qty} terjual</span>
                          </div>
                        </div>
                        <span className="font-mono-tabular font-extrabold text-[#059669] shrink-0">
                          {formatRupiah(it.revenue)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 3. LAPORAN PELAYANAN & KECEPATAN MASING-MASING MITRA */}
      {(reportTab === 'OVERVIEW' || reportTab === 'PERFORMANCE') && (
        <section aria-label="Laporan Kinerja dan Kecepatan Mitra" className="space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#1d4ed8] text-white flex items-center justify-center">
              <Gauge size={20} weight="bold" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-[#0f172a]">
                Laporan Pelayanan &amp; Kecepatan Masing-Masing Mitra
              </h2>
              <p className="text-xs font-medium text-[#475569]">
                Evaluasi SLA kecepatan kerja, beban antrean aktif, progres tahapan, dan kesiapan stok per unit
              </p>
            </div>
          </div>

          {/* 4 Detailed Per-Mitra Performance Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Mitra 1: Bengkel Motor */}
            <article className="bg-white border border-[#cbd5e1] rounded-2xl p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-[#fffbeb] border border-[#fde68a] text-[#d97706] flex items-center justify-center shrink-0">
                    <Wrench size={20} weight="bold" />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-[#0f172a]">
                      Bengkel Motor Ladju
                    </h3>
                    <p className="text-xs text-[#64748b] font-semibold">PIC: Mas Budi (Mekanik &amp; Kasir)</p>
                  </div>
                </div>
                <span
                  className={`text-[11px] font-extrabold px-2.5 py-1 rounded-full border ${
                    analytics.workshopPerf.confirmCalls + analytics.workshopPerf.assistCalls > 0
                      ? 'bg-[#fef3c7] text-[#b45309] border-[#fcd34d]'
                      : 'bg-[#ecfdf5] text-[#047857] border-[#6ee7b7]'
                  }`}
                >
                  {analytics.workshopPerf.confirmCalls + analytics.workshopPerf.assistCalls > 0
                    ? 'Butuh Konfirmasi'
                    : 'SLA Lancar'}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2.5 rounded-xl bg-[#f8fafc] border border-[#e2e8f0]">
                  <span className="text-[11px] font-bold text-[#64748b] block">Unit Aktif</span>
                  <span className="font-mono-tabular text-base font-extrabold text-[#0f172a]">
                    {analytics.workshopPerf.active}/{analytics.workshopPerf.total}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-[#f8fafc] border border-[#e2e8f0]">
                  <span className="text-[11px] font-bold text-[#64748b] block">Progres Rata2</span>
                  <span className="font-mono-tabular text-base font-extrabold text-[#d97706]">
                    {analytics.workshopPerf.avgProgressPct}%
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-[#f8fafc] border border-[#e2e8f0]">
                  <span className="text-[11px] font-bold text-[#64748b] block">Rerata Sisa</span>
                  <span className="font-mono-tabular text-base font-extrabold text-[#1d4ed8]">
                    ±{analytics.workshopPerf.avgEtaMinutes} mnt
                  </span>
                </div>
              </div>

              <div className="text-xs text-[#475569] flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#e2e8f0]">
                <span className="inline-flex items-center gap-1 font-semibold">
                  <Clock size={14} weight="bold" className="text-[#d97706]" />
                  Tahap rata-rata: <strong className="font-mono-tabular text-[#0f172a]">{analytics.workshopPerf.avgStep}/5</strong>
                  {analytics.workshopPerf.avgElapsedMinutes && (
                    <span className="text-[#64748b]">• {analytics.workshopPerf.avgElapsedMinutes} mnt berjalan</span>
                  )}
                </span>
                <span className="font-mono-tabular font-bold text-[#0f172a]">
                  Panggilan: {analytics.workshopPerf.confirmCalls} mekanik / {analytics.workshopPerf.assistCalls} kursi
                </span>
              </div>
            </article>

            {/* Mitra 2: Toko Bangunan & Dermaga Logistik */}
            <article className="bg-white border border-[#cbd5e1] rounded-2xl p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-[#eff6ff] border border-[#bfdbfe] text-[#1d4ed8] flex items-center justify-center shrink-0">
                    <Truck size={20} weight="bold" />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-[#0f172a]">
                      Toko Bangunan &amp; Dermaga Logistik
                    </h3>
                    <p className="text-xs text-[#64748b] font-semibold">PIC: Pak Yanto (Gudang &amp; DO)</p>
                  </div>
                </div>
                <span
                  className={`text-[11px] font-extrabold px-2.5 py-1 rounded-full border ${
                    analytics.logisticsPerf.confirmCalls + analytics.logisticsPerf.assistCalls > 0
                      ? 'bg-[#fef3c7] text-[#b45309] border-[#fcd34d]'
                      : 'bg-[#ecfdf5] text-[#047857] border-[#6ee7b7]'
                  }`}
                >
                  {analytics.logisticsPerf.confirmCalls + analytics.logisticsPerf.assistCalls > 0
                    ? 'Cek Surat Jalan'
                    : 'Dermaga Lancar'}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2.5 rounded-xl bg-[#f8fafc] border border-[#e2e8f0]">
                  <span className="text-[11px] font-bold text-[#64748b] block">Truk Aktif</span>
                  <span className="font-mono-tabular text-base font-extrabold text-[#0f172a]">
                    {analytics.logisticsPerf.active}/{analytics.logisticsPerf.total}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-[#f8fafc] border border-[#e2e8f0]">
                  <span className="text-[11px] font-bold text-[#64748b] block">Progres Bongkar</span>
                  <span className="font-mono-tabular text-base font-extrabold text-[#1d4ed8]">
                    {analytics.logisticsPerf.avgProgressPct}%
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-[#f8fafc] border border-[#e2e8f0]">
                  <span className="text-[11px] font-bold text-[#64748b] block">Rerata Sisa</span>
                  <span className="font-mono-tabular text-base font-extrabold text-[#1d4ed8]">
                    ±{analytics.logisticsPerf.avgEtaMinutes} mnt
                  </span>
                </div>
              </div>

              <div className="text-xs text-[#475569] flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#e2e8f0]">
                <span className="inline-flex items-center gap-1 font-semibold">
                  <Clock size={14} weight="bold" className="text-[#1d4ed8]" />
                  Tahap rata-rata: <strong className="font-mono-tabular text-[#0f172a]">{analytics.logisticsPerf.avgStep}/5</strong>
                  {analytics.logisticsPerf.avgElapsedMinutes && (
                    <span className="text-[#64748b]">• {analytics.logisticsPerf.avgElapsedMinutes} mnt di dermaga</span>
                  )}
                </span>
                <span className="font-mono-tabular font-bold text-[#059669]">
                  Material Siap: {analytics.buildingCatalog.filter((i) => i.available !== false).length}/{analytics.buildingCatalog.length}
                </span>
              </div>
            </article>

            {/* Mitra 3: Dapoerku & Toko Jus Buah */}
            <article className="bg-white border border-[#cbd5e1] rounded-2xl p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-[#fffbeb] border border-[#fde68a] text-[#d97706] flex items-center justify-center shrink-0">
                    <ForkKnife size={20} weight="bold" />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-[#0f172a]">
                      Dapoerku &amp; Toko Jus Buah
                    </h3>
                    <p className="text-xs text-[#64748b] font-semibold">PIC: Bu Siti (Kasir &amp; Dapur)</p>
                  </div>
                </div>
                <span className="text-[11px] font-extrabold px-2.5 py-1 rounded-full border bg-[#ecfdf5] text-[#047857] border-[#6ee7b7]">
                  Target ~{analytics.culinaryPerf.avgTargetPrepMin || 5} mnt/saji
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2 text-center">
                <div className="p-2 rounded-xl bg-[#eff6ff] border border-[#bfdbfe]">
                  <span className="text-[10px] font-bold text-[#1d4ed8] block">Masuk</span>
                  <span className="font-mono-tabular text-base font-extrabold text-[#0f172a]">
                    {analytics.culinaryPerf.received}
                  </span>
                </div>
                <div className="p-2 rounded-xl bg-[#fffbeb] border border-[#fde68a]">
                  <span className="text-[10px] font-bold text-[#b45309] block">Masak</span>
                  <span className="font-mono-tabular text-base font-extrabold text-[#0f172a]">
                    {analytics.culinaryPerf.processing}
                  </span>
                </div>
                <div className="p-2 rounded-xl bg-[#ecfdf5] border border-[#a7f3d0]">
                  <span className="text-[10px] font-bold text-[#047857] block">Antar</span>
                  <span className="font-mono-tabular text-base font-extrabold text-[#0f172a]">
                    {analytics.culinaryPerf.delivering}
                  </span>
                </div>
                <div className="p-2 rounded-xl bg-[#f1f5f9] border border-[#cbd5e1]">
                  <span className="text-[10px] font-bold text-[#475569] block">Selesai</span>
                  <span className="font-mono-tabular text-base font-extrabold text-[#059669]">
                    {analytics.culinaryPerf.completed}
                  </span>
                </div>
              </div>

              <div className="text-xs text-[#475569] flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#e2e8f0]">
                <span className="font-semibold">
                  Penyelesaian: <strong className="font-mono-tabular text-[#0f172a]">{analytics.culinaryPerf.completionRate}%</strong>
                  {' • '}Menu tersedia:{' '}
                  <strong className="font-mono-tabular text-[#059669]">
                    {analytics.culinaryPerf.availableCount}/{analytics.culinaryPerf.totalCatalogCount}
                  </strong>
                </span>
                <span className="font-mono-tabular font-extrabold text-[#d97706]">
                  {formatRupiah(analytics.culinaryPerf.revenue)}
                </span>
              </div>
            </article>

            {/* Mitra 4: Toko Ritel & Bangunan Distrik */}
            <article className="bg-white border border-[#cbd5e1] rounded-2xl p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-[#ecfdf5] border border-[#a7f3d0] text-[#059669] flex items-center justify-center shrink-0">
                    <Storefront size={20} weight="bold" />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-[#0f172a]">
                      Toko Ritel &amp; Bangunan Distrik
                    </h3>
                    <p className="text-xs text-[#64748b] font-semibold">PIC: Mas Dimas (Kasir Ritel)</p>
                  </div>
                </div>
                <span className="text-[11px] font-extrabold px-2.5 py-1 rounded-full border bg-[#ecfdf5] text-[#047857] border-[#6ee7b7]">
                  Target &lt; 5 mnt muat
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2 text-center">
                <div className="p-2 rounded-xl bg-[#eff6ff] border border-[#bfdbfe]">
                  <span className="text-[10px] font-bold text-[#1d4ed8] block">Masuk</span>
                  <span className="font-mono-tabular text-base font-extrabold text-[#0f172a]">
                    {analytics.districtPerf.received}
                  </span>
                </div>
                <div className="p-2 rounded-xl bg-[#fffbeb] border border-[#fde68a]">
                  <span className="text-[10px] font-bold text-[#b45309] block">Kemas</span>
                  <span className="font-mono-tabular text-base font-extrabold text-[#0f172a]">
                    {analytics.districtPerf.processing}
                  </span>
                </div>
                <div className="p-2 rounded-xl bg-[#ecfdf5] border border-[#a7f3d0]">
                  <span className="text-[10px] font-bold text-[#047857] block">Muat</span>
                  <span className="font-mono-tabular text-base font-extrabold text-[#0f172a]">
                    {analytics.districtPerf.delivering}
                  </span>
                </div>
                <div className="p-2 rounded-xl bg-[#f1f5f9] border border-[#cbd5e1]">
                  <span className="text-[10px] font-bold text-[#475569] block">Selesai</span>
                  <span className="font-mono-tabular text-base font-extrabold text-[#059669]">
                    {analytics.districtPerf.completed}
                  </span>
                </div>
              </div>

              <div className="text-xs text-[#475569] flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#e2e8f0]">
                <span className="font-semibold">
                  Penyelesaian: <strong className="font-mono-tabular text-[#0f172a]">{analytics.districtPerf.completionRate}%</strong>
                  {' • '}Stok produk:{' '}
                  <strong className="font-mono-tabular text-[#059669]">
                    {analytics.districtPerf.availableCount}/{analytics.districtPerf.totalCatalogCount}
                  </strong>
                </span>
                <span className="font-mono-tabular font-extrabold text-[#059669]">
                  {formatRupiah(analytics.districtPerf.revenue)}
                </span>
              </div>
            </article>
          </div>

          {/* Neat Summary Matrix Table Across All 4 Units */}
          <div className="bg-white border border-[#cbd5e1] rounded-2xl overflow-hidden">
            <div className="px-4 py-3 bg-[#f8fafc] border-b border-[#e2e8f0] flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-[#0f172a]">
                Matriks Rekapitulasi Performa Mitra Kawasan
              </h3>
              <span className="text-xs font-semibold text-[#64748b]">Real-Time Snapshot</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#e2e8f0] text-[11px] font-extrabold uppercase tracking-wider text-[#64748b] bg-[#f8fafc]/60">
                    <th className="py-2.5 px-4">Mitra / Unit</th>
                    <th className="py-2.5 px-3">Beban Antrean</th>
                    <th className="py-2.5 px-3">Penyelesaian</th>
                    <th className="py-2.5 px-3">Kecepatan &amp; Estimasi</th>
                    <th className="py-2.5 px-3">Output / Omzet</th>
                    <th className="py-2.5 px-4">Status SLA</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2e8f0] text-xs">
                  {analytics.unitSummaryRows.map((u) => (
                    <tr key={u.key} className="hover:bg-[#f8fafc]">
                      <td className="py-3 px-4">
                        <div className="font-extrabold text-[#0f172a]">{u.unitName}</div>
                        <div className="text-[11px] text-[#64748b] font-semibold">{u.pic}</div>
                      </td>
                      <td className="py-3 px-3 font-mono-tabular font-bold text-[#334155]">
                        {u.queueText}
                      </td>
                      <td className="py-3 px-3 font-mono-tabular font-bold text-[#334155]">
                        {u.completionText}
                      </td>
                      <td className="py-3 px-3 font-semibold text-[#1d4ed8]">
                        {u.speedText}
                      </td>
                      <td className="py-3 px-3 font-mono-tabular font-extrabold text-[#0f172a]">
                        {u.revenueText}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold border ${
                            u.statusTone === 'amber'
                              ? 'bg-[#fef3c7] text-[#b45309] border-[#fcd34d]'
                              : 'bg-[#ecfdf5] text-[#047857] border-[#6ee7b7]'
                          }`}
                        >
                          {u.statusTone === 'amber' ? (
                            <WarningCircle size={12} weight="bold" />
                          ) : (
                            <CheckCircle size={12} weight="bold" />
                          )}
                          {u.statusLabel}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* 4. PANTAUAN ANTREAN AKTIF SEMUA LAYANAN (READ-ONLY) */}
      {(reportTab === 'OVERVIEW' || reportTab === 'QUEUES') && (
        <section aria-label="Pantauan Antrean Aktif Semua Layanan" className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#0f172a] text-white flex items-center justify-center">
                <ListChecks size={20} weight="bold" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-[#0f172a]">
                  Pantauan Antrean Aktif Semua Layanan (Read-Only)
                </h2>
                <p className="text-xs font-medium text-[#475569]">
                  Seluruh tiket kendaraan &amp; pesanan unit mitra tampil sinkron secara real-time tanpa tombol ubah status
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            <div className="xl:col-span-6 space-y-4">
              <h3 className="text-base font-extrabold text-[#0f172a]">
                Semua Antrean Layanan Kendaraan ({db.activeTickets.length})
              </h3>
              {db.activeTickets.length === 0 ? (
                <div className="bg-white rounded-2xl border border-[#cbd5e1] p-6 text-center text-sm text-[#64748b]">
                  Belum ada antrean kendaraan aktif.
                </div>
              ) : (
                db.activeTickets.map(renderTicketCard)
              )}
            </div>

            <div className="xl:col-span-6 space-y-6">
              <div className="space-y-3">
                <h3 className="text-base font-extrabold text-[#d97706]">
                  Antrean Kuliner Dapoerku &amp; Jus ({culinaryOrders.length})
                </h3>
                {culinaryOrders.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-[#cbd5e1] p-6 text-center text-sm text-[#64748b]">
                    Belum ada antrean kuliner aktif.
                  </div>
                ) : (
                  culinaryOrders.map((o) => renderOrderCard(o, 'CULINARY'))
                )}
              </div>

              <div className="space-y-3">
                <h3 className="text-base font-extrabold text-[#059669]">
                  Antrean Barang Ritel Distrik ({districtOrders.length})
                </h3>
                {districtOrders.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-[#cbd5e1] p-6 text-center text-sm text-[#64748b]">
                    Belum ada antrean barang ritel aktif.
                  </div>
                ) : (
                  districtOrders.map((o) => renderOrderCard(o, 'DISTRICT'))
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      <FormalReportModal
        isOpen={showFormalModal}
        onClose={() => setShowFormalModal(false)}
        db={db}
        analytics={analytics}
        culinaryOrders={culinaryOrders}
        districtOrders={districtOrders}
        formatRupiah={formatRupiah}
      />
    </div>
  );
}
