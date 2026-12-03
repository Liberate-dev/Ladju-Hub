// Pure Data Mappers (Snake Case PostgreSQL <-> Camel Case Domain Entities)

export function mapTicketFromDb(row) {
  if (!row) return null;
  return {
    ticketId: row.ticket_id,
    customerName: row.customer_name,
    personaType: row.persona_type,
    personaLabel: row.persona_label,
    serviceUnit: row.service_unit,
    cargoDetail: row.cargo_detail || '',
    vehicleNo: row.vehicle_no,
    waitingSpot: row.waiting_spot,
    status: row.status,
    stepIndex: Number(row.step_index ?? 0),
    steps: Array.isArray(row.steps) ? row.steps : [],
    estimatedMinutesLeft: Number(row.estimated_minutes_left ?? 0),
    needConfirmation: Boolean(row.need_confirmation),
    confirmationNote: row.confirmation_note || '',
    needAssistance: Boolean(row.need_assistance),
    assistanceNote: row.assistance_note || '',
    updatedAt: row.updated_at || '',
    createdAtTs: row.created_at_ts || null
  };
}

export function mapTicketToDb(ticket) {
  return {
    ticket_id: ticket.ticketId,
    customer_name: ticket.customerName,
    persona_type: ticket.personaType,
    persona_label: ticket.personaLabel,
    service_unit: ticket.serviceUnit,
    cargo_detail: ticket.cargoDetail || '',
    vehicle_no: ticket.vehicleNo,
    waiting_spot: ticket.waitingSpot,
    status: ticket.status,
    step_index: ticket.stepIndex,
    steps: ticket.steps,
    estimated_minutes_left: ticket.estimatedMinutesLeft,
    need_confirmation: Boolean(ticket.needConfirmation),
    confirmation_note: ticket.confirmationNote || '',
    need_assistance: Boolean(ticket.needAssistance),
    assistance_note: ticket.assistanceNote || '',
    updated_at: ticket.updatedAt || ''
  };
}

export function mapOrderFromDb(row) {
  if (!row) return null;
  return {
    orderId: row.order_id,
    orderScope: row.order_scope,
    ticketId: row.ticket_id,
    customerName: row.customer_name,
    vehicleNo: row.vehicle_no || '',
    deliverySpot: row.delivery_spot,
    items: Array.isArray(row.items) ? row.items : [],
    totalPrice: Number(row.total_price ?? 0),
    paymentMethod: row.payment_method,
    status: row.status,
    createdAt: row.created_at || '',
    createdAtTs: row.created_at_ts || null
  };
}

export function mapOrderToDb(order) {
  return {
    order_id: order.orderId,
    order_scope: order.orderScope,
    ticket_id: order.ticketId,
    customer_name: order.customerName,
    vehicle_no: order.vehicleNo || '',
    delivery_spot: order.deliverySpot,
    items: order.items,
    total_price: order.totalPrice,
    payment_method: order.paymentMethod,
    status: order.status,
    created_at: order.createdAt || ''
  };
}

export function mapCatalogFromDb(row) {
  if (!row) return null;
  return {
    id: row.id,
    group: row.group_name,
    category: row.category,
    name: row.name,
    price: Number(row.price ?? 0),
    badge: row.badge || '',
    desc: row.description || '',
    prepTime: row.prep_time || '',
    available: row.available !== false
  };
}

export function mapCatalogToDb(item) {
  return {
    id: item.id,
    group_name: item.group,
    category: item.category,
    name: item.name,
    price: item.price,
    badge: item.badge || '',
    description: item.desc || '',
    prep_time: item.prepTime || '',
    available: item.available !== false
  };
}
