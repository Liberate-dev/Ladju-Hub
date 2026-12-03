import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { STORAGE_KEY, INITIAL_SEED_DATA } from '../data/seedData';
import { apiService } from '../services/apiService';

const LadjuContext = createContext(null);

function getNowWIB() {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes} WIB`;
}

function detectInitialPov() {
  if (typeof window === 'undefined') return 'customer';
  const path = window.location.pathname.toLowerCase();
  const host = window.location.hostname.toLowerCase();
  const params = new URLSearchParams(window.location.search);
  const povParam = (params.get('pov') || '').toLowerCase();

  if (povParam === 'split') return 'split';
  if (
    path.startsWith('/mitra') ||
    path.startsWith('/staff') ||
    host.startsWith('mitra.') ||
    host.startsWith('staff.') ||
    povParam === 'staff'
  ) {
    return 'staff';
  }
  return 'customer';
}

function detectInitialTicket() {
  if (typeof window === 'undefined') return 'TRK-104';
  const params = new URLSearchParams(window.location.search);
  return params.get('ticket') || 'TRK-104';
}

function detectInitialSection() {
  if (typeof window === 'undefined') return 'HOME';
  const params = new URLSearchParams(window.location.search);
  const s = params.get('section');
  if (s) return s.toUpperCase();
  return 'HOME';
}

function detectInitialStaffRole() {
  if (typeof window === 'undefined') return 'LOGISTICS';
  const params = new URLSearchParams(window.location.search);
  const r = params.get('role');
  if (r) return r.toUpperCase();
  return 'LOGISTICS';
}

function detectInitialAutoAlign() {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  if (params.has('autoAlign')) {
    return params.get('autoAlign') === 'true' || params.get('autoAlign') === '1';
  }
  return false;
}

function loadDatabase() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_SEED_DATA));
      return INITIAL_SEED_DATA;
    }
    const parsed = JSON.parse(raw);
    if (
      !parsed ||
      !Array.isArray(parsed.activeTickets) ||
      !Array.isArray(parsed.fnbOrders) ||
      !Array.isArray(parsed.catalogItems)
    ) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_SEED_DATA));
      return INITIAL_SEED_DATA;
    }
    const upgradedOrders = parsed.fnbOrders.map((ord) => {
      if (ord.orderScope) return ord;
      const isDistrict = ord.items?.some(
        (i) =>
          i.group === 'district' ||
          ['Toko Perkakas', 'Ayam & Telur', 'Air Isi Ulang', 'Toko Bahan Bangunan'].includes(
            i.category
          )
      );
      return {
        ...ord,
        orderScope: isDistrict ? 'DISTRICT' : 'CULINARY'
      };
    });
    return {
      ...parsed,
      fnbOrders: upgradedOrders
    };
  } catch {
    return INITIAL_SEED_DATA;
  }
}

export function LadjuProvider({ children }) {
  const [db, setDb] = useState(() => loadDatabase());
  const dbRef = useRef(db);
  useEffect(() => {
    dbRef.current = db;
  }, [db]);

  const [povMode, setPovModeState] = useState(() => detectInitialPov());
  const [selectedTicketId, setSelectedTicketId] = useState(() => detectInitialTicket());

  // Customer Navigation Domain ('HOME' | 'WORKSHOP' | 'LOGISTICS' | 'CULINARY' | 'DISTRICT' | 'ORDERS')
  const [customerSection, setCustomerSection] = useState(() => detectInitialSection());

  // Staff Role / Unit View ('LOGISTICS' | 'WORKSHOP' | 'DAPOERKU' | 'DISTRICT' | 'ALL')
  const [staffRole, setStaffRole] = useState(() => detectInitialStaffRole());
  const [autoAlignStaff, setAutoAlignStaff] = useState(() => detectInitialAutoAlign());

  const [lastSyncEvent, setLastSyncEvent] = useState({
    id: 'init',
    label: apiService.isConfigured()
      ? 'Menghubungkan ke Supabase PostgreSQL & Realtime...'
      : 'Mode lokal aktif (Supabase belum dikonfigurasi)',
    tone: 'blue',
    targetId: null,
    timestamp: Date.now()
  });

  const setPovMode = useCallback((mode) => {
    setPovModeState(mode);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (mode === 'customer') {
        url.pathname = '/';
        url.searchParams.delete('pov');
      } else if (mode === 'staff') {
        url.pathname = '/mitra';
        url.searchParams.delete('pov');
      }
      window.history.pushState({}, '', url.toString());
    }
  }, []);

  const triggerSyncPulse = useCallback((label, tone = 'amber', targetId = null) => {
    setLastSyncEvent({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      label,
      tone,
      targetId,
      timestamp: Date.now()
    });
  }, []);

  const persistAndBroadcast = useCallback(
    (updater, syncLabel, syncTone = 'amber', targetId = null) => {
      setDb((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch (err) {
          console.error('Failed saving ladju_hub_db to localStorage:', err);
        }
        return next;
      });
      if (syncLabel) {
        triggerSyncPulse(syncLabel, syncTone, targetId);
      }
    },
    [triggerSyncPulse]
  );

  // Sync with Supabase PostgreSQL & Realtime Channels
  useEffect(() => {
    let isMounted = true;

    // 1. Initial Fetch from Supabase
    if (apiService.isConfigured()) {
      apiService.fetchInitialData().then((serverData) => {
        if (isMounted && serverData) {
          setDb(serverData);
          try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(serverData));
          } catch {
            // ignore storage quota errors
          }
          triggerSyncPulse('Tersinkronisasi dengan Supabase PostgreSQL', 'emerald', null);
        }
      });
    }

    // 2. Supabase Realtime Subscriptions (postgres_changes)
    const unsubscribeRealtime = apiService.subscribeRealtime({
      onTicketChange: (eventType, ticket) => {
        if (!isMounted) return;
        persistAndBroadcast((prev) => {
          if (eventType === 'DELETE') {
            return {
              ...prev,
              activeTickets: prev.activeTickets.filter((t) => t.ticketId !== ticket.ticketId)
            };
          }
          const exists = prev.activeTickets.some((t) => t.ticketId === ticket.ticketId);
          return {
            ...prev,
            activeTickets: exists
              ? prev.activeTickets.map((t) => (t.ticketId === ticket.ticketId ? ticket : t))
              : [...prev.activeTickets, ticket]
          };
        });
        const tone = ticket.needConfirmation ? 'crimson' : 'amber';
        triggerSyncPulse(
          `Realtime: ${ticket.ticketId} (${ticket.steps[ticket.stepIndex] || ticket.status})`,
          tone,
          ticket.ticketId
        );
      },
      onOrderChange: (eventType, order) => {
        if (!isMounted) return;
        persistAndBroadcast((prev) => {
          if (eventType === 'DELETE') {
            return {
              ...prev,
              fnbOrders: prev.fnbOrders.filter((o) => o.orderId !== order.orderId)
            };
          }
          const exists = prev.fnbOrders.some((o) => o.orderId === order.orderId);
          return {
            ...prev,
            fnbOrders: exists
              ? prev.fnbOrders.map((o) => (o.orderId === order.orderId ? order : o))
              : [order, ...prev.fnbOrders]
          };
        });
        triggerSyncPulse(
          `Realtime Pesanan: ${order.orderId} -> ${order.status}`,
          order.status === 'COMPLETED' || order.status === 'DELIVERING' ? 'emerald' : 'amber',
          order.orderId
        );
      },
      onCatalogChange: (eventType, item) => {
        if (!isMounted) return;
        persistAndBroadcast((prev) => {
          if (eventType === 'DELETE') {
            return {
              ...prev,
              catalogItems: prev.catalogItems.filter((i) => i.id !== item.id)
            };
          }
          const exists = prev.catalogItems.some((i) => i.id === item.id);
          return {
            ...prev,
            catalogItems: exists
              ? prev.catalogItems.map((i) => (i.id === item.id ? item : i))
              : [item, ...prev.catalogItems]
          };
        });
        triggerSyncPulse(
          `Realtime Katalog: ${item.name} (${item.available ? 'Tersedia' : 'Habis'})`,
          'blue',
          item.id
        );
      },
      onStatus: (status) => {
        if (isMounted && status === 'SUBSCRIBED') {
          triggerSyncPulse('Supabase Realtime Aktif & Tersambung', 'emerald', null);
        }
      }
    });

    // 3. Cross-tab localStorage fallback (when testing locally without Supabase)
    const handleStorage = (event) => {
      if (event.key === STORAGE_KEY && event.newValue) {
        try {
          const updated = JSON.parse(event.newValue);
          setDb(updated);
          triggerSyncPulse('Sinkronisasi lintas tab diterima', 'blue', null);
        } catch (err) {
          console.error('Error parsing storage sync:', err);
        }
      }
    };
    window.addEventListener('storage', handleStorage);

    return () => {
      isMounted = false;
      window.removeEventListener('storage', handleStorage);
      if (unsubscribeRealtime) unsubscribeRealtime();
    };
  }, [persistAndBroadcast, triggerSyncPulse]);

  // Ensure selectedTicketId always points to a valid ticket
  useEffect(() => {
    if (db.activeTickets.length > 0) {
      const exists = db.activeTickets.some((t) => t.ticketId === selectedTicketId);
      if (!exists) {
        setSelectedTicketId(db.activeTickets[0].ticketId);
      }
    }
  }, [db.activeTickets, selectedTicketId]);

  const selectedTicket =
    db.activeTickets.find((t) => t.ticketId === selectedTicketId) || db.activeTickets[0] || null;

  // 1. Advance or rewind service step
  const advanceTicketStep = useCallback(
    (ticketId, delta) => {
      const target = dbRef.current.activeTickets.find((t) => t.ticketId === ticketId);
      if (!target) return;

      const timeNow = getNowWIB();
      const maxStep = target.steps.length - 1;
      const nextStepIndex = Math.max(0, Math.min(maxStep, target.stepIndex + delta));
      const newStepTitle = target.steps[nextStepIndex];

      let nextStatus = 'IN_PROGRESS';
      let nextMinutes = target.estimatedMinutesLeft;

      if (nextStepIndex === 0) {
        nextStatus = 'WAITING';
      } else if (nextStepIndex === maxStep) {
        nextStatus = 'COMPLETED';
        nextMinutes = 0;
      } else {
        nextStatus = 'IN_PROGRESS';
        if (delta > 0 && nextMinutes > 10) {
          nextMinutes = Math.max(5, nextMinutes - 10);
        } else if (delta < 0 && target.status === 'COMPLETED') {
          nextMinutes = 15;
        }
      }

      const patch = {
        stepIndex: nextStepIndex,
        status: nextStatus,
        estimatedMinutesLeft: nextMinutes,
        updatedAt: timeNow
      };

      persistAndBroadcast(
        (prev) => ({
          ...prev,
          activeTickets: prev.activeTickets.map((t) =>
            t.ticketId === ticketId ? { ...t, ...patch } : t
          )
        }),
        `Tahap ${target.customerName} (${ticketId}) -> ${newStepTitle || 'Diperbarui'}`,
        'amber',
        ticketId
      );

      apiService.updateTicketFields(ticketId, patch);
    },
    [persistAndBroadcast]
  );

  // 2. Adjust estimated waiting time (-10 / +10 mins)
  const adjustTicketTime = useCallback(
    (ticketId, deltaMinutes) => {
      const target = dbRef.current.activeTickets.find((t) => t.ticketId === ticketId);
      if (!target) return;

      const timeNow = getNowWIB();
      const nextMinutes = Math.max(0, target.estimatedMinutesLeft + deltaMinutes);
      const patch = { estimatedMinutesLeft: nextMinutes, updatedAt: timeNow };

      persistAndBroadcast(
        (prev) => ({
          ...prev,
          activeTickets: prev.activeTickets.map((t) =>
            t.ticketId === ticketId ? { ...t, ...patch } : t
          )
        }),
        `Estimasi waktu ${ticketId} dikoreksi ${deltaMinutes > 0 ? `+${deltaMinutes}` : deltaMinutes} menit`,
        'blue',
        ticketId
      );

      apiService.updateTicketFields(ticketId, patch);
    },
    [persistAndBroadcast]
  );

  // 3. Toggle Mechanic / Staff Confirmation Alert on Customer Phone
  const toggleMechanicCall = useCallback(
    (ticketId, customNote) => {
      const target = dbRef.current.activeTickets.find((t) => t.ticketId === ticketId);
      if (!target) return;

      const timeNow = getNowWIB();
      const isCalling = !target.needConfirmation;
      const note =
        customNote ||
        target.confirmationNote ||
        'Mekanik/petugas membutuhkan konfirmasi langsung dari Anda di loket layanan.';

      const patch = {
        needConfirmation: isCalling,
        confirmationNote: note,
        updatedAt: timeNow
      };

      persistAndBroadcast(
        (prev) => ({
          ...prev,
          activeTickets: prev.activeTickets.map((t) =>
            t.ticketId === ticketId ? { ...t, ...patch } : t
          )
        }),
        isCalling
          ? `Panggilan Konfirmasi dikirim ke HP ${target.customerName} (${ticketId})`
          : `Panggilan Konfirmasi ${ticketId} diselesaikan`,
        isCalling ? 'crimson' : 'emerald',
        ticketId
      );

      apiService.updateTicketFields(ticketId, patch);
    },
    [persistAndBroadcast]
  );

  // 4. Customer acknowledges Mechanic Call
  const acknowledgeMechanicCall = useCallback(
    (ticketId) => {
      const timeNow = getNowWIB();
      const patch = { needConfirmation: false, updatedAt: timeNow };

      persistAndBroadcast(
        (prev) => ({
          ...prev,
          activeTickets: prev.activeTickets.map((t) =>
            t.ticketId === ticketId ? { ...t, ...patch } : t
          )
        }),
        `Pelanggan (${ticketId}) mengonfirmasi segera menuju mekanik/petugas`,
        'emerald',
        ticketId
      );

      apiService.updateTicketFields(ticketId, patch);
    },
    [persistAndBroadcast]
  );

  // 5. Customer 1-Tap Assistance (Panggil Petugas ke Kursi)
  const requestStaffAssistance = useCallback(
    (ticketId, note = 'Pelanggan meminta bantuan petugas di kursi tunggu.') => {
      const timeNow = getNowWIB();
      const patch = { needAssistance: true, assistanceNote: note, updatedAt: timeNow };

      persistAndBroadcast(
        (prev) => ({
          ...prev,
          activeTickets: prev.activeTickets.map((t) =>
            t.ticketId === ticketId ? { ...t, ...patch } : t
          )
        }),
        `Panggilan bantuan kursi dari ${ticketId} dikirim ke Dashboard Staf`,
        'amber',
        ticketId
      );

      apiService.updateTicketFields(ticketId, patch);
    },
    [persistAndBroadcast]
  );

  const resolveStaffAssistance = useCallback(
    (ticketId) => {
      const timeNow = getNowWIB();
      const patch = { needAssistance: false, assistanceNote: '', updatedAt: timeNow };

      persistAndBroadcast(
        (prev) => ({
          ...prev,
          activeTickets: prev.activeTickets.map((t) =>
            t.ticketId === ticketId ? { ...t, ...patch } : t
          )
        }),
        `Permintaan bantuan kursi (${ticketId}) telah ditangani petugas`,
        'emerald',
        ticketId
      );

      apiService.updateTicketFields(ticketId, patch);
    },
    [persistAndBroadcast]
  );

  // 6. Place new Order from Customer View
  const placeCustomerOrder = useCallback(
    ({ ticketId, items, paymentMethod }) => {
      const ticket = dbRef.current.activeTickets.find((t) => t.ticketId === ticketId);
      if (!ticket) return '';

      const timeNow = getNowWIB();
      const culinaryItems = items.filter((i) => i.group !== 'district');
      const districtItems = items.filter((i) => i.group === 'district');

      const newOrdersToInsert = [];
      const createdIds = [];
      const uniqueSuffix = Date.now().toString().slice(-4);
      let runningIndex = dbRef.current.fnbOrders.length + 1;

      if (culinaryItems.length > 0) {
        const ordId = `ORD-${String(runningIndex++).padStart(3, '0')}-${uniqueSuffix.slice(-2)}`;
        createdIds.push(ordId);
        newOrdersToInsert.push({
          orderId: ordId,
          orderScope: 'CULINARY',
          ticketId: ticket.ticketId,
          customerName: ticket.customerName,
          vehicleNo: ticket.vehicleNo,
          deliverySpot: ticket.waitingSpot,
          items: culinaryItems.map((i) => ({
            name: i.name,
            qty: i.qty,
            price: i.price,
            category: i.category,
            group: 'culinary'
          })),
          totalPrice: culinaryItems.reduce((acc, item) => acc + item.price * item.qty, 0),
          paymentMethod,
          status: 'RECEIVED',
          createdAt: timeNow
        });
      }

      if (districtItems.length > 0) {
        const rtlId = `RTL-${String(runningIndex++).padStart(3, '0')}-${uniqueSuffix.slice(-2)}`;
        createdIds.push(rtlId);
        newOrdersToInsert.push({
          orderId: rtlId,
          orderScope: 'DISTRICT',
          ticketId: ticket.ticketId,
          customerName: ticket.customerName,
          vehicleNo: ticket.vehicleNo,
          deliverySpot: `Dimuat ke ${ticket.vehicleNo} (${ticket.waitingSpot})`,
          items: districtItems.map((i) => ({
            name: i.name,
            qty: i.qty,
            price: i.price,
            category: i.category,
            group: 'district'
          })),
          totalPrice: districtItems.reduce((acc, item) => acc + item.price * item.qty, 0),
          paymentMethod,
          status: 'RECEIVED',
          createdAt: timeNow
        });
      }

      persistAndBroadcast(
        (prev) => ({
          ...prev,
          fnbOrders: [...newOrdersToInsert, ...prev.fnbOrders]
        }),
        `Pesanan baru ${createdIds.join(' & ')} (${ticket.customerName}) masuk ke unit terkait`,
        'emerald',
        createdIds[0]
      );

      apiService.createOrders(newOrdersToInsert);
      return createdIds.join(' & ');
    },
    [persistAndBroadcast]
  );

  // 7. Update F&B / District Order Status from Staff View
  const updateOrderStatus = useCallback(
    (orderId, nextStatus) => {
      const statusLabels = {
        RECEIVED: 'Diterima',
        COOKING: 'Sedang Diproses / Disiapkan',
        DELIVERING: 'Diantar ke Kursi / Dimuat ke Kendaraan',
        COMPLETED: 'Selesai Diterima'
      };
      persistAndBroadcast(
        (prev) => ({
          ...prev,
          fnbOrders: prev.fnbOrders.map((order) =>
            order.orderId === orderId ? { ...order, status: nextStatus } : order
          )
        }),
        `Status pesanan ${orderId} -> ${statusLabels[nextStatus] || nextStatus}`,
        nextStatus === 'COMPLETED' || nextStatus === 'DELIVERING' ? 'emerald' : 'amber',
        orderId
      );

      apiService.updateOrderStatus(orderId, nextStatus);
    },
    [persistAndBroadcast]
  );

  // 8. Register a new Vehicle / Logistics Ticket
  const registerNewTicket = useCallback(
    ({
      customerName,
      personaType,
      serviceUnit,
      cargoDetail,
      vehicleNo,
      waitingSpot,
      estimatedMinutesLeft
    }) => {
      const timeNow = getNowWIB();
      const prefix = personaType === 'logistics' ? 'TRK' : 'SRV';
      const randomNum = Math.floor(300 + Math.random() * 600);
      const newTicketId = `${prefix}-${randomNum}`;

      const steps =
        personaType === 'logistics'
          ? [
              'Masuk Antrean & Registrasi DO',
              'Parkir di Dermaga Bongkar Muat',
              'Proses Bongkar Muat Semen',
              'Verifikasi & Cek Fisik Surat Jalan',
              'Selesai & Keluar Garasi'
            ]
          : [
              'Masuk Antrean Pit Servis',
              'Pengecekan Awal & Bongkar CVT',
              'Ganti Oli Mesin & Kampas Rem',
              'Uji Coba Kelayakan & Pembersihan',
              'Selesai & Pengambilan Motor'
            ];

      const newTicket = {
        ticketId: newTicketId,
        customerName: customerName.trim(),
        personaType,
        personaLabel:
          personaType === 'logistics' ? 'Sopir Armada Logistik' : 'Pemilik Kendaraan Servis',
        serviceUnit: serviceUnit.trim(),
        cargoDetail:
          cargoDetail?.trim() ||
          (personaType === 'logistics'
            ? 'Bongkar Muat Material Bangunan'
            : 'Servis Berkala & Ganti Oli'),
        vehicleNo: vehicleNo.trim().toUpperCase(),
        waitingSpot: waitingSpot.trim(),
        status: 'WAITING',
        stepIndex: 0,
        steps,
        estimatedMinutesLeft: Number(estimatedMinutesLeft) || 40,
        needConfirmation: false,
        confirmationNote:
          personaType === 'logistics'
            ? 'Petugas Gudang memanggil ke Loket Dermaga: Mohon cek & tanda tangan Surat Jalan (DO).'
            : 'Mekanik Bengkel memanggil: Mohon konfirmasi penggantian sparepart di loket servis.',
        needAssistance: false,
        assistanceNote: '',
        updatedAt: timeNow
      };

      persistAndBroadcast(
        (prev) => ({
          ...prev,
          activeTickets: [...prev.activeTickets, newTicket]
        }),
        `Tiket baru ${newTicketId} (${newTicket.customerName}) terdaftar di ${newTicket.serviceUnit}`,
        'blue',
        newTicketId
      );

      setSelectedTicketId(newTicketId);
      apiService.registerTicket(newTicket);
      return newTicketId;
    },
    [persistAndBroadcast]
  );

  // 9. Add a new Catalog Item
  const addCatalogItem = useCallback(
    ({ name, category, group, price, badge, desc, prepTime }) => {
      const prefix = group === 'culinary' ? 'FNB' : 'RTL';
      const newId = `${prefix}-${Date.now().toString().slice(-4)}`;
      const newItem = {
        id: newId,
        category,
        group,
        name: name.trim(),
        price: Number(price) || 10000,
        badge: badge?.trim() || (group === 'culinary' ? 'Menu Baru' : 'Stok Siap'),
        desc:
          desc?.trim() ||
          (group === 'culinary'
            ? 'Disajikan segar langsung dari dapur internal kawasan Ladju.'
            : 'Barang stok internal kawasan, siap dimuat langsung ke kendaraan Anda.'),
        prepTime: prepTime?.trim() || (group === 'culinary' ? '5-8 mnt' : 'Siap muat'),
        available: true
      };

      persistAndBroadcast(
        (prev) => ({
          ...prev,
          catalogItems: [newItem, ...prev.catalogItems]
        }),
        `Item katalog baru "${newItem.name}" ditambahkan ke ${newItem.category}`,
        'emerald',
        newId
      );

      apiService.addCatalogItem(newItem);
      return newId;
    },
    [persistAndBroadcast]
  );

  // 10. Toggle Catalog Item Availability
  const toggleCatalogItemAvailability = useCallback(
    (itemId) => {
      const target = dbRef.current.catalogItems.find((i) => i.id === itemId);
      if (!target) return;

      const nextAvailable = target.available === false ? true : false;
      persistAndBroadcast(
        (prev) => ({
          ...prev,
          catalogItems: prev.catalogItems.map((item) =>
            item.id === itemId ? { ...item, available: nextAvailable } : item
          )
        }),
        `Stok "${target.name}" diubah menjadi ${nextAvailable ? 'TERSEDIA' : 'HABIS'}`,
        nextAvailable ? 'emerald' : 'amber',
        itemId
      );

      apiService.updateCatalogStock(itemId, nextAvailable);
    },
    [persistAndBroadcast]
  );

  // 11. Reset local state fallback
  const resetDemoData = useCallback(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_SEED_DATA));
    setDb(INITIAL_SEED_DATA);
    setSelectedTicketId('TRK-104');
    setCustomerSection('HOME');
    setStaffRole('LOGISTICS');
    triggerSyncPulse('Data lokal di-reset ke kondisi awal', 'blue', 'TRK-104');
  }, [triggerSyncPulse]);

  return (
    <LadjuContext.Provider
      value={{
        db,
        povMode,
        setPovMode,
        selectedTicketId,
        setSelectedTicketId,
        selectedTicket,
        customerSection,
        setCustomerSection,
        staffRole,
        setStaffRole,
        autoAlignStaff,
        setAutoAlignStaff,
        lastSyncEvent,
        advanceTicketStep,
        adjustTicketTime,
        toggleMechanicCall,
        acknowledgeMechanicCall,
        requestStaffAssistance,
        resolveStaffAssistance,
        placeCustomerOrder,
        updateOrderStatus,
        registerNewTicket,
        addCatalogItem,
        toggleCatalogItemAvailability,
        resetDemoData
      }}
    >
      {children}
    </LadjuContext.Provider>
  );
}

export function useLadju() {
  const context = useContext(LadjuContext);
  if (!context) {
    throw new Error('useLadju must be used within a LadjuProvider');
  }
  return context;
}
