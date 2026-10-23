import React, { useState, useEffect } from 'react';
import {
  Truck,
  Motorcycle,
  MapPin,
  Clock,
  CheckCircle,
  BellRinging,
  ForkKnife,
  OrangeSlice,
  Toolbox,
  Plus,
  Minus,
  HandWaving,
  QrCode,
  Money,
  Check,
  ShoppingBag,
  ArrowRight,
  House,
  Wrench,
  Storefront,
  Receipt,
  CaretRight,
  ArrowLeft,
  Bus,
  Drop,
  Egg,
  Wall,
  Package
} from '@phosphor-icons/react';
import { useLadju } from '../context/LadjuContext';

function formatRupiah(amount) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
}

const CULINARY_STAGE_CONFIG = [
  { key: 'RECEIVED', label: 'Diterima Dapur', shortLabel: 'Diterima' },
  { key: 'COOKING', label: 'Dimasak di Dapoerku', shortLabel: 'Dimasak' },
  { key: 'DELIVERING', label: 'Diantar ke Kursi Anda', shortLabel: 'Diantar' },
  { key: 'COMPLETED', label: 'Selesai Disajikan', shortLabel: 'Selesai' }
];

const DISTRICT_STAGE_CONFIG = [
  { key: 'RECEIVED', label: 'Diterima Gudang/Toko', shortLabel: 'Diterima' },
  { key: 'COOKING', label: 'Barang Disiapkan & Dikemas', shortLabel: 'Dikemas' },
  { key: 'DELIVERING', label: 'Dimuat ke Kendaraan Anda', shortLabel: 'Dimuat' },
  { key: 'COMPLETED', label: 'Selesai Dimuat', shortLabel: 'Selesai' }
];

const DISTRICT_ECOSYSTEM_UNITS = [
  {
    name: 'Garasi Bus & Logistik',
    icon: Bus,
    target: 'LOGISTICS',
    personaType: 'logistics',
    color: 'text-[#1d4ed8] bg-[#eff6ff]'
  },
  {
    name: 'Bengkel Motor',
    icon: Wrench,
    target: 'WORKSHOP',
    personaType: 'vehicle_owner',
    color: 'text-[#1d4ed8] bg-[#eff6ff]'
  },
  {
    name: 'Toko Bahan Bangunan',
    icon: Wall,
    target: 'DISTRICT',
    filter: 'Toko Bahan Bangunan',
    color: 'text-[#0f172a] bg-[#f1f5f9]'
  },
  {
    name: 'Toko Perkakas',
    icon: Toolbox,
    target: 'DISTRICT',
    filter: 'Toko Perkakas',
    color: 'text-[#0f172a] bg-[#f1f5f9]'
  },
  {
    name: 'Depot Dapoerku',
    icon: ForkKnife,
    target: 'CULINARY',
    filter: 'Dapoerku',
    color: 'text-[#d97706] bg-[#fffbeb]'
  },
  {
    name: 'Jus Buah Segar',
    icon: OrangeSlice,
    target: 'CULINARY',
    filter: 'Jus Buah',
    color: 'text-[#059669] bg-[#ecfdf5]'
  },
  {
    name: 'Ayam & Telur',
    icon: Egg,
    target: 'DISTRICT',
    filter: 'Ayam & Telur',
    color: 'text-[#d97706] bg-[#fffbeb]'
  },
  {
    name: 'Air Isi Ulang',
    icon: Drop,
    target: 'DISTRICT',
    filter: 'Air Isi Ulang',
    color: 'text-[#1d4ed8] bg-[#eff6ff]'
  }
];

export default function CustomerView({ isEmbeddedStage = false }) {
  const {
    db,
    selectedTicket,
    selectedTicketId,
    setSelectedTicketId,
    customerSection,
    setCustomerSection,
    lastSyncEvent,
    acknowledgeMechanicCall,
    requestStaffAssistance,
    placeCustomerOrder
  } = useLadju();

  const [culinaryFilter, setCulinaryFilter] = useState('ALL');
  const [districtFilter, setDistrictFilter] = useState('ALL');
  const [cart, setCart] = useState({});
  const [paymentMethod, setPaymentMethod] = useState('TUNAI (Bayar di Kursi)');
  const [orderSuccessToast, setOrderSuccessToast] = useState(null);
  const [highlightCard, setHighlightCard] = useState(false);

  // Sync default payment method with persona preference (Pak Anton -> Tunai, Mbak Sari -> QRIS)
  useEffect(() => {
    if (!selectedTicket) return;
    if (selectedTicket.personaType === 'vehicle_owner') {
      setPaymentMethod('QRIS / E-Wallet Instan');
    } else {
      setPaymentMethod('TUNAI (Bayar di Kursi)');
    }
  }, [selectedTicket?.ticketId, selectedTicket?.personaType]);

  // Trigger visual pulse when cross-POV update targets this customer
  useEffect(() => {
    if (!lastSyncEvent || lastSyncEvent.id === 'init') return;
    setHighlightCard(true);
    const timer = setTimeout(() => setHighlightCard(false), 900);
    return () => clearTimeout(timer);
  }, [lastSyncEvent]);

  if (!selectedTicket) return null;

  const customerOrders = db.fnbOrders.filter(
    (order) => order.ticketId === selectedTicket.ticketId
  );

  const culinaryItems = db.catalogItems.filter((item) => {
    if (item.group !== 'culinary') return false;
    if (culinaryFilter === 'ALL') return true;
    return item.category === culinaryFilter;
  });

  const districtItems = db.catalogItems.filter((item) => {
    if (item.group !== 'district') return false;
    if (districtFilter === 'ALL') return true;
    return item.category === districtFilter;
  });

  const addToCart = (item) => {
    if (item.available === false) return;
    setCart((prev) => ({
      ...prev,
      [item.id]: (prev[item.id] || 0) + 1
    }));
  };

  const removeFromCart = (item) => {
    setCart((prev) => {
      const current = prev[item.id] || 0;
      if (current <= 1) {
        const copy = { ...prev };
        delete copy[item.id];
        return copy;
      }
      return { ...prev, [item.id]: current - 1 };
    });
  };

  const cartItems = Object.entries(cart)
    .map(([id, qty]) => {
      const product = db.catalogItems.find((i) => i.id === id);
      return product && product.available !== false ? { ...product, qty } : null;
    })
    .filter(Boolean);

  const cartTotalQty = cartItems.reduce((sum, i) => sum + i.qty, 0);
  const cartTotalPrice = cartItems.reduce((sum, i) => sum + i.price * i.qty, 0);

  const handleCheckout = () => {
    if (cartItems.length === 0) return;
    const newOrderId = placeCustomerOrder({
      ticketId: selectedTicket.ticketId,
      items: cartItems,
      paymentMethod
    });
    setCart({});
    setCustomerSection('ORDERS');
    setOrderSuccessToast(
      `Pesanan ${newOrderId} berhasil dikirim ke unit terkait!`
    );
    setTimeout(() => setOrderSuccessToast(null), 5000);
  };

  // Semantic ticket status styling (Blue, Amber, Emerald, Crimson)
  const getTicketStatusMeta = () => {
    if (selectedTicket.needConfirmation) {
      return {
        badgeBg: 'bg-[#fee2e2] text-[#dc2626] border-[#fca5a5]',
        accentBar: 'bg-[#dc2626]',
        label: 'Butuh Konfirmasi'
      };
    }
    if (
      selectedTicket.status === 'COMPLETED' ||
      selectedTicket.stepIndex === selectedTicket.steps.length - 1
    ) {
      return {
        badgeBg: 'bg-[#d1fae5] text-[#059669] border-[#6ee7b7]',
        accentBar: 'bg-[#059669]',
        label: 'Selesai Dikerjakan'
      };
    }
    if (selectedTicket.stepIndex === 0 || selectedTicket.status === 'WAITING') {
      return {
        badgeBg: 'bg-[#dbeafe] text-[#1d4ed8] border-[#93c5fd]',
        accentBar: 'bg-[#1d4ed8]',
        label: 'Menunggu Antrean'
      };
    }
    return {
      badgeBg: 'bg-[#fef3c7] text-[#b45309] border-[#fcd34d]',
      accentBar: 'bg-[#d97706]',
      label: 'Sedang Dikerjakan'
    };
  };

  const statusMeta = getTicketStatusMeta();

  const renderCatalogCard = (item) => {
    const qtyInCart = cart[item.id] || 0;
    const isCulinary = item.group === 'culinary';
    const isOut = item.available === false;

    return (
      <div
        key={item.id}
        className={`rounded-2xl border p-3.5 transition-all ${
          isOut
            ? 'bg-[#f1f5f9] border-[#cbd5e1] opacity-65'
            : qtyInCart > 0
            ? 'bg-[#eff6ff]/70 border-2 border-[#1d4ed8]'
            : 'bg-white border-[#cbd5e1]'
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1 text-xs font-extrabold px-2.5 py-1 rounded-full ${
              item.category === 'Dapoerku'
                ? 'bg-[#fef3c7] text-[#b45309]'
                : item.category === 'Jus Buah'
                ? 'bg-[#d1fae5] text-[#047857]'
                : 'bg-[#dbeafe] text-[#1e40af]'
            }`}
          >
            {item.category} • {item.badge}
          </span>

          <span className="font-mono-tabular text-xs font-semibold text-[#475569] flex items-center gap-1">
            <Clock size={14} weight="bold" />
            {item.prepTime}
          </span>
        </div>

        <div className="mt-2">
          <h3 className="text-lg font-extrabold text-[#0f172a] leading-snug">
            {item.name}
          </h3>
          <p className="text-base text-[#475569] mt-1 leading-relaxed">{item.desc}</p>
        </div>

        <div className="mt-3.5 flex items-center justify-between gap-3">
          <div>
            <span className="font-mono-tabular text-lg font-extrabold text-[#0f172a] block">
              {formatRupiah(item.price)}
            </span>
            <span className="text-xs font-semibold text-[#475569]">
              {isCulinary ? 'Diantar ke kursi tunggu' : 'Dimuat ke kendaraan Anda'}
            </span>
          </div>

          {isOut ? (
            <span className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#e2e8f0] text-[#475569] font-extrabold text-sm flex items-center">
              Stok Habis
            </span>
          ) : qtyInCart === 0 ? (
            <button
              type="button"
              onClick={() => addToCart(item)}
              className="min-h-[48px] px-4 py-2.5 rounded-xl bg-[#1d4ed8] hover:bg-[#1e40af] text-white font-extrabold text-base flex items-center gap-2 transition-transform active:scale-[0.98] cursor-pointer"
            >
              <Plus size={18} weight="bold" />
              <span>Pesan</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 bg-white border-2 border-[#1d4ed8] rounded-xl p-1">
              <button
                type="button"
                aria-label={`Kurangi ${item.name}`}
                onClick={() => removeFromCart(item)}
                className="w-10 h-10 rounded-lg bg-[#f1f5f9] hover:bg-[#e2e8f0] text-[#0f172a] flex items-center justify-center font-bold cursor-pointer"
              >
                <Minus size={18} weight="bold" />
              </button>
              <span className="font-mono-tabular text-base font-extrabold px-2 text-[#0f172a]">
                {qtyInCart}
              </span>
              <button
                type="button"
                aria-label={`Tambah ${item.name}`}
                onClick={() => addToCart(item)}
                className="w-10 h-10 rounded-lg bg-[#1d4ed8] text-white flex items-center justify-center font-bold cursor-pointer"
              >
                <Plus size={18} weight="bold" />
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div
      className={`w-full flex flex-col min-h-[720px] ${
        isEmbeddedStage
          ? 'max-w-full'
          : 'max-w-[430px] mx-auto sm:my-6 sm:rounded-3xl sm:border sm:border-[#cbd5e1] sm:shadow-lg overflow-hidden'
      } bg-[#f8fafc] text-[#0f172a] relative`}
    >
      {/* 1. Top Header & Quick Persona Switcher + Quick Pesanan Access */}
      <div className="bg-[#0f172a] text-white px-4 pt-4 pb-3.5 shrink-0">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div>
            <h1 className="text-lg font-extrabold tracking-tight leading-snug">
              Portal Kawasan Ladju Hub
            </h1>
            <p className="text-xs sm:text-sm text-[#cbd5e1]">
              Akses mandiri seluruh fasilitas kawasan
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCustomerSection('ORDERS')}
            title="Buka Keranjang & Status Pesanan"
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-extrabold transition-all cursor-pointer ${
              customerSection === 'ORDERS'
                ? 'bg-[#10b981] text-white border-[#34d399]'
                : 'bg-[#1e293b] text-[#93c5fd] border-[#334155] hover:bg-[#334155]'
            }`}
          >
            <Receipt size={16} weight="bold" />
            <span>Pesanan</span>
            {(cartTotalQty > 0 || customerOrders.length > 0) && (
              <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#d97706] text-white font-mono-tabular text-[10px] flex items-center justify-center font-bold">
                {cartTotalQty || customerOrders.length}
              </span>
            )}
          </button>
        </div>

        {/* Persona Switcher */}
        <div role="tablist" aria-label="Pilih Simulasi Pelanggan" className="grid grid-cols-2 gap-2">
          {db.activeTickets.map((ticket) => {
            const isSelected = ticket.ticketId === selectedTicketId;
            const isLogistics = ticket.personaType === 'logistics';
            return (
              <button
                key={ticket.ticketId}
                role="tab"
                aria-selected={isSelected}
                type="button"
                onClick={() => setSelectedTicketId(ticket.ticketId)}
                className={`min-h-[50px] px-3 py-2 rounded-xl text-left transition-all flex items-center gap-2.5 cursor-pointer border ${
                  isSelected
                    ? 'bg-[#1d4ed8] text-white border-[#60a5fa]'
                    : 'bg-[#1e293b] text-[#cbd5e1] border-[#334155] hover:bg-[#334155]'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                    isSelected ? 'bg-white/20 text-white' : 'bg-[#0f172a] text-[#94a3b8]'
                  }`}
                >
                  {isLogistics ? (
                    <Truck size={18} weight="bold" />
                  ) : (
                    <Motorcycle size={18} weight="bold" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-bold text-sm truncate leading-tight">
                    {ticket.customerName}
                  </div>
                  <div
                    className={`text-[11px] truncate font-medium ${
                      isSelected ? 'text-[#dbeafe]' : 'text-[#94a3b8]'
                    }`}
                  >
                    {isLogistics ? 'Logistik & Bongkar Muat' : 'Servis Bengkel Motor'}
                  </div>
                </div>
                {ticket.needConfirmation && (
                  <span className="w-2.5 h-2.5 rounded-full bg-[#ef4444] animate-ping shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Persistent Mini Vehicle Status Strip when outside WORKSHOP / LOGISTICS tab */}
      {customerSection !== 'WORKSHOP' && customerSection !== 'LOGISTICS' && customerSection !== 'SERVICE' && (
        <button
          type="button"
          onClick={() => {
            if (selectedTicket.personaType === 'logistics') {
              setCustomerSection('LOGISTICS');
            } else {
              setCustomerSection('WORKSHOP');
            }
          }}
          className={`w-full px-4 py-2.5 bg-[#1e293b] hover:bg-[#334155] text-white border-b border-[#334155] flex items-center justify-between gap-2 text-left transition-colors cursor-pointer ${
            highlightCard ? 'ring-2 ring-[#f59e0b]' : ''
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-2.5 h-2.5 rounded-full bg-[#f59e0b] shrink-0 animate-pulse" />
            <span className="font-mono-tabular text-xs font-extrabold bg-[#0f172a] px-2 py-0.5 rounded">
              {selectedTicket.vehicleNo.split('(')[0].trim()}
            </span>
            <span className="text-xs font-bold text-[#e2e8f0] truncate">
              {selectedTicket.personaType === 'logistics' ? 'Logistik' : 'Bengkel'}: {selectedTicket.steps[selectedTicket.stepIndex]}
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="font-mono-tabular text-xs font-extrabold text-[#fde68a]">
              ±{selectedTicket.estimatedMinutesLeft} mnt
            </span>
            <CaretRight size={14} weight="bold" className="text-[#94a3b8]" />
          </div>
        </button>
      )}

      {/* Main Body Content Per Domain */}
      <div className="flex-1 px-4 pt-4 pb-28 space-y-4">
        {/* Global Urgent Mechanic / Logistics Call Alert Banner */}
        {selectedTicket.needConfirmation && (
          <div
            role="alert"
            className="bg-[#dc2626] text-white rounded-2xl p-4 border-2 border-[#fecaca] animate-sync-crimson"
          >
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-xl bg-white/20 flex items-center justify-center shrink-0 mt-0.5">
                <BellRinging size={24} weight="bold" />
              </div>
              <div className="flex-1">
                <h2 className="text-base font-extrabold leading-snug">
                  {selectedTicket.personaType === 'logistics'
                    ? 'Panggilan Petugas Dermaga / Surat Jalan!'
                    : 'Panggilan Mekanik Bengkel Motor!'}
                </h2>
                <p className="text-base font-medium text-white/95 mt-1 leading-relaxed">
                  {selectedTicket.confirmationNote}
                </p>
                <button
                  type="button"
                  onClick={() => acknowledgeMechanicCall(selectedTicket.ticketId)}
                  className="mt-3 w-full min-h-[48px] bg-white text-[#dc2626] hover:bg-[#fef2f2] font-extrabold text-base rounded-xl px-4 py-2.5 flex items-center justify-center gap-2 transition-transform active:scale-[0.99] cursor-pointer"
                >
                  <CheckCircle size={20} weight="bold" />
                  <span>
                    {selectedTicket.personaType === 'logistics'
                      ? 'Saya Menuju Loket Surat Jalan'
                      : 'Saya Menuju ke Mekanik'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Order Success Toast */}
        {orderSuccessToast && (
          <div
            role="status"
            className="bg-[#059669] text-white rounded-2xl p-4 flex items-center gap-3"
          >
            <CheckCircle size={24} weight="bold" className="shrink-0" />
            <p className="text-base font-bold leading-snug">{orderSuccessToast}</p>
          </div>
        )}

        {/* ============================================================
            DOMAIN 1: BERANDA KAWASAN LADJU (LANDING PORTAL)
           ============================================================ */}
        {customerSection === 'HOME' && (
          <div className="space-y-4">
            {/* Customer Welcome & Locked Waiting Spot Card */}
            <div className="bg-white rounded-2xl border border-[#cbd5e1] p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-xl font-extrabold text-[#0f172a]">
                    Halo, {selectedTicket.customerName}
                  </h2>
                  <p className="text-base text-[#475569] font-medium">
                    {selectedTicket.personaLabel}
                  </p>
                </div>
                <span
                  className={`text-xs font-extrabold px-2.5 py-1 rounded-full border ${statusMeta.badgeBg}`}
                >
                  {statusMeta.label}
                </span>
              </div>

              <div className="mt-3 bg-[#eff6ff] border border-[#bfdbfe] rounded-xl px-3.5 py-2.5 flex items-center gap-2.5">
                <MapPin size={20} weight="bold" className="text-[#1d4ed8] shrink-0" />
                <div className="text-sm sm:text-base">
                  <span className="text-[#1e40af] font-semibold">Titik Tunggu Anda: </span>
                  <strong className="text-[#0f172a] font-extrabold">
                    {selectedTicket.waitingSpot}
                  </strong>
                </div>
              </div>
            </div>

            {/* Primary Portal Doors (4 Fasilitas Utama + Pesanan) */}
            <div className="space-y-3">
              <h3 className="text-base font-extrabold text-[#0f172a]">
                Fasilitas &amp; Layanan Kawasan Ladju
              </h3>

              {/* Door 1: Bengkel Motor */}
              <button
                type="button"
                onClick={() => {
                  const wsTicket = db.activeTickets.find((t) => t.personaType === 'vehicle_owner');
                  if (wsTicket) setSelectedTicketId(wsTicket.ticketId);
                  setCustomerSection('WORKSHOP');
                }}
                className="w-full text-left bg-white hover:bg-[#eff6ff]/60 rounded-2xl border-2 border-[#1d4ed8] p-4 transition-all active:scale-[0.99] cursor-pointer"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="w-12 h-12 rounded-xl bg-[#1d4ed8] text-white flex items-center justify-center shrink-0">
                    <Wrench size={26} weight="bold" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-lg font-extrabold text-[#0f172a]">
                        Bengkel Motor
                      </span>
                      <CaretRight size={20} weight="bold" className="text-[#1d4ed8] shrink-0" />
                    </div>
                    <p className="text-base text-[#475569] mt-0.5 leading-snug">
                      Servis berkala CVT, ganti oli mesin, kampas rem &amp; perawatan pit mekanik.
                    </p>
                    <div className="mt-2.5 inline-flex items-center gap-2 text-xs font-bold text-[#1e40af] bg-[#eff6ff] px-2.5 py-1 rounded-full">
                      <span>Pantau live antrean &amp; panggil mekanik</span>
                    </div>
                  </div>
                </div>
              </button>

              {/* Door 2: Logistik & Bongkar Muat */}
              <button
                type="button"
                onClick={() => {
                  const logTicket = db.activeTickets.find((t) => t.personaType === 'logistics');
                  if (logTicket) setSelectedTicketId(logTicket.ticketId);
                  setCustomerSection('LOGISTICS');
                }}
                className="w-full text-left bg-white hover:bg-[#eff6ff]/60 rounded-2xl border-2 border-[#0f172a] p-4 transition-all active:scale-[0.99] cursor-pointer"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="w-12 h-12 rounded-xl bg-[#0f172a] text-white flex items-center justify-center shrink-0">
                    <Truck size={26} weight="bold" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-lg font-extrabold text-[#0f172a]">
                        Dermaga Logistik (Bongkar Muat)
                      </span>
                      <CaretRight size={20} weight="bold" className="text-[#0f172a] shrink-0" />
                    </div>
                    <p className="text-base text-[#475569] mt-0.5 leading-snug">
                      Dermaga Toko Bahan Bangunan: bongkar muat semen, besi beton &amp; cek Surat Jalan (DO).
                    </p>
                    <div className="mt-2.5 inline-flex items-center gap-2 text-xs font-bold text-[#334155] bg-[#f1f5f9] px-2.5 py-1 rounded-full">
                      <span>Pantau tahapan dermaga &amp; koordinasi loket</span>
                    </div>
                  </div>
                </div>
              </button>

              {/* Door 3: Dapoerku & Jus Buah */}
              <button
                type="button"
                onClick={() => {
                  setCulinaryFilter('ALL');
                  setCustomerSection('CULINARY');
                }}
                className="w-full text-left bg-white hover:bg-[#fffbeb]/40 rounded-2xl border border-[#cbd5e1] hover:border-[#d97706] p-4 transition-all active:scale-[0.99] cursor-pointer"
              >
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 rounded-xl bg-[#d97706] text-white flex items-center justify-center shrink-0">
                    <ForkKnife size={26} weight="bold" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-lg font-extrabold text-[#0f172a]">
                        Dapoerku &amp; Jus Buah
                      </span>
                      <CaretRight size={20} weight="bold" className="text-[#d97706] shrink-0" />
                    </div>
                    <p className="text-base text-[#475569] mt-0.5 leading-snug">
                      Pesan makan siang hangat &amp; jus segar, diantar langsung ke{' '}
                      <strong className="text-[#0f172a]">{selectedTicket.waitingSpot}</strong>.
                    </p>
                    <div className="mt-2 inline-flex items-center gap-2 text-xs font-extrabold text-[#b45309] bg-[#fef3c7] px-2.5 py-1 rounded-full">
                      <span>Terhubung langsung ke Dapur Dapoerku</span>
                    </div>
                  </div>
                </div>
              </button>

              {/* Door 4: Toko Ritel & Bahan Bangunan */}
              <button
                type="button"
                onClick={() => {
                  setDistrictFilter('ALL');
                  setCustomerSection('DISTRICT');
                }}
                className="w-full text-left bg-white hover:bg-[#ecfdf5]/40 rounded-2xl border border-[#cbd5e1] hover:border-[#059669] p-4 transition-all active:scale-[0.99] cursor-pointer"
              >
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 rounded-xl bg-[#059669] text-white flex items-center justify-center shrink-0">
                    <Storefront size={26} weight="bold" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-lg font-extrabold text-[#0f172a]">
                        Toko Ritel &amp; Bahan Bangunan
                      </span>
                      <CaretRight size={20} weight="bold" className="text-[#059669] shrink-0" />
                    </div>
                    <p className="text-base text-[#475569] mt-0.5 leading-snug">
                      Belanja Toko Perkakas, Toko Bahan Bangunan, Ayam &amp; Telur, serta Air Isi Ulang.
                    </p>
                    <div className="mt-2 inline-flex items-center gap-2 text-xs font-extrabold text-[#047857] bg-[#d1fae5] px-2.5 py-1 rounded-full">
                      <span>Barang langsung dimuat ke kendaraan saat selesai</span>
                    </div>
                  </div>
                </div>
              </button>
            </div>

            {/* 8 Family Business Units Directory Grid */}
            <div className="bg-white rounded-2xl border border-[#cbd5e1] p-4">
              <h3 className="text-base font-extrabold text-[#0f172a] mb-1">
                8 Unit Bisnis Keluarga Ladju
              </h3>
              <p className="text-sm text-[#475569] mb-3">
                Ketuk unit bisnis untuk langsung membuka layanannya:
              </p>
              <div className="grid grid-cols-2 gap-2">
                {DISTRICT_ECOSYSTEM_UNITS.map((unit) => {
                  const IconComp = unit.icon;
                  return (
                    <button
                      key={unit.name}
                      type="button"
                      onClick={() => {
                        if (unit.personaType) {
                          const targetTicket = db.activeTickets.find(
                            (t) => t.personaType === unit.personaType
                          );
                          if (targetTicket) setSelectedTicketId(targetTicket.ticketId);
                        }
                        if (unit.target === 'CULINARY' && unit.filter) {
                          setCulinaryFilter(unit.filter);
                        }
                        if (unit.target === 'DISTRICT' && unit.filter) {
                          setDistrictFilter(unit.filter);
                        }
                        setCustomerSection(unit.target);
                      }}
                      className="min-h-[48px] p-2.5 rounded-xl border border-[#e2e8f0] hover:border-[#94a3b8] bg-[#f8fafc] flex items-center gap-2.5 text-left transition-colors cursor-pointer"
                    >
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${unit.color}`}
                      >
                        <IconComp size={18} weight="bold" />
                      </div>
                      <span className="text-xs sm:text-sm font-bold text-[#0f172a] leading-tight">
                        {unit.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ============================================================
            DOMAIN 2: RANAH BENGKEL MOTOR (MANDIRI & TERPISAH)
           ============================================================ */}
        {(customerSection === 'WORKSHOP' || (customerSection === 'SERVICE' && selectedTicket.personaType === 'vehicle_owner')) && (() => {
          const workshopTicket =
            db.activeTickets.find((t) => t.personaType === 'vehicle_owner') || selectedTicket;

          return (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setCustomerSection('HOME')}
                  className="min-h-[44px] px-3 py-2 rounded-xl bg-white border border-[#cbd5e1] text-sm font-bold text-[#0f172a] flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft size={16} weight="bold" />
                  <span>Ke Beranda</span>
                </button>
                <span className="text-xs font-extrabold text-[#1d4ed8] bg-[#dbeafe] px-3 py-1 rounded-full flex items-center gap-1.5">
                  <Wrench size={14} weight="bold" />
                  <span>Bengkel Motor Ladju</span>
                </span>
              </div>

              <section
                aria-label="Status Servis Bengkel Motor"
                className={`bg-white rounded-2xl border border-[#cbd5e1] overflow-hidden transition-all ${
                  highlightCard ? 'animate-sync-amber ring-2 ring-[#d97706]' : ''
                }`}
              >
                <div className={`h-2 w-full ${statusMeta.accentBar}`} />

                <div className="p-4">
                  {/* License Plate + Status Pill */}
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="inline-flex items-center gap-2 bg-[#0f172a] text-white font-mono-tabular text-sm font-bold px-3 py-1.5 rounded-lg border-2 border-[#334155]">
                      <Motorcycle size={16} weight="bold" className="text-[#60a5fa]" />
                      <span>{workshopTicket.vehicleNo}</span>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1.5 text-sm font-bold px-3 py-1 rounded-full border ${statusMeta.badgeBg}`}
                    >
                      <span className="w-2 h-2 rounded-full bg-current" />
                      {statusMeta.label}
                    </span>
                  </div>

                  {/* Customer, Service Unit & Work Detail */}
                  <div className="mt-3">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-lg font-extrabold text-[#0f172a] leading-snug">
                        {workshopTicket.customerName} • {workshopTicket.serviceUnit}
                      </h2>
                      <span className="font-mono-tabular text-xs font-bold text-[#475569] bg-[#f1f5f9] px-2.5 py-1 rounded-md">
                        #{workshopTicket.ticketId}
                      </span>
                    </div>
                    {workshopTicket.cargoDetail && (
                      <p className="text-base font-bold text-[#334155] mt-1">
                        Pekerjaan Mekanik: {workshopTicket.cargoDetail}
                      </p>
                    )}
                    <div className="mt-2.5 flex items-center gap-2 text-base font-semibold text-[#1e40af] bg-[#eff6ff] border border-[#bfdbfe] rounded-xl px-3 py-2">
                      <MapPin size={20} weight="bold" className="shrink-0 text-[#1d4ed8]" />
                      <span>Titik Tunggu: {workshopTicket.waitingSpot}</span>
                    </div>
                  </div>

                  {/* Remaining Time Countdown Box */}
                  <div className="mt-3.5 bg-[#f8fafc] border border-[#e2e8f0] rounded-xl p-3.5 flex items-center justify-between gap-3">
                    <div>
                      <span className="text-sm font-semibold text-[#475569] block">
                        Estimasi Selesai Servis
                      </span>
                      <span className="text-xs font-medium text-[#64748b]">
                        Diperbarui pukul {workshopTicket.updatedAt}
                      </span>
                    </div>
                    <div className="text-right">
                      {workshopTicket.status === 'COMPLETED' ||
                      workshopTicket.stepIndex === workshopTicket.steps.length - 1 ? (
                        <span className="font-mono-tabular text-2xl font-extrabold text-[#059669]">
                          SELESAI
                        </span>
                      ) : (
                        <div className="flex items-baseline gap-1 justify-end">
                          <span className="font-mono-tabular text-2xl sm:text-3xl font-extrabold text-[#0f172a]">
                            ±{workshopTicket.estimatedMinutesLeft}
                          </span>
                          <span className="text-base font-bold text-[#475569]">Menit</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* 5-Stage Visual Stepper */}
                  <div className="mt-4">
                    <div className="flex items-center justify-between mb-2.5">
                      <span className="text-base font-extrabold text-[#0f172a]">
                        Tahapan Servis Bengkel ({workshopTicket.stepIndex + 1}/
                        {workshopTicket.steps.length})
                      </span>
                      <span className="font-mono-tabular text-sm font-bold text-[#d97706]">
                        {Math.round(
                          ((workshopTicket.stepIndex + 1) / workshopTicket.steps.length) * 100
                        )}
                        %
                      </span>
                    </div>

                    <ol className="space-y-2">
                      {workshopTicket.steps.map((stepName, idx) => {
                        const isDone =
                          idx < workshopTicket.stepIndex ||
                          workshopTicket.status === 'COMPLETED';
                        const isCurrent =
                          idx === workshopTicket.stepIndex &&
                          workshopTicket.status !== 'COMPLETED';

                        return (
                          <li
                            key={stepName}
                            className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl border text-base transition-all ${
                              isCurrent
                                ? 'bg-[#fffbeb] border-[#f59e0b] text-[#0f172a] font-extrabold'
                                : isDone
                                ? 'bg-[#f0fdf4] border-[#bbf7d0] text-[#065f46] font-semibold'
                                : 'bg-[#f8fafc] border-[#e2e8f0] text-[#64748b] font-medium'
                            }`}
                          >
                            <div
                              className={`w-7 h-7 rounded-full flex items-center justify-center font-mono-tabular text-sm font-bold shrink-0 ${
                                isCurrent
                                  ? 'bg-[#d97706] text-white'
                                  : isDone
                                  ? 'bg-[#059669] text-white'
                                  : 'bg-[#e2e8f0] text-[#475569]'
                              }`}
                            >
                              {isDone ? <Check size={16} weight="bold" /> : idx + 1}
                            </div>

                            <span className="flex-1 leading-snug">{stepName}</span>

                            {isCurrent && (
                              <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-[#fef3c7] text-[#b45309] border border-[#fcd34d]">
                                Sedang Dikerjakan
                              </span>
                            )}
                            {isDone && (
                              <span className="text-xs font-bold text-[#059669]">Selesai</span>
                            )}
                          </li>
                        );
                      })}
                    </ol>
                  </div>

                  {/* 1-Tap Staff Assistance Button */}
                  <div className="mt-4 pt-3 border-t border-[#e2e8f0]">
                    {workshopTicket.needAssistance ? (
                      <div className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-[#fef3c7] border border-[#f59e0b] text-[#92400e] text-base font-bold flex items-center justify-center gap-2">
                        <HandWaving size={20} weight="bold" />
                        <span>Mekanik sedang menuju ke {workshopTicket.waitingSpot}</span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          requestStaffAssistance(
                            workshopTicket.ticketId,
                            `${workshopTicket.customerName} memanggil mekanik ke ${workshopTicket.waitingSpot}`
                          )
                        }
                        className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-[#f1f5f9] hover:bg-[#e2e8f0] text-[#0f172a] border border-[#cbd5e1] text-base font-bold flex items-center justify-center gap-2 transition-colors active:scale-[0.99] cursor-pointer"
                      >
                        <HandWaving size={20} weight="bold" className="text-[#1d4ed8]" />
                        <span>Panggil Mekanik ke Ruang Tunggu</span>
                      </button>
                    )}
                  </div>
                </div>
              </section>

              {/* Cross-Sell Prompt While Waiting */}
              <div className="bg-[#fffbeb] border border-[#fcd34d] rounded-2xl p-4 flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-extrabold text-[#92400e]">
                    Menunggu servis motor ±{workshopTicket.estimatedMinutesLeft} menit?
                  </h3>
                  <p className="text-sm font-medium text-[#b45309] mt-0.5">
                    Pesan makan hangat Dapoerku &amp; Jus segar, diantar ke kursi ruang tunggu.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCustomerSection('CULINARY')}
                  className="min-h-[48px] px-4 py-2 rounded-xl bg-[#d97706] hover:bg-[#b45309] text-white font-extrabold text-sm shrink-0 cursor-pointer"
                >
                  Buka Dapoerku
                </button>
              </div>
            </div>
          );
        })()}

        {/* ============================================================
            DOMAIN 3: RANAH LOGISTIK & BONGKAR MUAT (MANDIRI & TERPISAH)
           ============================================================ */}
        {(customerSection === 'LOGISTICS' || (customerSection === 'SERVICE' && selectedTicket.personaType === 'logistics')) && (() => {
          const logisticsTicket =
            db.activeTickets.find((t) => t.personaType === 'logistics') || selectedTicket;

          return (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setCustomerSection('HOME')}
                  className="min-h-[44px] px-3 py-2 rounded-xl bg-white border border-[#cbd5e1] text-sm font-bold text-[#0f172a] flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft size={16} weight="bold" />
                  <span>Ke Beranda</span>
                </button>
                <span className="text-xs font-extrabold text-[#0f172a] bg-[#e2e8f0] px-3 py-1 rounded-full flex items-center gap-1.5">
                  <Truck size={14} weight="bold" />
                  <span>Dermaga Toko Bahan Bangunan</span>
                </span>
              </div>

              <section
                aria-label="Status Bongkar Muat Truk Logistik"
                className={`bg-white rounded-2xl border border-[#cbd5e1] overflow-hidden transition-all ${
                  highlightCard ? 'animate-sync-amber ring-2 ring-[#d97706]' : ''
                }`}
              >
                <div className={`h-2 w-full bg-[#0f172a]`} />

                <div className="p-4">
                  {/* License Plate + Status Pill */}
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="inline-flex items-center gap-2 bg-[#0f172a] text-white font-mono-tabular text-sm font-bold px-3 py-1.5 rounded-lg border-2 border-[#334155]">
                      <Truck size={16} weight="bold" className="text-[#34d399]" />
                      <span>{logisticsTicket.vehicleNo}</span>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1.5 text-sm font-bold px-3 py-1 rounded-full border ${statusMeta.badgeBg}`}
                    >
                      <span className="w-2 h-2 rounded-full bg-current" />
                      {statusMeta.label}
                    </span>
                  </div>

                  {/* Customer, Service Unit & Cargo Detail */}
                  <div className="mt-3">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-lg font-extrabold text-[#0f172a] leading-snug">
                        {logisticsTicket.customerName} • {logisticsTicket.serviceUnit}
                      </h2>
                      <span className="font-mono-tabular text-xs font-bold text-[#475569] bg-[#f1f5f9] px-2.5 py-1 rounded-md">
                        #{logisticsTicket.ticketId}
                      </span>
                    </div>
                    {logisticsTicket.cargoDetail && (
                      <p className="text-base font-bold text-[#334155] mt-1">
                        Rincian Muatan: {logisticsTicket.cargoDetail}
                      </p>
                    )}
                    <div className="mt-2.5 flex items-center gap-2 text-base font-semibold text-[#1e40af] bg-[#eff6ff] border border-[#bfdbfe] rounded-xl px-3 py-2">
                      <MapPin size={20} weight="bold" className="shrink-0 text-[#1d4ed8]" />
                      <span>Titik Tunggu Sopir: {logisticsTicket.waitingSpot}</span>
                    </div>
                  </div>

                  {/* Remaining Time Countdown Box */}
                  <div className="mt-3.5 bg-[#f8fafc] border border-[#e2e8f0] rounded-xl p-3.5 flex items-center justify-between gap-3">
                    <div>
                      <span className="text-sm font-semibold text-[#475569] block">
                        Estimasi Bongkar Muat Selesai
                      </span>
                      <span className="text-xs font-medium text-[#64748b]">
                        Diperbarui pukul {logisticsTicket.updatedAt}
                      </span>
                    </div>
                    <div className="text-right">
                      {logisticsTicket.status === 'COMPLETED' ||
                      logisticsTicket.stepIndex === logisticsTicket.steps.length - 1 ? (
                        <span className="font-mono-tabular text-2xl font-extrabold text-[#059669]">
                          SELESAI
                        </span>
                      ) : (
                        <div className="flex items-baseline gap-1 justify-end">
                          <span className="font-mono-tabular text-2xl sm:text-3xl font-extrabold text-[#0f172a]">
                            ±{logisticsTicket.estimatedMinutesLeft}
                          </span>
                          <span className="text-base font-bold text-[#475569]">Menit</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* 5-Stage Visual Stepper */}
                  <div className="mt-4">
                    <div className="flex items-center justify-between mb-2.5">
                      <span className="text-base font-extrabold text-[#0f172a]">
                        Tahapan Dermaga ({logisticsTicket.stepIndex + 1}/
                        {logisticsTicket.steps.length})
                      </span>
                      <span className="font-mono-tabular text-sm font-bold text-[#059669]">
                        {Math.round(
                          ((logisticsTicket.stepIndex + 1) / logisticsTicket.steps.length) * 100
                        )}
                        %
                      </span>
                    </div>

                    <ol className="space-y-2">
                      {logisticsTicket.steps.map((stepName, idx) => {
                        const isDone =
                          idx < logisticsTicket.stepIndex ||
                          logisticsTicket.status === 'COMPLETED';
                        const isCurrent =
                          idx === logisticsTicket.stepIndex &&
                          logisticsTicket.status !== 'COMPLETED';

                        return (
                          <li
                            key={stepName}
                            className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl border text-base transition-all ${
                              isCurrent
                                ? 'bg-[#fffbeb] border-[#f59e0b] text-[#0f172a] font-extrabold'
                                : isDone
                                ? 'bg-[#f0fdf4] border-[#bbf7d0] text-[#065f46] font-semibold'
                                : 'bg-[#f8fafc] border-[#e2e8f0] text-[#64748b] font-medium'
                            }`}
                          >
                            <div
                              className={`w-7 h-7 rounded-full flex items-center justify-center font-mono-tabular text-sm font-bold shrink-0 ${
                                isCurrent
                                  ? 'bg-[#0f172a] text-white'
                                  : isDone
                                  ? 'bg-[#059669] text-white'
                                  : 'bg-[#e2e8f0] text-[#475569]'
                              }`}
                            >
                              {isDone ? <Check size={16} weight="bold" /> : idx + 1}
                            </div>

                            <span className="flex-1 leading-snug">{stepName}</span>

                            {isCurrent && (
                              <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-[#fef3c7] text-[#b45309] border border-[#fcd34d]">
                                Proses Berjalan
                              </span>
                            )}
                            {isDone && (
                              <span className="text-xs font-bold text-[#059669]">Selesai</span>
                            )}
                          </li>
                        );
                      })}
                    </ol>
                  </div>

                  {/* 1-Tap Staff Assistance Button */}
                  <div className="mt-4 pt-3 border-t border-[#e2e8f0]">
                    {logisticsTicket.needAssistance ? (
                      <div className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-[#fef3c7] border border-[#f59e0b] text-[#92400e] text-base font-bold flex items-center justify-center gap-2">
                        <HandWaving size={20} weight="bold" />
                        <span>Petugas dermaga sedang menuju ke {logisticsTicket.waitingSpot}</span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          requestStaffAssistance(
                            logisticsTicket.ticketId,
                            `${logisticsTicket.customerName} memanggil petugas dermaga ke ${logisticsTicket.waitingSpot}`
                          )
                        }
                        className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-[#f1f5f9] hover:bg-[#e2e8f0] text-[#0f172a] border border-[#cbd5e1] text-base font-bold flex items-center justify-center gap-2 transition-colors active:scale-[0.99] cursor-pointer"
                      >
                        <HandWaving size={20} weight="bold" className="text-[#0f172a]" />
                        <span>Panggil Petugas Dermaga ke Kursi</span>
                      </button>
                    )}
                  </div>
                </div>
              </section>

              {/* Cross-Sell Prompt While Waiting */}
              <div className="bg-[#fffbeb] border border-[#fcd34d] rounded-2xl p-4 flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-extrabold text-[#92400e]">
                    Menunggu bongkar muat ±{logisticsTicket.estimatedMinutesLeft} menit?
                  </h3>
                  <p className="text-sm font-medium text-[#b45309] mt-0.5">
                    Pesan kopi atau makanan hangat Dapoerku, diantar ke kursi tunggu garasi.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCustomerSection('CULINARY')}
                  className="min-h-[48px] px-4 py-2 rounded-xl bg-[#d97706] hover:bg-[#b45309] text-white font-extrabold text-sm shrink-0 cursor-pointer"
                >
                  Buka Dapoerku
                </button>
              </div>
            </div>
          );
        })()}

        {/* ============================================================
            DOMAIN 3: RANAH KULINER "DAPOERKU" & JUS BUAH
           ============================================================ */}
        {customerSection === 'CULINARY' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setCustomerSection('HOME')}
                className="min-h-[44px] px-3 py-2 rounded-xl bg-white border border-[#cbd5e1] text-sm font-bold text-[#0f172a] flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft size={16} weight="bold" />
                <span>Ke Beranda</span>
              </button>
              <span className="text-xs font-extrabold text-[#b45309] bg-[#fef3c7] px-3 py-1 rounded-full">
                Depot Dapoerku &amp; Jus Buah
              </span>
            </div>

            <div className="bg-white rounded-2xl border border-[#cbd5e1] p-4">
              <h2 className="text-lg font-extrabold text-[#0f172a]">
                Menu Dapoerku &amp; Toko Jus Buah
              </h2>
              <p className="text-base text-[#475569] mt-0.5">
                Diantar hangat langsung ke{' '}
                <strong className="text-[#0f172a]">{selectedTicket.waitingSpot}</strong>.
              </p>

              <div className="mt-3 grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setCulinaryFilter('ALL')}
                  className={`min-h-[48px] px-2.5 py-2 rounded-xl text-sm font-bold border transition-all cursor-pointer ${
                    culinaryFilter === 'ALL'
                      ? 'bg-[#0f172a] text-white border-[#0f172a]'
                      : 'bg-[#f8fafc] text-[#334155] border-[#cbd5e1]'
                  }`}
                >
                  Semua ({db.catalogItems.filter((i) => i.group === 'culinary').length})
                </button>
                <button
                  type="button"
                  onClick={() => setCulinaryFilter('Dapoerku')}
                  className={`min-h-[48px] px-2.5 py-2 rounded-xl text-sm font-bold border flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    culinaryFilter === 'Dapoerku'
                      ? 'bg-[#d97706] text-white border-[#d97706]'
                      : 'bg-[#f8fafc] text-[#334155] border-[#cbd5e1]'
                  }`}
                >
                  <ForkKnife size={16} weight="bold" />
                  <span>Dapoerku</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCulinaryFilter('Jus Buah')}
                  className={`min-h-[48px] px-2.5 py-2 rounded-xl text-sm font-bold border flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    culinaryFilter === 'Jus Buah'
                      ? 'bg-[#059669] text-white border-[#059669]'
                      : 'bg-[#f8fafc] text-[#334155] border-[#cbd5e1]'
                  }`}
                >
                  <OrangeSlice size={16} weight="bold" />
                  <span>Jus Buah</span>
                </button>
              </div>
            </div>

            <div className="space-y-3">{culinaryItems.map(renderCatalogCard)}</div>
          </div>
        )}

        {/* ============================================================
            DOMAIN 4: RANAH BELANJA TOKO DISTRIK (PERKAKAS, TELUR, AIR, BANGUNAN)
           ============================================================ */}
        {customerSection === 'DISTRICT' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setCustomerSection('HOME')}
                className="min-h-[44px] px-3 py-2 rounded-xl bg-white border border-[#cbd5e1] text-sm font-bold text-[#0f172a] flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft size={16} weight="bold" />
                <span>Ke Beranda</span>
              </button>
              <span className="text-xs font-extrabold text-[#047857] bg-[#d1fae5] px-3 py-1 rounded-full">
                Toko Ritel &amp; Bahan Bangunan
              </span>
            </div>

            <div className="bg-white rounded-2xl border border-[#cbd5e1] p-4">
              <h2 className="text-lg font-extrabold text-[#0f172a]">
                Belanja Ritel &amp; Bahan Bangunan
              </h2>
              <p className="text-base text-[#475569] mt-0.5">
                Barang disiapkan staf &amp; langsung dimuat ke kendaraan{' '}
                <strong className="font-mono-tabular text-[#0f172a]">
                  {selectedTicket.vehicleNo}
                </strong>{' '}
                saat selesai.
              </p>

              <div className="mt-3 grid grid-cols-2 gap-2">
                {[
                  { key: 'ALL', label: 'Semua Toko' },
                  { key: 'Toko Perkakas', label: 'Toko Perkakas' },
                  { key: 'Toko Bahan Bangunan', label: 'Bahan Bangunan' },
                  { key: 'Ayam & Telur', label: 'Ayam & Telur' },
                  { key: 'Air Isi Ulang', label: 'Air Isi Ulang' }
                ].map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setDistrictFilter(tab.key)}
                    className={`min-h-[44px] px-3 py-2 rounded-xl text-sm font-bold border transition-all cursor-pointer ${
                      districtFilter === tab.key
                        ? 'bg-[#1d4ed8] text-white border-[#1d4ed8]'
                        : 'bg-[#f8fafc] text-[#334155] border-[#cbd5e1]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">{districtItems.map(renderCatalogCard)}</div>
          </div>
        )}

        {/* ============================================================
            DOMAIN 5: PESANAN AKTIF & CHECKOUT KERANJANG
           ============================================================ */}
        {customerSection === 'ORDERS' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setCustomerSection('HOME')}
                className="min-h-[44px] px-3 py-2 rounded-xl bg-white border border-[#cbd5e1] text-sm font-bold text-[#0f172a] flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft size={16} weight="bold" />
                <span>Ke Beranda</span>
              </button>
              <span className="text-xs font-extrabold text-[#1e40af] bg-[#dbeafe] px-3 py-1 rounded-full">
                Keranjang &amp; Live Tracker
              </span>
            </div>

            {/* Active Cart Checkout Block */}
            {cartItems.length > 0 && (
              <section
                aria-label="Ringkasan Pesanan & Pembayaran"
                className="bg-white rounded-2xl border-2 border-[#1d4ed8] p-4 space-y-4"
              >
                <div className="flex items-center justify-between border-b border-[#e2e8f0] pb-3">
                  <div className="flex items-center gap-2">
                    <ShoppingBag size={22} weight="bold" className="text-[#1d4ed8]" />
                    <h2 className="text-lg font-extrabold text-[#0f172a]">
                      Keranjang ({cartTotalQty} Item)
                    </h2>
                  </div>
                  <span className="font-mono-tabular text-lg font-extrabold text-[#1d4ed8]">
                    {formatRupiah(cartTotalPrice)}
                  </span>
                </div>

                <ul className="space-y-2">
                  {cartItems.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-2 bg-[#f8fafc] p-2.5 rounded-xl border border-[#e2e8f0]"
                    >
                      <div className="min-w-0 flex-1">
                        <span className="text-[11px] font-extrabold text-[#475569] block">
                          {item.group === 'district'
                            ? `${item.category} (Muat ke Kendaraan)`
                            : `${item.category} (Antar ke Kursi)`}
                        </span>
                        <div className="text-base font-extrabold text-[#0f172a] truncate">
                          {item.name}
                        </div>
                        <div className="font-mono-tabular text-sm font-bold text-[#475569]">
                          {formatRupiah(item.price)} x {item.qty}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => removeFromCart(item)}
                          className="w-9 h-9 rounded-lg bg-white border border-[#cbd5e1] flex items-center justify-center font-bold cursor-pointer"
                        >
                          <Minus size={16} weight="bold" />
                        </button>
                        <span className="font-mono-tabular text-sm font-extrabold px-1.5">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => addToCart(item)}
                          className="w-9 h-9 rounded-lg bg-[#1d4ed8] text-white flex items-center justify-center font-bold cursor-pointer"
                        >
                          <Plus size={16} weight="bold" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>

                {/* Locked Delivery Spot Notice */}
                <div className="bg-[#eff6ff] border border-[#bfdbfe] rounded-xl p-3 flex items-start gap-2.5">
                  <MapPin size={20} weight="bold" className="text-[#1d4ed8] shrink-0 mt-0.5" />
                  <div className="text-base">
                    <span className="font-bold text-[#1e40af] block">
                      Lokasi Antar Otomatis Terkunci:
                    </span>
                    <span className="font-extrabold text-[#0f172a]">
                      {selectedTicket.waitingSpot} ({selectedTicket.customerName})
                    </span>
                  </div>
                </div>

                {/* Payment Method Selection */}
                <div>
                  <span className="text-base font-extrabold text-[#0f172a] block mb-2">
                    Pilih Metode Pembayaran:
                  </span>
                  <div className="grid grid-cols-1 gap-2">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('TUNAI (Bayar di Kursi)')}
                      className={`min-h-[52px] px-3.5 py-2.5 rounded-xl border-2 text-left flex items-center justify-between gap-3 transition-all cursor-pointer ${
                        paymentMethod.startsWith('TUNAI')
                          ? 'bg-[#eff6ff] border-[#1d4ed8] text-[#0f172a]'
                          : 'bg-[#f8fafc] border-[#cbd5e1] text-[#334155]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Money size={24} weight="bold" className="text-[#059669] shrink-0" />
                        <div>
                          <div className="text-base font-extrabold">TUNAI saat Diantar</div>
                          <div className="text-xs font-medium text-[#475569]">
                            Bayar langsung ke petugas di kursi tunggu
                          </div>
                        </div>
                      </div>
                      <div
                        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                          paymentMethod.startsWith('TUNAI')
                            ? 'border-[#1d4ed8] bg-[#1d4ed8] text-white'
                            : 'border-[#94a3b8]'
                        }`}
                      >
                        {paymentMethod.startsWith('TUNAI') && <Check size={14} weight="bold" />}
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMethod('QRIS / E-Wallet Instan')}
                      className={`min-h-[52px] px-3.5 py-2.5 rounded-xl border-2 text-left flex items-center justify-between gap-3 transition-all cursor-pointer ${
                        paymentMethod.startsWith('QRIS')
                          ? 'bg-[#eff6ff] border-[#1d4ed8] text-[#0f172a]'
                          : 'bg-[#f8fafc] border-[#cbd5e1] text-[#334155]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <QrCode size={24} weight="bold" className="text-[#1d4ed8] shrink-0" />
                        <div>
                          <div className="text-base font-extrabold">QRIS / E-Wallet Instan</div>
                          <div className="text-xs font-medium text-[#475569]">
                            GoPay, OVO, Dana, ShopeePay, M-Banking
                          </div>
                        </div>
                      </div>
                      <div
                        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                          paymentMethod.startsWith('QRIS')
                            ? 'border-[#1d4ed8] bg-[#1d4ed8] text-white'
                            : 'border-[#94a3b8]'
                        }`}
                      >
                        {paymentMethod.startsWith('QRIS') && <Check size={14} weight="bold" />}
                      </div>
                    </button>
                  </div>
                </div>

                {paymentMethod.startsWith('QRIS') && (
                  <div className="bg-[#f8fafc] border border-[#cbd5e1] rounded-xl p-3.5 flex items-center gap-3.5">
                    <div className="w-16 h-16 rounded-xl bg-white border-2 border-[#0f172a] flex items-center justify-center shrink-0">
                      <QrCode size={44} weight="regular" className="text-[#0f172a]" />
                    </div>
                    <div className="text-sm">
                      <div className="font-extrabold text-[#0f172a]">
                        QRIS Terintegrasi Dapoerku &amp; Ladju Hub
                      </div>
                      <div className="text-[#475569] font-medium mt-0.5">
                        NMID: ID1026048829104 • Otomatis terverifikasi saat pesan.
                      </div>
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleCheckout}
                  className="w-full min-h-[54px] px-5 py-3.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-extrabold text-base flex items-center justify-between transition-transform active:scale-[0.99] cursor-pointer"
                >
                  <span>Konfirmasi Pesanan</span>
                  <span className="font-mono-tabular flex items-center gap-1.5">
                    {formatRupiah(cartTotalPrice)}
                    <ArrowRight size={18} weight="bold" />
                  </span>
                </button>
              </section>
            )}

            {/* Active Orders Live Tracker */}
            <section
              aria-label="Riwayat & Progres Pesanan Anda"
              className="bg-white rounded-2xl border border-[#cbd5e1] p-4 space-y-3"
            >
              <h2 className="text-lg font-extrabold text-[#0f172a]">
                Pantauan Pesanan Aktif ({customerOrders.length})
              </h2>

              {customerOrders.length === 0 ? (
                <div className="py-6 text-center space-y-2">
                  <ForkKnife size={32} weight="duotone" className="mx-auto text-[#94a3b8]" />
                  <p className="text-base font-bold text-[#475569]">
                    Belum ada pesanan untuk {selectedTicket.customerName}.
                  </p>
                  <button
                    type="button"
                    onClick={() => setCustomerSection('CULINARY')}
                    className="min-h-[48px] px-4 py-2 rounded-xl bg-[#d97706] text-white font-extrabold text-sm cursor-pointer"
                  >
                    Lihat Menu Dapoerku
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {customerOrders.map((order) => {
                    const isDistrictOrder = order.orderScope === 'DISTRICT';
                    const stageConfig = isDistrictOrder
                      ? DISTRICT_STAGE_CONFIG
                      : CULINARY_STAGE_CONFIG;
                    const currentStageIndex = stageConfig.findIndex(
                      (s) => s.key === order.status
                    );
                    const isCompleted = order.status === 'COMPLETED';
                    const isDelivering = order.status === 'DELIVERING';

                    return (
                      <div
                        key={order.orderId}
                        className={`rounded-xl border p-3.5 transition-all ${
                          isCompleted
                            ? 'bg-[#f0fdf4] border-[#86efac]'
                            : isDelivering
                            ? 'bg-[#ecfdf5] border-[#34d399]'
                            : isDistrictOrder
                            ? 'bg-[#eff6ff]/70 border-[#93c5fd]'
                            : 'bg-[#fffbeb] border-[#fde68a]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <span className="font-mono-tabular text-xs font-extrabold text-[#0f172a] bg-white px-2.5 py-1 rounded-md border border-[#cbd5e1] inline-flex items-center gap-1.5">
                            {isDistrictOrder ? (
                              <Package size={14} weight="bold" className="text-[#1d4ed8]" />
                            ) : (
                              <ForkKnife size={14} weight="bold" className="text-[#d97706]" />
                            )}
                            {order.orderId} • {isDistrictOrder ? 'Toko Ritel & Bangunan' : 'Dapoerku & Jus'}
                          </span>
                          <span
                            className={`text-xs font-extrabold px-2.5 py-1 rounded-full ${
                              isCompleted || isDelivering
                                ? 'bg-[#059669] text-white'
                                : order.status === 'COOKING'
                                ? 'bg-[#d97706] text-white'
                                : 'bg-[#1d4ed8] text-white'
                            }`}
                          >
                            {stageConfig[currentStageIndex]?.label || order.status}
                          </span>
                        </div>

                        <ul className="mt-2.5 space-y-1 text-base font-semibold text-[#0f172a]">
                          {order.items.map((item, idx) => (
                            <li key={idx} className="flex justify-between gap-2">
                              <span>
                                {item.qty}x {item.name}
                              </span>
                              <span className="font-mono-tabular text-sm font-bold text-[#334155]">
                                {formatRupiah(item.price * item.qty)}
                              </span>
                            </li>
                          ))}
                        </ul>

                        <div className="mt-2 pt-2 border-t border-black/10 flex items-center justify-between text-sm font-bold text-[#334155]">
                          <span>{order.paymentMethod}</span>
                          <span className="font-mono-tabular text-base font-extrabold text-[#0f172a]">
                            Total: {formatRupiah(order.totalPrice)}
                          </span>
                        </div>

                        <div className="mt-3 grid grid-cols-4 gap-1.5">
                          {stageConfig.map((stage, sIdx) => {
                            const reached = sIdx <= currentStageIndex;
                            return (
                              <div key={stage.key} className="text-center">
                                <div
                                  className={`h-2 rounded-full mb-1 ${
                                    reached
                                      ? isCompleted || isDelivering
                                        ? 'bg-[#059669]'
                                        : 'bg-[#d97706]'
                                      : 'bg-[#cbd5e1]'
                                  }`}
                                />
                                <span
                                  className={`text-xs block leading-tight ${
                                    sIdx === currentStageIndex
                                      ? 'font-extrabold text-[#0f172a]'
                                      : reached
                                      ? 'font-bold text-[#334155]'
                                      : 'font-medium text-[#64748b]'
                                  }`}
                                >
                                  {stage.shortLabel}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}
      </div>

      {/* Floating Cart Bar when user has items in cart and isn't on ORDERS screen */}
      {cartTotalQty > 0 && customerSection !== 'ORDERS' && (
        <div className="sticky bottom-16 z-20 px-4 pb-2">
          <button
            type="button"
            onClick={() => setCustomerSection('ORDERS')}
            className="w-full min-h-[52px] px-4 py-3 rounded-2xl bg-[#059669] hover:bg-[#047857] text-white shadow-lg flex items-center justify-between gap-3 cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-lg bg-white/20 font-mono-tabular text-sm font-extrabold flex items-center justify-center">
                {cartTotalQty}
              </span>
              <span className="text-base font-extrabold">Lanjut Pembayaran</span>
            </div>
            <span className="font-mono-tabular text-base font-extrabold flex items-center gap-1.5">
              {formatRupiah(cartTotalPrice)}
              <ArrowRight size={18} weight="bold" />
            </span>
          </button>
        </div>
      )}

      {/* Sticky Bottom App Navigation Bar (5 Fasilitas Kawasan Langsung & Mandiri) */}
      <nav
        aria-label="Navigasi Menu Kawasan Ladju"
        className="sticky bottom-0 z-20 bg-white border-t border-[#cbd5e1] px-1 py-1.5 grid grid-cols-5 gap-1 shadow-lg"
      >
        {[
          {
            key: 'HOME',
            label: 'Beranda',
            subLabel: 'Kawasan',
            icon: House,
            action: () => setCustomerSection('HOME')
          },
          {
            key: 'WORKSHOP',
            label: 'Bengkel',
            subLabel: 'Motor',
            icon: Wrench,
            action: () => {
              const wsTicket = db.activeTickets.find((t) => t.personaType === 'vehicle_owner');
              if (wsTicket) setSelectedTicketId(wsTicket.ticketId);
              setCustomerSection('WORKSHOP');
            }
          },
          {
            key: 'LOGISTICS',
            label: 'Logistik',
            subLabel: 'Bongkar Muat',
            icon: Truck,
            action: () => {
              const logTicket = db.activeTickets.find((t) => t.personaType === 'logistics');
              if (logTicket) setSelectedTicketId(logTicket.ticketId);
              setCustomerSection('LOGISTICS');
            }
          },
          {
            key: 'CULINARY',
            label: 'Dapoerku',
            subLabel: '& Jus Buah',
            icon: ForkKnife,
            action: () => setCustomerSection('CULINARY')
          },
          {
            key: 'DISTRICT',
            label: 'Toko Ritel',
            subLabel: '& Bangunan',
            icon: Storefront,
            action: () => setCustomerSection('DISTRICT')
          }
        ].map((item) => {
          const IconComp = item.icon;
          const active = customerSection === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={item.action}
              className={`min-h-[54px] rounded-xl flex flex-col items-center justify-center py-1 px-0.5 relative transition-all cursor-pointer ${
                active
                  ? 'bg-[#eff6ff] text-[#1d4ed8]'
                  : 'text-[#475569] hover:bg-[#f1f5f9]'
              }`}
            >
              <IconComp size={20} weight={active ? 'fill' : 'bold'} />
              <span
                className={`text-[11px] leading-tight mt-0.5 ${
                  active ? 'font-extrabold text-[#1d4ed8]' : 'font-bold text-[#0f172a]'
                }`}
              >
                {item.label}
              </span>
              <span
                className={`text-[9px] leading-none ${
                  active ? 'text-[#1e40af] font-semibold' : 'text-[#64748b]'
                }`}
              >
                {item.subLabel}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
