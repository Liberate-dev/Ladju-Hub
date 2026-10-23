import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { STORAGE_KEY, INITIAL_SEED_DATA } from '../data/seedData';

const LadjuContext = createContext(null);

function getNowWIB() {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes} WIB`;
}

function detectInitialPov() {
  if (typeof window === 'undefined') return 'customer';
  const host = window.location.hostname.toLowerCase();
  const path = window.location.pathname.toLowerCase();
  const params = new URLSearchParams(window.location.search);
  const povParam = (params.get('pov') || '').toLowerCase();

  if (povParam === 'split') return 'split';
  if (host.startsWith('staff.') || path.startsWith('/staff') || povParam === 'staff') {
    return 'staff';
  }
  if (host.startsWith('customer.') || path.startsWith('/customer') || povParam === 'customer') {
    return 'customer';
  }
  return 'customer';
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
    // Upgrade legacy seed data if orderScope is missing on orders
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
  const [povMode, setPovModeState] = useState(() => detectInitialPov());
  const [selectedTicketId, setSelectedTicketId] = useState('TRK-104');

  // Customer Navigation Domain ('HOME' | 'SERVICE' | 'CULINARY' | 'DISTRICT' | 'ORDERS')
  const [customerSection, setCustomerSection] = useState('HOME');

  // Staff Role / Unit View ('LOGISTICS' | 'WORKSHOP' | 'DAPOERKU' | 'DISTRICT' | 'ALL')
  const [staffRole, setStaffRole] = useState('LOGISTICS');
  const [autoAlignStaff, setAutoAlignStaff] = useState(true);

  const [lastSyncEvent, setLastSyncEvent] = useState({
    id: 'init',
    label: 'localStorage (ladju_hub_db) aktif & tersinkronisasi',
    tone: 'blue',
    targetId: null,
    timestamp: Date.now()
  });

  const setPovMode = useCallback((mode) => {
    setPovModeState(mode);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('pov', mode);
      window.history.replaceState({}, '', url.toString());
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
          const serialized = JSON.stringify(next);
          window.localStorage.setItem(STORAGE_KEY, serialized);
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

  // Listen to cross-tab storage events
  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key === STORAGE_KEY && event.newValue) {
        try {
          const updated = JSON.parse(event.newValue);
          setDb(updated);
          triggerSyncPulse('Sinkronisasi lintas tab diterima secara real-time', 'blue', null);
        } catch (err) {
          console.error('Error parsing storage sync:', err);
        }
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [triggerSyncPulse]);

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

  // Automatically align Staff Role with what Customer is currently accessing when autoAlignStaff is true
  useEffect(() => {
    if (!autoAlignStaff) return;
    if (customerSection === 'CULINARY') {
      setStaffRole('DAPOERKU');
    } else if (customerSection === 'DISTRICT') {
      setStaffRole('DISTRICT');
    } else if (customerSection === 'WORKSHOP') {
      setStaffRole('WORKSHOP');
    } else if (customerSection === 'LOGISTICS') {
      setStaffRole('LOGISTICS');
    } else if (customerSection === 'HOME' || customerSection === 'SERVICE') {
      if (selectedTicket?.personaType === 'vehicle_owner') {
        setStaffRole('WORKSHOP');
      } else {
        setStaffRole('LOGISTICS');
      }
    }
  }, [autoAlignStaff, customerSection, selectedTicket?.personaType]);

  // 1. Advance or rewind service step
  const advanceTicketStep = useCallback(
    (ticketId, delta) => {
      const timeNow = getNowWIB();
      let updatedTicketName = ticketId;
      let newStepTitle = '';

      persistAndBroadcast(
        (prev) => ({
          ...prev,
          activeTickets: prev.activeTickets.map((ticket) => {
            if (ticket.ticketId !== ticketId) return ticket;
            updatedTicketName = ticket.customerName;
            const maxStep = ticket.steps.length - 1;
            const nextStepIndex = Math.max(0, Math.min(maxStep, ticket.stepIndex + delta));
            newStepTitle = ticket.steps[nextStepIndex];

            let nextStatus = 'IN_PROGRESS';
            let nextMinutes = ticket.estimatedMinutesLeft;

            if (nextStepIndex === 0) {
              nextStatus = 'WAITING';
            } else if (nextStepIndex === maxStep) {
              nextStatus = 'COMPLETED';
              nextMinutes = 0;
            } else {
              nextStatus = 'IN_PROGRESS';
              if (delta > 0 && nextMinutes > 10) {
                nextMinutes = Math.max(5, nextMinutes - 10);
              } else if (delta < 0 && ticket.status === 'COMPLETED') {
                nextMinutes = 15;
              }
            }

            return {
              ...ticket,
              stepIndex: nextStepIndex,
              status: nextStatus,
              estimatedMinutesLeft: nextMinutes,
              updatedAt: timeNow
            };
          })
        }),
        `Tahap ${updatedTicketName} (${ticketId}) -> ${newStepTitle || 'Diperbarui'}`,
        'amber',
        ticketId
      );
    },
    [persistAndBroadcast]
  );

  // 2. Adjust estimated waiting time (-10 / +10 mins)
  const adjustTicketTime = useCallback(
    (ticketId, deltaMinutes) => {
      const timeNow = getNowWIB();
      persistAndBroadcast(
        (prev) => ({
          ...prev,
          activeTickets: prev.activeTickets.map((ticket) => {
            if (ticket.ticketId !== ticketId) return ticket;
            const nextMinutes = Math.max(0, ticket.estimatedMinutesLeft + deltaMinutes);
            return {
              ...ticket,
              estimatedMinutesLeft: nextMinutes,
              updatedAt: timeNow
            };
          })
        }),
        `Estimasi waktu ${ticketId} dikoreksi ${deltaMinutes > 0 ? `+${deltaMinutes}` : deltaMinutes} menit`,
        'blue',
        ticketId
      );
    },
    [persistAndBroadcast]
  );

  // 3. Toggle Mechanic / Staff Confirmation Alert on Customer Phone
  const toggleMechanicCall = useCallback(
    (ticketId, customNote) => {
      const timeNow = getNowWIB();
      let isCalling = false;
      let customerName = '';

      persistAndBroadcast(
        (prev) => ({
          ...prev,
          activeTickets: prev.activeTickets.map((ticket) => {
            if (ticket.ticketId !== ticketId) return ticket;
            isCalling = !ticket.needConfirmation;
            customerName = ticket.customerName;
            return {
              ...ticket,
              needConfirmation: isCalling,
              confirmationNote:
                customNote ||
                ticket.confirmationNote ||
                'Mekanik/petugas membutuhkan konfirmasi langsung dari Anda di loket layanan.',
              updatedAt: timeNow
            };
          })
        }),
        isCalling
          ? `Panggilan Konfirmasi dikirim ke HP ${customerName} (${ticketId})`
          : `Panggilan Konfirmasi ${ticketId} diselesaikan`,
        isCalling ? 'crimson' : 'emerald',
        ticketId
      );
    },
    [persistAndBroadcast]
  );

  // 4. Customer acknowledges Mechanic Call
  const acknowledgeMechanicCall = useCallback(
    (ticketId) => {
      const timeNow = getNowWIB();
      persistAndBroadcast(
        (prev) => ({
          ...prev,
          activeTickets: prev.activeTickets.map((ticket) =>
            ticket.ticketId === ticketId
              ? { ...ticket, needConfirmation: false, updatedAt: timeNow }
              : ticket
          )
        }),
        `Pelanggan (${ticketId}) mengonfirmasi segera menuju mekanik/petugas`,
        'emerald',
        ticketId
      );
    },
    [persistAndBroadcast]
  );

  // 5. Customer 1-Tap Assistance (Panggil Petugas ke Kursi)
  const requestStaffAssistance = useCallback(
    (ticketId, note = 'Pelanggan meminta bantuan petugas di kursi tunggu.') => {
      const timeNow = getNowWIB();
      persistAndBroadcast(
        (prev) => ({
          ...prev,
          activeTickets: prev.activeTickets.map((ticket) =>
            ticket.ticketId === ticketId
              ? {
                  ...ticket,
                  needAssistance: true,
                  assistanceNote: note,
                  updatedAt: timeNow
                }
              : ticket
          )
        }),
        `Panggilan bantuan kursi dari ${ticketId} dikirim ke Dashboard Staf`,
        'amber',
        ticketId
      );
    },
    [persistAndBroadcast]
  );

  const resolveStaffAssistance = useCallback(
    (ticketId) => {
      const timeNow = getNowWIB();
      persistAndBroadcast(
        (prev) => ({
          ...prev,
          activeTickets: prev.activeTickets.map((ticket) =>
            ticket.ticketId === ticketId
              ? { ...ticket, needAssistance: false, assistanceNote: '', updatedAt: timeNow }
              : ticket
          )
        }),
        `Permintaan bantuan kursi (${ticketId}) telah ditangani petugas`,
        'emerald',
        ticketId
      );
    },
    [persistAndBroadcast]
  );

  // 6. Place new F&B / District Retail Order from Customer View
  // Smartly separates Culinary (Dapoerku/Jus) orders from District Retail orders so each goes ONLY to its proper Staff Unit!
  const placeCustomerOrder = useCallback(
    ({ ticketId, items, paymentMethod }) => {
      const timeNow = getNowWIB();
      let createdIds = [];
      let customerName = '';

      const culinaryItems = items.filter((i) => i.group !== 'district');
      const districtItems = items.filter((i) => i.group === 'district');

      persistAndBroadcast(
        (prev) => {
          const ticket = prev.activeTickets.find((t) => t.ticketId === ticketId);
          if (!ticket) return prev;
          customerName = ticket.customerName;

          const newOrdersToInsert = [];
          let runningIndex = prev.fnbOrders.length + 1;

          if (culinaryItems.length > 0) {
            const ordId = `ORD-${String(runningIndex++).padStart(3, '0')}`;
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
            const rtlId = `RTL-${String(runningIndex++).padStart(3, '0')}`;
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

          return {
            ...prev,
            fnbOrders: [...newOrdersToInsert, ...prev.fnbOrders]
          };
        },
        `Pesanan baru ${createdIds.join(' & ')} (${customerName}) masuk ke unit terkait`,
        'emerald',
        createdIds[0]
      );

      if (autoAlignStaff) {
        if (districtItems.length > 0 && culinaryItems.length === 0) {
          setStaffRole('DISTRICT');
        } else {
          setStaffRole('DAPOERKU');
        }
      }

      return createdIds.join(' & ');
    },
    [persistAndBroadcast, autoAlignStaff]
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
    },
    [persistAndBroadcast]
  );

  // 8. Register a new Vehicle / Logistics Ticket (Domain-specific for LOGISTICS vs WORKSHOP)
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
          ? ['Masuk Antrean', 'Parkir Dermaga', 'Proses Bongkar Muat', 'Cek Surat Jalan', 'Selesai']
          : ['Masuk Antrean', 'Pengecekan & Servis', 'Ganti Oli/Sparepart', 'Uji Coba Akhir', 'Selesai'];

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
            : 'Mekanik Bengkel memanggil: Mohon konfirmasi penggantian sparepart di loket bengkel.',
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
      return newTicketId;
    },
    [persistAndBroadcast]
  );

  // 9. Add a new Catalog Item (Specific to Dapoerku/Jus or Toko Bangunan/Ritel Distrik)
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

      return newId;
    },
    [persistAndBroadcast]
  );

  // 10. Toggle Catalog Item Availability (Tersedia / Habis)
  const toggleCatalogItemAvailability = useCallback(
    (itemId) => {
      let itemName = '';
      let nextAvailable = true;
      persistAndBroadcast(
        (prev) => ({
          ...prev,
          catalogItems: prev.catalogItems.map((item) => {
            if (item.id !== itemId) return item;
            itemName = item.name;
            nextAvailable = item.available === false ? true : false;
            return {
              ...item,
              available: nextAvailable
            };
          })
        }),
        `Stok "${itemName}" diubah menjadi ${nextAvailable ? 'TERSEDIA' : 'HABIS'}`,
        nextAvailable ? 'emerald' : 'amber',
        itemId
      );
    },
    [persistAndBroadcast]
  );

  // 11. Reset Demo Data to Initial Seed
  const resetDemoData = useCallback(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_SEED_DATA));
    setDb(INITIAL_SEED_DATA);
    setSelectedTicketId('TRK-104');
    setCustomerSection('HOME');
    setStaffRole('LOGISTICS');
    triggerSyncPulse('Data demo di-reset ke kondisi awal (Initial Seed Data)', 'blue', 'TRK-104');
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
  const ctx = useContext(LadjuContext);
  if (!ctx) {
    throw new Error('useLadju must be used inside a LadjuProvider');
  }
  return ctx;
}
