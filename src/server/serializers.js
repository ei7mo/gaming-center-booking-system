/** Convert a devices row into the public API shape. */
export function deviceDto(row) {
  return {
    id: row.id,
    name: row.name,
    type: row.type,
    hourlyRateCents: row.hourly_rate_cents,
    status: row.status,
  };
}

/** Convert a joined bookings/devices row into the public API shape. */
export function bookingDto(row) {
  return {
    id: row.id,
    deviceId: row.device_id,
    deviceName: row.device_name,
    customerName: row.customer_name,
    startTime: row.start_time,
    endTime: row.end_time,
    hours: row.hours,
    subtotalCents: row.subtotal_cents,
    discountRate: row.discount_rate,
    discountCents: row.discount_cents,
    totalCents: row.total_cents,
    status: row.status,
    createdAt: row.created_at,
  };
}
