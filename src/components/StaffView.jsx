import React, { useState, useEffect } from 'react';
import {
  Wrench,
  Truck,
  Motorcycle,
  CaretLeft,
  CaretRight,
  BellRinging,
  Clock,
  MapPin,
  ForkKnife,
  PlusCircle,
  ArrowCounterClockwise,
  HandWaving,
  CookingPot,
  Moped,
  Check,
  CurrencyCircleDollar,
  Users,
  TrendUp,
  DeviceMobileCamera,
  Storefront,
  SquaresFour,
  LinkSimple,
  Wall,
  Toolbox,
  Package,
  ClipboardText,
  Plus,
  LockKey,
  Eye
} from '@phosphor-icons/react';
import { useLadju } from '../context/LadjuContext';
import { useAuth } from '../context/AuthContext';
import MitraLoginView from './staff/MitraLoginView';
import ExecutiveReportView from './staff/ExecutiveReportView';
import { SignOut, UserCircle } from '@phosphor-icons/react';

function formatRupiah(amount) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
}

const STAFF_ROLES = [
  {
    key: 'LOGISTICS',
    label: 'Staf Toko Bangunan & Dermaga Logistik',
    shortLabel: 'Toko Bangunan & Logistik',
    desc: 'Input Surat Jalan (DO) bongkar muat truk, kelola tahapan dermaga, & stok material bangunan.',
    icon: Wall,
    badgeColor: 'bg-[#1d4ed8] text-white'
  },
  {
    key: 'WORKSHOP',
    label: 'Staf Mekanik & Kasir Bengkel Motor',
    shortLabel: 'Bengkel Motor',
    desc: 'Input Work Order servis motor, kelola tahapan mekanik, & kirim panggilan konfirmasi sparepart.',
    icon: Wrench,
    badgeColor: 'bg-[#d97706] text-white'
  },
  {
    key: 'DAPOERKU',
    label: 'Staf Dapur "Dapoerku" & Toko Jus Buah',
    shortLabel: 'Dapoerku & Jus',
    desc: 'Kelola antrean masak kuliner kursi tunggu & tambah menu makanan/jus segar.',
    icon: ForkKnife,
    badgeColor: 'bg-[#d97706] text-white'
  },
  {
    key: 'DISTRICT',
    label: 'Staf Toko Ritel & Bangunan (Perkakas, Telur, Air & Material)',
    shortLabel: 'Toko Ritel & Bangunan',
    desc: 'Siapkan pesanan barang ritel & material untuk dimuat ke kendaraan pelanggan & kelola katalog toko.',
    icon: Storefront,
    badgeColor: 'bg-[#059669] text-white'
  },
  {
    key: 'ALL',
    label: 'Manajer Kawasan (Laporan & Audit Eksekutif)',
    shortLabel: 'Laporan & Semua Unit',
    desc: 'Laporan keuangan, performa & kecepatan layanan tiap mitra, serta pantauan antrean lintas unit (Read-Only).',
    icon: SquaresFour,
    badgeColor: 'bg-[#0f172a] text-white'
  }
];

export default function StaffView({ isEmbeddedStage = false }) {
  const { user, isAuthenticated, logout } = useAuth();

  if (!isEmbeddedStage && !isAuthenticated) {
    return <MitraLoginView />;
  }

  return <StaffDashboard isEmbeddedStage={isEmbeddedStage} user={user} logout={logout} />;
}

function StaffDashboard({ isEmbeddedStage = false, user, logout }) {
  const {
    db,
    selectedTicketId,
    setSelectedTicketId,
    customerSection,
    setCustomerSection,
    staffRole,
    setStaffRole,
    autoAlignStaff,
    setAutoAlignStaff,
    advanceTicketStep,
    adjustTicketTime,
    toggleMechanicCall,
    resolveStaffAssistance,
    updateOrderStatus,
    registerNewTicket,
    addCatalogItem,
    toggleCatalogItemAvailability,
    resetDemoData
  } = useLadju();

  // 1. Dedicated Form State: Surat Jalan Bongkar Muat (Toko Bangunan & Logistik)
  const [showLogisticsForm, setShowLogisticsForm] = useState(() => {
    if (typeof window === 'undefined') return false;
    const p = new URLSearchParams(window.location.search);
    return p.get('form') === 'logistics' || p.get('form') === 'do';
  });
  const [logisticsForm, setLogisticsForm] = useState({
    customerName: '',
    vehicleNo: '',
    cargoDetail: 'Bongkar 150 Sak Semen & Muat Besi Beton',
    waitingSpot: 'Kursi Tunggu Garasi Blok B',
    estimatedMinutesLeft: 50
  });

  // 2. Dedicated Form State: Material Baru Toko Bangunan
  const [showBuildingItemForm, setShowBuildingItemForm] = useState(() => {
    if (typeof window === 'undefined') return false;
    const p = new URLSearchParams(window.location.search);
    return p.get('form') === 'building';
  });
  const [buildingItemForm, setBuildingItemForm] = useState({
    name: '',
    price: 35000,
    badge: 'Logistik & Armada',
    desc: ''
  });

  // 3. Dedicated Form State: Work Order Servis Motor (Bengkel Motor)
  const [showWorkshopForm, setShowWorkshopForm] = useState(() => {
    if (typeof window === 'undefined') return false;
    const p = new URLSearchParams(window.location.search);
    return p.get('form') === 'workshop' || p.get('form') === 'workorder';
  });
  const [workshopForm, setWorkshopForm] = useState({
    customerName: '',
    vehicleNo: '',
    cargoDetail: 'Servis Lengkap Injeksi + Ganti Oli Gardan',
    waitingSpot: 'Ruang Tunggu Bengkel Kursi #4',
    estimatedMinutesLeft: 35
  });

  // 4. Dedicated Form State: Menu Baru Dapoerku & Jus Buah
  const [showCulinaryForm, setShowCulinaryForm] = useState(() => {
    if (typeof window === 'undefined') return false;
    const p = new URLSearchParams(window.location.search);
    return p.get('form') === 'culinary' || p.get('form') === 'menu';
  });
  const [culinaryForm, setCulinaryForm] = useState({
    name: '',
    category: 'Dapoerku',
    price: 12000,
    badge: 'Menu Spesial',
    prepTime: '6-8 mnt',
    desc: ''
  });

  // 5. Dedicated Form State: Produk Baru Toko Ritel Distrik
  const [showDistrictItemForm, setShowDistrictItemForm] = useState(() => {
    if (typeof window === 'undefined') return false;
    const p = new URLSearchParams(window.location.search);
    return p.get('form') === 'district' || p.get('form') === 'product';
  });
  const [districtItemForm, setDistrictItemForm] = useState({
    name: '',
    category: 'Toko Perkakas',
    price: 45000,
    badge: 'Siap Muat ke Kendaraan',
    desc: ''
  });

  const isExecutive = !user || user.unitRole === 'ADMIN_ALL';
  const isReadOnly = isExecutive;
  const effectiveRole = isExecutive ? staffRole : user.unitRole;

  useEffect(() => {
    if (!user?.unitRole) return;
    if (user.unitRole === 'ADMIN_ALL') {
      setStaffRole('ALL');
    } else {
      setStaffRole(user.unitRole);
    }
  }, [user?.unitRole, setStaffRole]);

  const activeRoleMeta =
    STAFF_ROLES.find((r) => r.key === effectiveRole) || STAFF_ROLES[0];

  // Strict Domain Filtering for Tickets
  const logisticsTickets = db.activeTickets.filter(
    (t) => t.personaType === 'logistics'
  );
  const workshopTickets = db.activeTickets.filter(
    (t) => t.personaType === 'vehicle_owner'
  );

  // Strict Domain Filtering for Orders (NEVER mix Dapoerku with District Retail!)
  const culinaryOrders = db.fnbOrders.filter(
    (o) => o.orderScope === 'CULINARY' || (!o.orderScope && o.items?.every((i) => i.group !== 'district'))
  );
  const districtOrders = db.fnbOrders.filter(
    (o) => o.orderScope === 'DISTRICT' || (!o.orderScope && o.items?.some((i) => i.group === 'district'))
  );

  // Synergy Metrics Calculation
  const totalWaitingVisitors = db.activeTickets.length;
  const ticketsWithOrders = new Set(db.fnbOrders.map((o) => o.ticketId)).size;
  const conversionRate =
    totalWaitingVisitors > 0
      ? Math.round((ticketsWithOrders / totalWaitingVisitors) * 100)
      : 0;
  const totalInternalRevenue = db.fnbOrders.reduce((sum, o) => sum + o.totalPrice, 0);
  const activeOrdersCount = db.fnbOrders.filter((o) => o.status !== 'COMPLETED').length;

  const handleSelectRoleManual = (roleKey) => {
    if (!isExecutive) return;
    setStaffRole(roleKey);
  };

  // Submit Handlers per Domain (strictly blocked in Read-Only Executive mode)
  const handleAddLogisticsTicket = (e) => {
    e.preventDefault();
    if (isReadOnly) return;
    if (!logisticsForm.customerName.trim() || !logisticsForm.vehicleNo.trim()) return;
    registerNewTicket({
      customerName: logisticsForm.customerName,
      personaType: 'logistics',
      serviceUnit: 'Toko Bahan Bangunan (Bongkar Muat)',
      cargoDetail: logisticsForm.cargoDetail,
      vehicleNo: logisticsForm.vehicleNo,
      waitingSpot: logisticsForm.waitingSpot,
      estimatedMinutesLeft: logisticsForm.estimatedMinutesLeft
    });
    setLogisticsForm({
      customerName: '',
      vehicleNo: '',
      cargoDetail: 'Bongkar 150 Sak Semen & Muat Besi Beton',
      waitingSpot: 'Kursi Tunggu Garasi Blok B',
      estimatedMinutesLeft: 50
    });
    setShowLogisticsForm(false);
  };

  const handleAddBuildingMaterial = (e) => {
    e.preventDefault();
    if (isReadOnly) return;
    if (!buildingItemForm.name.trim()) return;
    addCatalogItem({
      name: buildingItemForm.name,
      category: 'Toko Bahan Bangunan',
      group: 'district',
      price: buildingItemForm.price,
      badge: buildingItemForm.badge,
      prepTime: 'Siap muat',
      desc:
        buildingItemForm.desc ||
        'Material bangunan & perlengkapan armada dari gudang Toko Bahan Bangunan Ladju.'
    });
    setBuildingItemForm({
      name: '',
      price: 35000,
      badge: 'Logistik & Armada',
      desc: ''
    });
    setShowBuildingItemForm(false);
  };

  const handleAddWorkshopTicket = (e) => {
    e.preventDefault();
    if (isReadOnly) return;
    if (!workshopForm.customerName.trim() || !workshopForm.vehicleNo.trim()) return;
    registerNewTicket({
      customerName: workshopForm.customerName,
      personaType: 'vehicle_owner',
      serviceUnit: 'Bengkel Motor',
      cargoDetail: workshopForm.cargoDetail,
      vehicleNo: workshopForm.vehicleNo,
      waitingSpot: workshopForm.waitingSpot,
      estimatedMinutesLeft: workshopForm.estimatedMinutesLeft
    });
    setWorkshopForm({
      customerName: '',
      vehicleNo: '',
      cargoDetail: 'Servis Lengkap Injeksi + Ganti Oli Gardan',
      waitingSpot: 'Ruang Tunggu Bengkel Kursi #4',
      estimatedMinutesLeft: 35
    });
    setShowWorkshopForm(false);
  };

  const handleAddCulinaryMenu = (e) => {
    e.preventDefault();
    if (isReadOnly) return;
    if (!culinaryForm.name.trim()) return;
    addCatalogItem({
      name: culinaryForm.name,
      category: culinaryForm.category,
      group: 'culinary',
      price: culinaryForm.price,
      badge: culinaryForm.badge,
      prepTime: culinaryForm.prepTime,
      desc:
        culinaryForm.desc ||
        'Dimasak/diracik segar dari bahan pilihan keluarga, diantar hangat ke kursi tunggu Anda.'
    });
    setCulinaryForm({
      name: '',
      category: 'Dapoerku',
      price: 12000,
      badge: 'Menu Spesial',
      prepTime: '6-8 mnt',
      desc: ''
    });
    setShowCulinaryForm(false);
  };

  const handleAddDistrictProduct = (e) => {
    e.preventDefault();
    if (isReadOnly) return;
    if (!districtItemForm.name.trim()) return;
    addCatalogItem({
      name: districtItemForm.name,
      category: districtItemForm.category,
      group: 'district',
      price: districtItemForm.price,
      badge: districtItemForm.badge,
      prepTime: 'Siap muat',
      desc:
        districtItemForm.desc ||
        'Produk ritel kawasan Ladju, langsung disiapkan staf dan dimuat ke kendaraan pelanggan.'
    });
    setDistrictItemForm({
      name: '',
      category: 'Toko Perkakas',
      price: 45000,
      badge: 'Siap Muat ke Kendaraan',
      desc: ''
    });
    setShowDistrictItemForm(false);
  };

  // Reusable Ticket Card Renderer
  const renderTicketCard = (ticket) => {
    const isLogistics = ticket.personaType === 'logistics';
    const isCompleted =
      ticket.status === 'COMPLETED' || ticket.stepIndex === ticket.steps.length - 1;
    const isFocusedOnMobile = ticket.ticketId === selectedTicketId;

    return (
      <article
        key={ticket.ticketId}
        className={`bg-white rounded-2xl border transition-all overflow-hidden ${
          ticket.needConfirmation
            ? 'border-2 border-[#dc2626]'
            : isFocusedOnMobile
            ? 'border-2 border-[#1d4ed8]'
            : 'border-[#cbd5e1]'
        }`}
      >
        <div className="px-5 py-4 bg-[#f8fafc] border-b border-[#e2e8f0] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0 ${
                isLogistics ? 'bg-[#1d4ed8]' : 'bg-[#d97706]'
              }`}
            >
              {isLogistics ? (
                <Truck size={22} weight="bold" />
              ) : (
                <Motorcycle size={22} weight="bold" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-lg font-extrabold text-[#0f172a]">
                  {ticket.customerName}
                </h3>
                <span className="font-mono-tabular text-xs font-bold bg-[#0f172a] text-white px-2.5 py-0.5 rounded-md">
                  {ticket.vehicleNo}
                </span>
                <span className="font-mono-tabular text-xs font-bold text-[#475569] bg-[#e2e8f0] px-2 py-0.5 rounded-md">
                  #{ticket.ticketId}
                </span>
              </div>
              <div className="text-sm font-bold text-[#334155] mt-0.5">
                {ticket.cargoDetail || ticket.serviceUnit}
              </div>
              <div className="text-xs font-semibold text-[#1d4ed8] mt-0.5 inline-flex items-center gap-1">
                <MapPin size={14} weight="bold" />
                <span>Titik Tunggu: {ticket.waitingSpot}</span>
              </div>
            </div>
          </div>

          
        </div>

        {/* Customer Assistance Call Alert */}
        {ticket.needAssistance && (
          <div className="mx-5 mt-4 p-3.5 rounded-xl bg-[#fef3c7] border border-[#f59e0b] flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-sm font-bold text-[#92400e]">
              <HandWaving size={20} weight="bold" className="shrink-0" />
              <span>
                {ticket.customerName} memanggil bantuan petugas di{' '}
                <u>{ticket.waitingSpot}</u>
              </span>
            </div>
            {isReadOnly ? (
              <span className="px-2.5 py-1 rounded-lg bg-white border border-[#f59e0b] text-[#b45309] text-[11px] font-extrabold shrink-0">
                Menunggu Staf Unit
              </span>
            ) : (
              <button
                type="button"
                onClick={() => resolveStaffAssistance(ticket.ticketId)}
                className="px-3 py-1.5 rounded-lg bg-[#d97706] hover:bg-[#b45309] text-white text-xs font-extrabold shrink-0 cursor-pointer"
              >
                Tangani Panggilan
              </button>
            )}
          </div>
        )}

        <div className="p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-xs font-bold text-[#475569] block">
                Tahap Pengerjaan Saat Ini ({ticket.stepIndex + 1}/{ticket.steps.length})
              </span>
              <span className="text-base font-extrabold text-[#0f172a]">
                {ticket.steps[ticket.stepIndex]}
              </span>
            </div>

            <div className="text-right">
              <span className="text-xs font-bold text-[#475569] block">
                Sisa Estimasi Waktu
              </span>
              <span
                className={`font-mono-tabular text-xl font-extrabold ${
                  isCompleted ? 'text-[#059669]' : 'text-[#0f172a]'
                }`}
              >
                {isCompleted ? 'SELESAI (0 mnt)' : `±${ticket.estimatedMinutesLeft} Menit`}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-5 gap-1.5">
            {ticket.steps.map((step, idx) => {
              const done = idx < ticket.stepIndex || isCompleted;
              const active = idx === ticket.stepIndex && !isCompleted;
              return (
                <div
                  key={step}
                  className={`p-2.5 rounded-xl border text-left transition-all ${
                    active
                      ? 'bg-[#fffbeb] border-[#f59e0b] text-[#0f172a]'
                      : done
                      ? 'bg-[#f0fdf4] border-[#86efac] text-[#065f46]'
                      : 'bg-[#f8fafc] border-[#e2e8f0] text-[#64748b]'
                  }`}
                >
                  <div className="font-mono-tabular text-xs font-extrabold mb-0.5">
                    Tahap {idx + 1}
                  </div>
                  <div className="text-xs font-bold leading-tight line-clamp-2">
                    {step}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Domain-Accurate 1-Click Action Controls (Hidden in Admin Read-Only Mode) */}
          {isReadOnly ? (
            <div className="pt-3 border-t border-[#e2e8f0] flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748b] font-semibold">
              <span className="inline-flex items-center gap-1.5 text-[#1e40af]">
                <Eye size={15} weight="bold" />
                Mode Pantau Eksekutif (Read-Only) — Kontrol tahap hanya oleh staf unit
              </span>
              <span className="font-mono-tabular text-[11px] text-[#64748b]">
                Update: {ticket.updatedAt || '-'}
              </span>
            </div>
          ) : (
          <div className="pt-3 border-t border-[#e2e8f0] flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={ticket.stepIndex === 0}
                onClick={() => advanceTicketStep(ticket.ticketId, -1)}
                className="min-h-[42px] px-3.5 py-2 rounded-xl border border-[#cbd5e1] bg-[#f8fafc] hover:bg-[#e2e8f0] disabled:opacity-40 disabled:pointer-events-none text-xs sm:text-sm font-bold text-[#0f172a] flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <CaretLeft size={16} weight="bold" />
                <span>Mundur Tahap</span>
              </button>

              <button
                type="button"
                disabled={ticket.stepIndex >= ticket.steps.length - 1}
                onClick={() => advanceTicketStep(ticket.ticketId, 1)}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-[#1d4ed8] hover:bg-[#1e40af] disabled:opacity-40 disabled:pointer-events-none text-xs sm:text-sm font-extrabold text-white flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>Majukan Tahap</span>
                <CaretRight size={16} weight="bold" />
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => adjustTicketTime(ticket.ticketId, -10)}
                className="min-h-[42px] px-3 py-2 rounded-xl border border-[#cbd5e1] bg-white hover:bg-[#f1f5f9] font-mono-tabular text-xs sm:text-sm font-extrabold text-[#0f172a] flex items-center gap-1 cursor-pointer"
              >
                <Clock size={15} weight="bold" className="text-[#059669]" />
                <span>-10 Menit</span>
              </button>

              <button
                type="button"
                onClick={() => adjustTicketTime(ticket.ticketId, 10)}
                className="min-h-[42px] px-3 py-2 rounded-xl border border-[#cbd5e1] bg-white hover:bg-[#f1f5f9] font-mono-tabular text-xs sm:text-sm font-extrabold text-[#0f172a] flex items-center gap-1 cursor-pointer"
              >
                <Clock size={15} weight="bold" className="text-[#d97706]" />
                <span>+10 Menit</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => toggleMechanicCall(ticket.ticketId)}
              className={`w-full sm:w-auto min-h-[42px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                ticket.needConfirmation
                  ? 'bg-[#0f172a] text-white hover:bg-[#334155]'
                  : 'bg-[#dc2626] hover:bg-[#b91c1c] text-white'
              }`}
            >
              <BellRinging size={16} weight="bold" />
              <span>
                {ticket.needConfirmation
                  ? 'Matikan Panggilan'
                  : isLogistics
                  ? 'Panggil Sopir Cek Surat Jalan'
                  : 'Butuh Konfirmasi Mekanik'}
              </span>
            </button>
          </div>
          )}
        </div>
      </article>
    );
  };

  // Reusable Domain-Accurate Order Card Renderer (Culinary vs District Retail)
  const renderOrderCard = (order, mode = 'CULINARY') => {
    const isReceived = order.status === 'RECEIVED';
    const isCooking = order.status === 'COOKING';
    const isDelivering = order.status === 'DELIVERING';
    const isCompleted = order.status === 'COMPLETED';
    const isDistrict = mode === 'DISTRICT' || order.orderScope === 'DISTRICT';

    const statusBadge = isDistrict
      ? {
          RECEIVED: {
            bg: 'bg-[#dbeafe] text-[#1d4ed8] border-[#93c5fd]',
            label: 'Pesanan Ritel Masuk'
          },
          COOKING: {
            bg: 'bg-[#fef3c7] text-[#b45309] border-[#fcd34d]',
            label: 'Sedang Dikemas di Toko'
          },
          DELIVERING: {
            bg: 'bg-[#d1fae5] text-[#047857] border-[#6ee7b7]',
            label: 'Sedang Dimuat ke Kendaraan'
          },
          COMPLETED: {
            bg: 'bg-[#f1f5f9] text-[#475569] border-[#cbd5e1]',
            label: 'Selesai Dimuat'
          }
        }[order.status]
      : {
          RECEIVED: {
            bg: 'bg-[#dbeafe] text-[#1d4ed8] border-[#93c5fd]',
            label: 'Pesanan Dapur Baru'
          },
          COOKING: {
            bg: 'bg-[#fef3c7] text-[#b45309] border-[#fcd34d]',
            label: 'Sedang Dimasak di Dapoerku'
          },
          DELIVERING: {
            bg: 'bg-[#d1fae5] text-[#047857] border-[#6ee7b7]',
            label: 'Diantar ke Kursi Tunggu'
          },
          COMPLETED: {
            bg: 'bg-[#f1f5f9] text-[#475569] border-[#cbd5e1]',
            label: 'Selesai Disajikan'
          }
        }[order.status];

    return (
      <article
        key={order.orderId}
        className={`bg-white rounded-2xl border p-4 space-y-3.5 transition-all ${
          isReceived
            ? 'border-2 border-[#1d4ed8]'
            : isCooking
            ? 'border-2 border-[#d97706]'
            : isDelivering
            ? 'border-2 border-[#059669]'
            : 'border-[#cbd5e1] opacity-85'
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono-tabular text-sm font-extrabold bg-[#0f172a] text-white px-2.5 py-0.5 rounded-md">
                {order.orderId}
              </span>
              <h3 className="text-base font-extrabold text-[#0f172a]">
                {order.customerName}
              </h3>
              <span className="font-mono-tabular text-xs font-bold text-[#475569]">
                (#{order.ticketId})
              </span>
            </div>
            <div className="mt-1.5 inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#1e40af] bg-[#eff6ff] border border-[#bfdbfe] px-2.5 py-1 rounded-lg">
              <MapPin size={16} weight="bold" className="text-[#1d4ed8] shrink-0" />
              <span>
                {isDistrict ? `Target Muat: ${order.deliverySpot}` : `Antar ke: ${order.deliverySpot}`}
              </span>
            </div>
          </div>

          <span
            className={`text-xs font-extrabold px-2.5 py-1 rounded-full border shrink-0 ${
              statusBadge?.bg || 'bg-[#f1f5f9] text-[#475569]'
            }`}
          >
            {statusBadge?.label || order.status}
          </span>
        </div>

        <div className="bg-[#f8fafc] border border-[#e2e8f0] rounded-xl p-3 space-y-1.5">
          {order.items.map((item, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between text-sm font-bold text-[#0f172a]"
            >
              <div>
                <span>
                  {item.qty}x {item.name}
                </span>
                {item.category && (
                  <span className="ml-2 text-[11px] font-semibold text-[#64748b]">
                    ({item.category})
                  </span>
                )}
              </div>
              <span className="font-mono-tabular text-[#334155]">
                {formatRupiah(item.price * item.qty)}
              </span>
            </div>
          ))}

          <div className="pt-2 mt-2 border-t border-[#e2e8f0] flex items-center justify-between">
            <span className="text-xs font-extrabold px-2 py-0.5 rounded-md bg-white border border-[#cbd5e1] text-[#334155]">
              {order.paymentMethod}
            </span>
            <span className="font-mono-tabular text-base font-extrabold text-[#0f172a]">
              Total: {formatRupiah(order.totalPrice)}
            </span>
          </div>
        </div>

        {/* Domain-Specific Action Buttons (Hidden in Admin Read-Only Mode) */}
        {isReadOnly ? (
          <div className="pt-2.5 border-t border-[#e2e8f0] flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748b] font-semibold">
            <span className="inline-flex items-center gap-1.5 text-[#1e40af]">
              <Eye size={15} weight="bold" />
              Mode Pantau Read-Only — Status dikelola oleh staf {isDistrict ? 'Ritel Distrik' : 'Dapoerku & Jus'}
            </span>
            {order.createdAt && (
              <span className="font-mono-tabular text-[11px] text-[#64748b]">
                Masuk: {order.createdAt}
              </span>
            )}
          </div>
        ) : (
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => updateOrderStatus(order.orderId, 'COOKING')}
            className={`min-h-[42px] px-2.5 py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 border transition-all cursor-pointer ${
              isCooking
                ? 'bg-[#d97706] text-white border-[#d97706]'
                : 'bg-[#fffbeb] hover:bg-[#fef3c7] text-[#b45309] border-[#fcd34d]'
            }`}
          >
            {isDistrict ? (
              <>
                <Package size={16} weight="bold" />
                <span>Siapkan Barang</span>
              </>
            ) : (
              <>
                <CookingPot size={16} weight="bold" />
                <span>Masak / Racik</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => updateOrderStatus(order.orderId, 'DELIVERING')}
            className={`min-h-[42px] px-2.5 py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 border transition-all cursor-pointer ${
              isDelivering
                ? 'bg-[#059669] text-white border-[#059669]'
                : 'bg-[#ecfdf5] hover:bg-[#d1fae5] text-[#047857] border-[#6ee7b7]'
            }`}
          >
            {isDistrict ? (
              <>
                <Truck size={16} weight="bold" />
                <span>Muat Kendaraan</span>
              </>
            ) : (
              <>
                <Moped size={16} weight="bold" />
                <span>Antar ke Kursi</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => updateOrderStatus(order.orderId, 'COMPLETED')}
            className={`min-h-[42px] px-2.5 py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 border transition-all cursor-pointer ${
              isCompleted
                ? 'bg-[#0f172a] text-white border-[#0f172a]'
                : 'bg-[#f8fafc] hover:bg-[#e2e8f0] text-[#334155] border-[#cbd5e1]'
            }`}
          >
            <Check size={16} weight="bold" />
            <span>{isDistrict ? 'Selesai Dimuat' : 'Selesai Saji'}</span>
          </button>
        </div>
        )}
      </article>
    );
  };

  return (
    <div
      className={`w-full ${
        isEmbeddedStage ? 'px-5 py-5' : 'max-w-[1440px] mx-auto px-4 sm:px-6 py-6'
      } text-[#0f172a] space-y-5`}
    >
      {/* 1. Staff Role / Unit Switcher Header */}
      <div className="bg-white border border-[#cbd5e1] rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`text-xs font-extrabold px-2.5 py-1 rounded-full ${activeRoleMeta.badgeColor}`}
              >
                Meja Kerja Staf Aktif
              </span>
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#0f172a]">
                {activeRoleMeta.label}
              </h1>
            </div>
            <p className="text-sm text-[#475569] mt-1">{activeRoleMeta.desc}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {/* Realtime Live Sync Status Pill */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Realtime Sinkron</span>
            </div>
            

            {user && (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#0f172a] text-white border border-[#334155] text-xs">
                <UserCircle size={18} weight="bold" className="text-[#60a5fa] shrink-0" />
                <div className="leading-tight text-left">
                  <span className="font-extrabold block truncate max-w-[140px]">{user.fullName || user.username}</span>
                  <span className="text-[10px] text-[#94a3b8] block">{user.unitName || user.unitRole}</span>
                </div>
                <button
                  type="button"
                  onClick={logout}
                  className="ml-1 p-1 hover:bg-[#1e293b] rounded text-[#f87171] hover:text-[#ef4444] transition-colors"
                  title="Keluar / Ganti Akun Mitra"
                >
                  <SignOut size={16} weight="bold" />
                </button>
              </div>
            )}
            
          </div>
        </div>

        {/* Role Isolation Bar: 5 Tabs for Admin, Locked Unit Badge for Mitra */}
        {isExecutive ? (
          <div
            role="tablist"
            aria-label="Pilih Peran / Unit Staf Kawasan Ladju"
            className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-2 pt-2 border-t border-[#e2e8f0]"
          >
            {STAFF_ROLES.map((role) => {
              const IconComp = role.icon;
              const active = effectiveRole === role.key;
              return (
                <button
                  key={role.key}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => handleSelectRoleManual(role.key)}
                  className={`min-h-[46px] px-3 py-2 rounded-xl text-left flex items-center gap-2.5 border transition-all cursor-pointer ${
                    active
                      ? 'bg-[#0f172a] text-white border-[#0f172a]'
                      : 'bg-[#f8fafc] text-[#334155] border-[#cbd5e1] hover:bg-[#f1f5f9]'
                  }`}
                >
                  <IconComp
                    size={18}
                    weight="bold"
                    className={active ? 'text-[#60a5fa] shrink-0' : 'text-[#475569] shrink-0'}
                  />
                  <span className="text-xs font-extrabold leading-tight">
                    {role.shortLabel}
                  </span>
                </button>
              );
            })}
            <div className="col-span-2 sm:col-span-3 xl:col-span-5 mt-1 px-3 py-2 rounded-xl bg-[#eff6ff] border border-[#bfdbfe] flex flex-wrap items-center justify-between gap-2 text-xs text-[#1e40af] font-semibold">
              <span className="inline-flex items-center gap-1.5">
                <Eye size={15} weight="bold" className="shrink-0" />
                <span>
                  <strong>Mode Pantau &amp; Audit Eksekutif (Read-Only):</strong> Anda dapat membuka seluruh halaman unit mitra &amp; laporan kawasan tanpa dapat mengubah status pesanan atau tiket.
                </span>
              </span>
              <span className="font-mono-tabular text-[11px] px-2 py-0.5 rounded-md bg-white border border-[#bfdbfe] font-extrabold">
                AKSES: AUDIT READ-ONLY
              </span>
            </div>
          </div>
        ) : (
          <div className="pt-2 border-t border-[#e2e8f0] flex items-center justify-between text-xs text-slate-600">
            <div className="flex items-center gap-1.5 font-semibold">
              <LockKey size={15} weight="bold" className="text-blue-600" />
              <span>
                Akses Akun Terisolasi: Anda login khusus untuk unit{' '}
                <strong className="text-slate-900">{activeRoleMeta.shortLabel}</strong>
              </span>
            </div>
            <span className="hidden sm:inline font-mono-tabular text-[11px] text-slate-400">
              ROLE: {effectiveRole}
            </span>
          </div>
        )}
      </div>

      {/* =====================================================================
          ROLE 1: STAF TOKO BANGUNAN & DERMAGA LOGISTIK (BONGKAR MUAT)
         ===================================================================== */}
      {effectiveRole === 'LOGISTICS' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left 7 Cols: Antrean Dermaga Bongkar Muat + Form Surat Jalan */}
          <div className="xl:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#1d4ed8] text-white flex items-center justify-center">
                  <Truck size={20} weight="bold" />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-[#0f172a]">
                    Antrean Dermaga &amp; Bongkar Muat ({logisticsTickets.length})
                  </h2>
                  <p className="text-xs font-medium text-[#475569]">
                    Khusus armada logistik material bangunan &amp; pengecekan Surat Jalan (DO)
                  </p>
                </div>
              </div>

              {!isReadOnly && (
              <button
                type="button"
                onClick={() => setShowLogisticsForm((prev) => !prev)}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#1d4ed8] hover:bg-[#1e40af] text-white font-bold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer"
              >
                <ClipboardText size={17} weight="bold" />
                <span>
                  {showLogisticsForm
                    ? 'Tutup Form Surat Jalan'
                    : '+ Input Surat Jalan / Bongkar Muat'}
                </span>
              </button>
              )}
            </div>

            {/* Dedicated Form: Input Surat Jalan (DO) & Bongkar Muat Truk */}
            {!isReadOnly && showLogisticsForm && (
              <form
                onSubmit={handleAddLogisticsTicket}
                className="bg-white border-2 border-[#1d4ed8] rounded-2xl p-4 space-y-4"
              >
                <div className="border-b border-[#e2e8f0] pb-2.5">
                  <h3 className="text-base font-extrabold text-[#0f172a]">
                    Form Registrasi Surat Jalan (DO) &amp; Bongkar Muat Armada
                  </h3>
                  <p className="text-xs text-[#475569]">
                    Daftarkan sopir ekspedisi baru ke dermaga Toko Bahan Bangunan Ladju
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-[#0f172a]">
                      Nama Sopir / Ekspedisi
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Pak Hendra (Logistik Jaya)"
                      value={logisticsForm.customerName}
                      onChange={(e) =>
                        setLogisticsForm((s) => ({ ...s, customerName: e.target.value }))
                      }
                      className="h-10 px-3 rounded-xl border border-[#cbd5e1] text-sm font-medium"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-[#0f172a]">
                      Nomor Polisi &amp; Jenis Truk
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: N 9410 UA (Truk Fuso)"
                      value={logisticsForm.vehicleNo}
                      onChange={(e) =>
                        setLogisticsForm((s) => ({ ...s, vehicleNo: e.target.value }))
                      }
                      className="h-10 px-3 rounded-xl border border-[#cbd5e1] text-sm font-mono-tabular"
                    />
                  </div>

                  <div className="sm:col-span-2 flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-[#0f172a]">
                      Rincian Muatan Material (Surat Jalan / DO)
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Bongkar 200 Sak Semen Gresik & Muat Besi Ulir 12mm"
                      value={logisticsForm.cargoDetail}
                      onChange={(e) =>
                        setLogisticsForm((s) => ({ ...s, cargoDetail: e.target.value }))
                      }
                      className="h-10 px-3 rounded-xl border border-[#cbd5e1] text-sm font-medium"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-[#0f172a]">
                      Titik Tunggu Sopir (Lokasi Antar Makan)
                    </label>
                    <input
                      type="text"
                      value={logisticsForm.waitingSpot}
                      onChange={(e) =>
                        setLogisticsForm((s) => ({ ...s, waitingSpot: e.target.value }))
                      }
                      className="h-10 px-3 rounded-xl border border-[#cbd5e1] text-sm font-medium"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-[#0f172a]">
                      Estimasi Bongkar Muat (Menit)
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        min="10"
                        max="240"
                        value={logisticsForm.estimatedMinutesLeft}
                        onChange={(e) =>
                          setLogisticsForm((s) => ({
                            ...s,
                            estimatedMinutesLeft: e.target.value
                          }))
                        }
                        className="h-10 w-24 px-3 rounded-xl border border-[#cbd5e1] text-sm font-mono-tabular font-bold"
                      />
                      <button
                        type="submit"
                        className="flex-1 h-10 px-4 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <PlusCircle size={17} weight="bold" />
                        <span>Terbitkan Tiket Dermaga</span>
                      </button>
                    </div>
                  </div>
                </div>
              </form>
            )}

            <div className="space-y-4">
              {logisticsTickets.map(renderTicketCard)}
            </div>
          </div>

          {/* Right 5 Cols: Katalog Material Toko Bahan Bangunan + Form Tambah Material */}
          <div className="xl:col-span-5 space-y-4">
            <div className="bg-white rounded-2xl border border-[#cbd5e1] p-4 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Wall size={20} weight="bold" className="text-[#1d4ed8]" />
                  <div>
                    <h3 className="text-base font-extrabold text-[#0f172a]">
                      Katalog Material &amp; Perlengkapan Armada
                    </h3>
                    <p className="text-xs text-[#475569]">
                      Stok Toko Bahan Bangunan &amp; Perkakas yang tampil di HP Sopir
                    </p>
                  </div>
                </div>
                {!isReadOnly && (
                <button
                  type="button"
                  onClick={() => setShowBuildingItemForm((prev) => !prev)}
                  className="px-3 py-1.5 rounded-xl bg-[#0f172a] hover:bg-[#1e293b] text-white text-xs font-extrabold flex items-center gap-1 cursor-pointer"
                >
                  <Plus size={14} weight="bold" />
                  <span>{showBuildingItemForm ? 'Tutup' : 'Tambah Material'}</span>
                </button>
                )}
              </div>

              {!isReadOnly && showBuildingItemForm && (
                <form
                  onSubmit={handleAddBuildingMaterial}
                  className="bg-[#f8fafc] border-2 border-[#1d4ed8] rounded-xl p-3.5 space-y-3"
                >
                  <h4 className="text-xs font-extrabold text-[#1d4ed8]">
                    + Tambah Item Material Toko Bangunan Baru
                  </h4>
                  <div className="space-y-2.5">
                    <div>
                      <label className="text-xs font-bold text-[#0f172a] block mb-1">
                        Nama Barang / Material
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Contoh: Terpal Plastik Truk 4x6m / Semen 40kg"
                        value={buildingItemForm.name}
                        onChange={(e) =>
                          setBuildingItemForm((s) => ({ ...s, name: e.target.value }))
                        }
                        className="w-full h-9 px-3 rounded-lg border border-[#cbd5e1] bg-white text-sm"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-xs font-bold text-[#0f172a] block mb-1">
                          Harga (Rp)
                        </label>
                        <input
                          type="number"
                          min="1000"
                          step="1000"
                          value={buildingItemForm.price}
                          onChange={(e) =>
                            setBuildingItemForm((s) => ({ ...s, price: e.target.value }))
                          }
                          className="w-full h-9 px-3 rounded-lg border border-[#cbd5e1] bg-white text-sm font-mono-tabular"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-[#0f172a] block mb-1">
                          Label Pengiriman
                        </label>
                        <input
                          type="text"
                          value={buildingItemForm.badge}
                          onChange={(e) =>
                            setBuildingItemForm((s) => ({ ...s, badge: e.target.value }))
                          }
                          className="w-full h-9 px-3 rounded-lg border border-[#cbd5e1] bg-white text-sm"
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      className="w-full h-9 rounded-lg bg-[#059669] hover:bg-[#047857] text-white font-extrabold text-xs cursor-pointer"
                    >
                      Simpan ke Katalog Toko Bangunan
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-2">
                {db.catalogItems
                  .filter(
                    (i) =>
                      i.category === 'Toko Bahan Bangunan' || i.category === 'Toko Perkakas'
                  )
                  .map((item) => (
                    <div
                      key={item.id}
                      className="p-3 rounded-xl bg-[#f8fafc] border border-[#e2e8f0] flex items-center justify-between gap-2"
                    >
                      <div>
                        <span className="text-[11px] font-extrabold text-[#1e40af] bg-[#dbeafe] px-2 py-0.5 rounded-full">
                          {item.category}
                        </span>
                        <div className="text-sm font-extrabold text-[#0f172a] mt-1">
                          {item.name}
                        </div>
                        <div className="font-mono-tabular text-xs font-bold text-[#475569]">
                          {formatRupiah(item.price)}
                        </div>
                      </div>
                      {isReadOnly ? (
                        <span
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-extrabold border ${
                            item.available !== false
                              ? 'bg-[#ecfdf5] text-[#059669] border-[#6ee7b7]'
                              : 'bg-[#fee2e2] text-[#dc2626] border-[#fca5a5]'
                          }`}
                        >
                          {item.available !== false ? 'Stok Tersedia' : 'Stok Habis'}
                        </span>
                      ) : (
                      <button
                        type="button"
                        onClick={() => toggleCatalogItemAvailability(item.id)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-extrabold border cursor-pointer ${
                          item.available !== false
                            ? 'bg-[#ecfdf5] text-[#059669] border-[#6ee7b7]'
                            : 'bg-[#fee2e2] text-[#dc2626] border-[#fca5a5]'
                        }`}
                      >
                        {item.available !== false ? 'Stok Tersedia' : 'Stok Habis'}
                      </button>
                      )}
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          ROLE 2: STAF MEKANIK & KASIR BENGKEL MOTOR
         ===================================================================== */}
      {effectiveRole === 'WORKSHOP' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left 7 Cols: Antrean Servis Bengkel Motor + Form Work Order Servis */}
          <div className="xl:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#d97706] text-white flex items-center justify-center">
                  <Wrench size={20} weight="bold" />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-[#0f172a]">
                    Antrean Servis Bengkel Motor ({workshopTickets.length})
                  </h2>
                  <p className="text-xs font-medium text-[#475569]">
                    Khusus pengerjaan mekanik motor, ganti oli/sparepart &amp; uji coba akhir
                  </p>
                </div>
              </div>

              {!isReadOnly && (
              <button
                type="button"
                onClick={() => setShowWorkshopForm((prev) => !prev)}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#d97706] hover:bg-[#b45309] text-white font-bold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer"
              >
                <Wrench size={17} weight="bold" />
                <span>
                  {showWorkshopForm
                    ? 'Tutup Work Order'
                    : '+ Input Work Order Servis Motor'}
                </span>
              </button>
              )}
            </div>

            {/* Dedicated Form: Work Order Servis Motor Baru */}
            {!isReadOnly && showWorkshopForm && (
              <form
                onSubmit={handleAddWorkshopTicket}
                className="bg-white border-2 border-[#d97706] rounded-2xl p-4 space-y-4"
              >
                <div className="border-b border-[#e2e8f0] pb-2.5">
                  <h3 className="text-base font-extrabold text-[#0f172a]">
                    Form Work Order Servis Kendaraan Bermotor
                  </h3>
                  <p className="text-xs text-[#475569]">
                    Masukkan motor pelanggan baru ke pit mekanik Bengkel Ladju
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-[#0f172a]">
                      Nama Pemilik Kendaraan
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Mas Dimas / Ibu Rina"
                      value={workshopForm.customerName}
                      onChange={(e) =>
                        setWorkshopForm((s) => ({ ...s, customerName: e.target.value }))
                      }
                      className="h-10 px-3 rounded-xl border border-[#cbd5e1] text-sm font-medium"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-[#0f172a]">
                      Nomor Polisi &amp; Tipe Motor
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: N 4512 TBM (Yamaha NMAX)"
                      value={workshopForm.vehicleNo}
                      onChange={(e) =>
                        setWorkshopForm((s) => ({ ...s, vehicleNo: e.target.value }))
                      }
                      className="h-10 px-3 rounded-xl border border-[#cbd5e1] text-sm font-mono-tabular"
                    />
                  </div>

                  <div className="sm:col-span-2 flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-[#0f172a]">
                      Keluhan / Paket Servis Mekanik
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Servis CVT + Ganti Oli + Cek Kampas Rem"
                      value={workshopForm.cargoDetail}
                      onChange={(e) =>
                        setWorkshopForm((s) => ({ ...s, cargoDetail: e.target.value }))
                      }
                      className="h-10 px-3 rounded-xl border border-[#cbd5e1] text-sm font-medium"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-[#0f172a]">
                      Nomor Kursi Ruang Tunggu Bengkel
                    </label>
                    <input
                      type="text"
                      value={workshopForm.waitingSpot}
                      onChange={(e) =>
                        setWorkshopForm((s) => ({ ...s, waitingSpot: e.target.value }))
                      }
                      className="h-10 px-3 rounded-xl border border-[#cbd5e1] text-sm font-medium"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-[#0f172a]">
                      Estimasi Durasi Servis (Menit)
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        min="10"
                        max="180"
                        value={workshopForm.estimatedMinutesLeft}
                        onChange={(e) =>
                          setWorkshopForm((s) => ({
                            ...s,
                            estimatedMinutesLeft: e.target.value
                          }))
                        }
                        className="h-10 w-24 px-3 rounded-xl border border-[#cbd5e1] text-sm font-mono-tabular font-bold"
                      />
                      <button
                        type="submit"
                        className="flex-1 h-10 px-4 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <PlusCircle size={17} weight="bold" />
                        <span>Mulai Work Order</span>
                      </button>
                    </div>
                  </div>
                </div>
              </form>
            )}

            <div className="space-y-4">
              {workshopTickets.map(renderTicketCard)}
            </div>
          </div>

          {/* Right 5 Cols: Status Ruang Tunggu Bengkel & Cross-Selling Pelanggan Bengkel */}
          <div className="xl:col-span-5 space-y-4">
            <div className="bg-white rounded-2xl border border-[#cbd5e1] p-4 space-y-3">
              <h3 className="text-base font-extrabold text-[#0f172a]">
                Aktivitas Ruang Tunggu Bengkel Motor
              </h3>
              <p className="text-xs text-[#475569]">
                Pesanan kuliner &amp; belanja ritel dari pelanggan yang sedang menunggu servis motor:
              </p>

              {db.fnbOrders.filter((o) =>
                workshopTickets.some((t) => t.ticketId === o.ticketId)
              ).length === 0 ? (
                <div className="p-4 rounded-xl bg-[#f8fafc] border border-[#e2e8f0] text-xs font-semibold text-[#64748b] text-center">
                  Belum ada pesanan dari kursi ruang tunggu bengkel.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {db.fnbOrders
                    .filter((o) =>
                      workshopTickets.some((t) => t.ticketId === o.ticketId)
                    )
                    .map((order) => (
                      <div
                        key={order.orderId}
                        className="p-3 rounded-xl bg-[#f8fafc] border border-[#cbd5e1] text-xs space-y-1.5"
                      >
                        <div className="flex items-center justify-between font-extrabold text-[#0f172a]">
                          <span>
                            {order.orderId} • {order.customerName}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-[#fef3c7] text-[#b45309]">
                            {order.orderScope === 'DISTRICT'
                              ? 'Titip Muat ke Motor'
                              : 'Antar ke Kursi Bengkel'}
                          </span>
                        </div>
                        <div className="text-[#334155] font-semibold">
                          {order.items.map((i) => `${i.qty}x ${i.name}`).join(', ')}
                        </div>
                        <div className="text-[#1d4ed8] font-bold">
                          Lokasi: {order.deliverySpot}
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          ROLE 3: STAF DAPOERKU & TOKO JUS BUAH (STRICTLY CULINARY ONLY)
         ===================================================================== */}
      {effectiveRole === 'DAPOERKU' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left 7 Cols: Antrean Masak Dapoerku & Jus Buah */}
          <div className="xl:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#d97706] text-white flex items-center justify-center">
                  <ForkKnife size={20} weight="bold" />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-[#0f172a]">
                    Antrean Masak Dapoerku &amp; Jus Buah ({culinaryOrders.length})
                  </h2>
                  <p className="text-xs font-medium text-[#475569]">
                    Khusus pesanan makanan &amp; minuman segar untuk diantar ke kursi tunggu pelanggan
                  </p>
                </div>
              </div>
            </div>

            {culinaryOrders.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#cbd5e1] p-8 text-center">
                <ForkKnife size={36} weight="duotone" className="mx-auto text-[#94a3b8] mb-2" />
                <h3 className="text-base font-extrabold text-[#0f172a]">
                  Belum Ada Antrean Masak Kuliner
                </h3>
                <p className="text-sm text-[#475569] mt-1">
                  Pesanan makanan Dapoerku &amp; Jus Buah dari HP pelanggan akan masuk di sini.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {culinaryOrders.map((ord) => renderOrderCard(ord, 'CULINARY'))}
              </div>
            )}
          </div>

          {/* Right 5 Cols: Manajemen Katalog Menu Dapoerku & Jus + Form Menu Baru */}
          <div className="xl:col-span-5 space-y-4">
            <div className="bg-white rounded-2xl border border-[#cbd5e1] p-4 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <CookingPot size={20} weight="bold" className="text-[#d97706]" />
                  <div>
                    <h3 className="text-base font-extrabold text-[#0f172a]">
                      Katalog Menu Dapoerku &amp; Jus Buah
                    </h3>
                    <p className="text-xs text-[#475569]">
                      Tambah menu baru atau ubah status ketersediaan porsi
                    </p>
                  </div>
                </div>

                {!isReadOnly && (
                <button
                  type="button"
                  onClick={() => setShowCulinaryForm((prev) => !prev)}
                  className="px-3 py-1.5 rounded-xl bg-[#d97706] hover:bg-[#b45309] text-white text-xs font-extrabold flex items-center gap-1 cursor-pointer"
                >
                  <Plus size={14} weight="bold" />
                  <span>{showCulinaryForm ? 'Tutup Form' : 'Tambah Menu Baru'}</span>
                </button>
                )}
              </div>

              {/* Dedicated Form: Tambah Menu Kuliner / Jus Baru */}
              {!isReadOnly && showCulinaryForm && (
                <form
                  onSubmit={handleAddCulinaryMenu}
                  className="bg-[#fffbeb] border-2 border-[#d97706] rounded-xl p-3.5 space-y-3"
                >
                  <h4 className="text-xs font-extrabold text-[#b45309]">
                    + Form Menu Baru Dapoerku / Toko Jus Buah
                  </h4>

                  <div className="space-y-2.5">
                    <div>
                      <label className="text-xs font-bold text-[#0f172a] block mb-1">
                        Nama Makanan / Minuman
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Contoh: Nasi Rawon Daging Garasi / Jus Mangga"
                        value={culinaryForm.name}
                        onChange={(e) =>
                          setCulinaryForm((s) => ({ ...s, name: e.target.value }))
                        }
                        className="w-full h-9 px-3 rounded-lg border border-[#cbd5e1] bg-white text-sm"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-xs font-bold text-[#0f172a] block mb-1">
                          Unit Kuliner
                        </label>
                        <select
                          value={culinaryForm.category}
                          onChange={(e) =>
                            setCulinaryForm((s) => ({ ...s, category: e.target.value }))
                          }
                          className="w-full h-9 px-2.5 rounded-lg border border-[#cbd5e1] bg-white text-sm font-semibold"
                        >
                          <option value="Dapoerku">Depot Dapoerku</option>
                          <option value="Jus Buah">Toko Jus Buah</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-xs font-bold text-[#0f172a] block mb-1">
                          Harga (Rp)
                        </label>
                        <input
                          type="number"
                          min="1000"
                          step="1000"
                          value={culinaryForm.price}
                          onChange={(e) =>
                            setCulinaryForm((s) => ({ ...s, price: e.target.value }))
                          }
                          className="w-full h-9 px-3 rounded-lg border border-[#cbd5e1] bg-white text-sm font-mono-tabular"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-xs font-bold text-[#0f172a] block mb-1">
                          Label Keunggulan
                        </label>
                        <input
                          type="text"
                          value={culinaryForm.badge}
                          onChange={(e) =>
                            setCulinaryForm((s) => ({ ...s, badge: e.target.value }))
                          }
                          className="w-full h-9 px-3 rounded-lg border border-[#cbd5e1] bg-white text-sm"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-bold text-[#0f172a] block mb-1">
                          Estimasi Waktu Saji
                        </label>
                        <input
                          type="text"
                          value={culinaryForm.prepTime}
                          onChange={(e) =>
                            setCulinaryForm((s) => ({ ...s, prepTime: e.target.value }))
                          }
                          className="w-full h-9 px-3 rounded-lg border border-[#cbd5e1] bg-white text-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-[#0f172a] block mb-1">
                        Deskripsi Singkat Menu
                      </label>
                      <input
                        type="text"
                        placeholder="Contoh: Kuah hangat rempah keluarga + kerupuk udang"
                        value={culinaryForm.desc}
                        onChange={(e) =>
                          setCulinaryForm((s) => ({ ...s, desc: e.target.value }))
                        }
                        className="w-full h-9 px-3 rounded-lg border border-[#cbd5e1] bg-white text-sm"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full h-9 rounded-lg bg-[#059669] hover:bg-[#047857] text-white font-extrabold text-xs cursor-pointer"
                    >
                      Terbitkan Menu ke Layar Pelanggan
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-2">
                {db.catalogItems
                  .filter((i) => i.group === 'culinary')
                  .map((item) => (
                    <div
                      key={item.id}
                      className="p-3 rounded-xl bg-[#f8fafc] border border-[#e2e8f0] flex items-center justify-between gap-2"
                    >
                      <div>
                        <span className="text-[11px] font-extrabold text-[#b45309] bg-[#fef3c7] px-2 py-0.5 rounded-full">
                          {item.category} • {item.prepTime}
                        </span>
                        <div className="text-sm font-extrabold text-[#0f172a] mt-1">
                          {item.name}
                        </div>
                        <div className="font-mono-tabular text-xs font-bold text-[#475569]">
                          {formatRupiah(item.price)}
                        </div>
                      </div>
                      {isReadOnly ? (
                        <span
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-extrabold border ${
                            item.available !== false
                              ? 'bg-[#ecfdf5] text-[#059669] border-[#6ee7b7]'
                              : 'bg-[#fee2e2] text-[#dc2626] border-[#fca5a5]'
                          }`}
                        >
                          {item.available !== false ? 'Tersedia' : 'Habis'}
                        </span>
                      ) : (
                      <button
                        type="button"
                        onClick={() => toggleCatalogItemAvailability(item.id)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-extrabold border cursor-pointer ${
                          item.available !== false
                            ? 'bg-[#ecfdf5] text-[#059669] border-[#6ee7b7]'
                            : 'bg-[#fee2e2] text-[#dc2626] border-[#fca5a5]'
                        }`}
                      >
                        {item.available !== false ? 'Tersedia' : 'Habis'}
                      </button>
                      )}
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          ROLE 4: STAF RITEL DISTRIK (STRICTLY RETAIL / VEHICLE LOADING ONLY)
         ===================================================================== */}
      {effectiveRole === 'DISTRICT' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left 7 Cols: Antrean Pesanan Barang Ritel Distrik ONLY */}
          <div className="xl:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#059669] text-white flex items-center justify-center">
                  <Storefront size={20} weight="bold" />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-[#0f172a]">
                    Antrean Pesanan Barang Ritel Distrik ({districtOrders.length})
                  </h2>
                  <p className="text-xs font-medium text-[#475569]">
                    Khusus pesanan Perkakas, Ayam &amp; Telur, Air Galon, &amp; Material untuk dimuat ke kendaraan
                  </p>
                </div>
              </div>
            </div>

            {districtOrders.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#cbd5e1] p-8 text-center">
                <Package size={36} weight="duotone" className="mx-auto text-[#94a3b8] mb-2" />
                <h3 className="text-base font-extrabold text-[#0f172a]">
                  Belum Ada Pesanan Barang Ritel Distrik
                </h3>
                <p className="text-sm text-[#475569] mt-1">
                  Pesanan barang dari menu &ldquo;Belanja Toko Distrik&rdquo; di HP pelanggan akan masuk di sini.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {districtOrders.map((ord) => renderOrderCard(ord, 'DISTRICT'))}
              </div>
            )}
          </div>

          {/* Right 5 Cols: Manajemen Katalog Ritel Distrik + Form Produk Baru */}
          <div className="xl:col-span-5 space-y-4">
            <div className="bg-white rounded-2xl border border-[#cbd5e1] p-4 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Toolbox size={20} weight="bold" className="text-[#059669]" />
                  <div>
                    <h3 className="text-base font-extrabold text-[#0f172a]">
                      Katalog Produk Ritel Distrik Ladju
                    </h3>
                    <p className="text-xs text-[#475569]">
                      Perkakas, Ayam &amp; Telur, Air Isi Ulang, &amp; Bahan Bangunan
                    </p>
                  </div>
                </div>

                {!isReadOnly && (
                <button
                  type="button"
                  onClick={() => setShowDistrictItemForm((prev) => !prev)}
                  className="px-3 py-1.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-extrabold flex items-center gap-1 cursor-pointer"
                >
                  <Plus size={14} weight="bold" />
                  <span>{showDistrictItemForm ? 'Tutup Form' : 'Tambah Produk Ritel'}</span>
                </button>
                )}
              </div>

              {/* Dedicated Form: Tambah Produk Ritel Distrik Baru */}
              {!isReadOnly && showDistrictItemForm && (
                <form
                  onSubmit={handleAddDistrictProduct}
                  className="bg-[#ecfdf5] border-2 border-[#059669] rounded-xl p-3.5 space-y-3"
                >
                  <h4 className="text-xs font-extrabold text-[#047857]">
                    + Form Produk Baru Toko Ritel Distrik
                  </h4>

                  <div className="space-y-2.5">
                    <div>
                      <label className="text-xs font-bold text-[#0f172a] block mb-1">
                        Nama Barang / Produk Ritel
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Contoh: Oli Mesin MPX2 800ml / Ayam Potong Segar 1 Ekor"
                        value={districtItemForm.name}
                        onChange={(e) =>
                          setDistrictItemForm((s) => ({ ...s, name: e.target.value }))
                        }
                        className="w-full h-9 px-3 rounded-lg border border-[#cbd5e1] bg-white text-sm"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-xs font-bold text-[#0f172a] block mb-1">
                          Unit Toko Keluarga
                        </label>
                        <select
                          value={districtItemForm.category}
                          onChange={(e) =>
                            setDistrictItemForm((s) => ({ ...s, category: e.target.value }))
                          }
                          className="w-full h-9 px-2.5 rounded-lg border border-[#cbd5e1] bg-white text-sm font-semibold"
                        >
                          <option value="Toko Perkakas">Toko Perkakas</option>
                          <option value="Ayam & Telur">Ayam Potong &amp; Telur</option>
                          <option value="Air Isi Ulang">Air Isi Ulang</option>
                          <option value="Toko Bahan Bangunan">Toko Bahan Bangunan</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-xs font-bold text-[#0f172a] block mb-1">
                          Harga (Rp)
                        </label>
                        <input
                          type="number"
                          min="1000"
                          step="1000"
                          value={districtItemForm.price}
                          onChange={(e) =>
                            setDistrictItemForm((s) => ({ ...s, price: e.target.value }))
                          }
                          className="w-full h-9 px-3 rounded-lg border border-[#cbd5e1] bg-white text-sm font-mono-tabular"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-[#0f172a] block mb-1">
                        Label Layanan Pemuatan
                      </label>
                      <input
                        type="text"
                        value={districtItemForm.badge}
                        onChange={(e) =>
                          setDistrictItemForm((s) => ({ ...s, badge: e.target.value }))
                        }
                        className="w-full h-9 px-3 rounded-lg border border-[#cbd5e1] bg-white text-sm"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-[#0f172a] block mb-1">
                        Deskripsi Barang
                      </label>
                      <input
                        type="text"
                        placeholder="Contoh: Disiapkan staf & langsung dimuat ke bagasi/kendaraan"
                        value={districtItemForm.desc}
                        onChange={(e) =>
                          setDistrictItemForm((s) => ({ ...s, desc: e.target.value }))
                        }
                        className="w-full h-9 px-3 rounded-lg border border-[#cbd5e1] bg-white text-sm"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full h-9 rounded-lg bg-[#059669] hover:bg-[#047857] text-white font-extrabold text-xs cursor-pointer"
                    >
                      Simpan ke Katalog Ritel Distrik
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-2">
                {db.catalogItems
                  .filter((i) => i.group === 'district')
                  .map((item) => (
                    <div
                      key={item.id}
                      className="p-3 rounded-xl bg-[#f8fafc] border border-[#e2e8f0] flex items-center justify-between gap-2"
                    >
                      <div>
                        <span className="text-[11px] font-extrabold text-[#1e40af] bg-[#dbeafe] px-2 py-0.5 rounded-full">
                          {item.category} • {item.badge}
                        </span>
                        <div className="text-sm font-extrabold text-[#0f172a] mt-1">
                          {item.name}
                        </div>
                        <div className="font-mono-tabular text-xs font-bold text-[#475569]">
                          {formatRupiah(item.price)}
                        </div>
                      </div>
                      {isReadOnly ? (
                        <span
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-extrabold border ${
                            item.available !== false
                              ? 'bg-[#ecfdf5] text-[#059669] border-[#6ee7b7]'
                              : 'bg-[#fee2e2] text-[#dc2626] border-[#fca5a5]'
                          }`}
                        >
                          {item.available !== false ? 'Stok Siap' : 'Stok Habis'}
                        </span>
                      ) : (
                      <button
                        type="button"
                        onClick={() => toggleCatalogItemAvailability(item.id)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-extrabold border cursor-pointer ${
                          item.available !== false
                            ? 'bg-[#ecfdf5] text-[#059669] border-[#6ee7b7]'
                            : 'bg-[#fee2e2] text-[#dc2626] border-[#fca5a5]'
                        }`}
                      >
                        {item.available !== false ? 'Stok Siap' : 'Stok Habis'}
                      </button>
                      )}
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          ROLE 5: MANAJER KAWASAN (LAPORAN KEUANGAN, KINERJA MITRA & ANTREAN)
         ===================================================================== */}
      {effectiveRole === 'ALL' && (
        <ExecutiveReportView
          db={db}
          logisticsTickets={logisticsTickets}
          workshopTickets={workshopTickets}
          culinaryOrders={culinaryOrders}
          districtOrders={districtOrders}
          renderTicketCard={renderTicketCard}
          renderOrderCard={renderOrderCard}
          formatRupiah={formatRupiah}
        />
      )}
    </div>
  );
}
