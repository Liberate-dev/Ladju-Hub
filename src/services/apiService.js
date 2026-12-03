import { supabase, isSupabaseConfigured } from './supabaseClient';
import {
  mapTicketFromDb,
  mapTicketToDb,
  mapOrderFromDb,
  mapOrderToDb,
  mapCatalogFromDb,
  mapCatalogToDb
} from './mappers';

export const apiService = {
  isConfigured() {
    return isSupabaseConfigured && supabase !== null;
  },

  async loginMitra(username, password) {
    if (!this.isConfigured()) {
      return { offline: true };
    }

    const { data, error } = await supabase.rpc('login_mitra', {
      p_username: username,
      p_password: password
    });

    if (error) {
      console.error('[Supabase Auth RPC Error]', error.message);
      throw new Error('Gagal terhubung ke autentikasi Supabase.');
    }

    if (!data || !data.success) {
      throw new Error(data?.message || 'Username atau kata sandi salah.');
    }

    return {
      success: true,
      user: data.user,
      token: `sb-mitra-${data.user.id}-${Date.now()}`
    };
  },

  async fetchInitialData() {
    if (!this.isConfigured()) {
      return null;
    }

    try {
      const [ticketsRes, ordersRes, catalogRes] = await Promise.all([
        supabase.from('tickets').select('*').order('created_at_ts', { ascending: true }),
        supabase.from('orders').select('*').order('created_at_ts', { ascending: false }),
        supabase.from('catalog_items').select('*').order('created_at_ts', { ascending: false })
      ]);

      if (ticketsRes.error) throw ticketsRes.error;
      if (ordersRes.error) throw ordersRes.error;
      if (catalogRes.error) throw catalogRes.error;

      return {
        activeTickets: (ticketsRes.data || []).map(mapTicketFromDb),
        fnbOrders: (ordersRes.data || []).map(mapOrderFromDb),
        catalogItems: (catalogRes.data || []).map(mapCatalogFromDb)
      };
    } catch (err) {
      console.warn('[Supabase] Gagal memuat data awal, beralih ke localStorage fallback:', err.message);
      return null;
    }
  },

  async updateTicketFields(ticketId, fields) {
    if (!this.isConfigured()) return null;

    const dbPatch = {};
    if (fields.stepIndex !== undefined) dbPatch.step_index = fields.stepIndex;
    if (fields.status !== undefined) dbPatch.status = fields.status;
    if (fields.estimatedMinutesLeft !== undefined) dbPatch.estimated_minutes_left = fields.estimatedMinutesLeft;
    if (fields.needConfirmation !== undefined) dbPatch.need_confirmation = fields.needConfirmation;
    if (fields.confirmationNote !== undefined) dbPatch.confirmation_note = fields.confirmationNote;
    if (fields.needAssistance !== undefined) dbPatch.need_assistance = fields.needAssistance;
    if (fields.assistanceNote !== undefined) dbPatch.assistance_note = fields.assistanceNote;
    if (fields.updatedAt !== undefined) dbPatch.updated_at = fields.updatedAt;

    const { data, error } = await supabase
      .from('tickets')
      .update(dbPatch)
      .eq('ticket_id', ticketId)
      .select()
      .single();

    if (error) {
      console.error('[Supabase updateTicketFields Error]', error.message);
      return null;
    }
    return mapTicketFromDb(data);
  },

  async registerTicket(ticket) {
    if (!this.isConfigured()) return null;

    const { data, error } = await supabase
      .from('tickets')
      .insert(mapTicketToDb(ticket))
      .select()
      .single();

    if (error) {
      console.error('[Supabase registerTicket Error]', error.message);
      return null;
    }
    return mapTicketFromDb(data);
  },

  async createOrders(orders) {
    if (!this.isConfigured() || !orders?.length) return null;

    const rows = orders.map(mapOrderToDb);
    const { data, error } = await supabase.from('orders').insert(rows).select();

    if (error) {
      console.error('[Supabase createOrders Error]', error.message);
      return null;
    }
    return (data || []).map(mapOrderFromDb);
  },

  async updateOrderStatus(orderId, status) {
    if (!this.isConfigured()) return null;

    const { data, error } = await supabase
      .from('orders')
      .update({ status })
      .eq('order_id', orderId)
      .select()
      .single();

    if (error) {
      console.error('[Supabase updateOrderStatus Error]', error.message);
      return null;
    }
    return mapOrderFromDb(data);
  },

  async addCatalogItem(item) {
    if (!this.isConfigured()) return null;

    const { data, error } = await supabase
      .from('catalog_items')
      .insert(mapCatalogToDb(item))
      .select()
      .single();

    if (error) {
      console.error('[Supabase addCatalogItem Error]', error.message);
      return null;
    }
    return mapCatalogFromDb(data);
  },

  async updateCatalogStock(itemId, available) {
    if (!this.isConfigured()) return null;

    const { data, error } = await supabase
      .from('catalog_items')
      .update({ available })
      .eq('id', itemId)
      .select()
      .single();

    if (error) {
      console.error('[Supabase updateCatalogStock Error]', error.message);
      return null;
    }
    return mapCatalogFromDb(data);
  },

  subscribeRealtime({ onTicketChange, onOrderChange, onCatalogChange, onStatus }) {
    if (!this.isConfigured()) return null;

    const channel = supabase
      .channel('ladju-hub-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'tickets' },
        (payload) => {
          const row = payload.new && Object.keys(payload.new).length ? payload.new : payload.old;
          const mapped = mapTicketFromDb(row);
          if (mapped && onTicketChange) onTicketChange(payload.eventType, mapped);
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders' },
        (payload) => {
          const row = payload.new && Object.keys(payload.new).length ? payload.new : payload.old;
          const mapped = mapOrderFromDb(row);
          if (mapped && onOrderChange) onOrderChange(payload.eventType, mapped);
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'catalog_items' },
        (payload) => {
          const row = payload.new && Object.keys(payload.new).length ? payload.new : payload.old;
          const mapped = mapCatalogFromDb(row);
          if (mapped && onCatalogChange) onCatalogChange(payload.eventType, mapped);
        }
      )
      .subscribe((status) => {
        if (onStatus) onStatus(status);
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }
};
