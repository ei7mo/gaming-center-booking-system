const BASE_URL = '/api';

async function request(path, { method = 'GET', body, ...options } = {}) {
  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
    ...options,
  });

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(payload?.error || `Request failed with status ${response.status}`);
  }
  return payload;
}

/** Typed wrapper around the REST API used by every React page. */
export const api = {
  health: () => request('/health'),
  listDevices: () => request('/devices'),
  updateDeviceStatus: (id, status) =>
    request(`/devices/${id}/status`, { method: 'PATCH', body: { status } }),
  listBookings: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value) query.set(key, String(value));
    });
    const suffix = query.toString();
    return request(`/bookings${suffix ? `?${suffix}` : ''}`);
  },
  quote: (payload) => request('/bookings/quote', { method: 'POST', body: payload }),
  createBooking: (payload) => request('/bookings', { method: 'POST', body: payload }),
  cancelBooking: (id) => request(`/bookings/${id}/cancel`, { method: 'POST' }),
};

export function formatMoney(cents) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format((cents || 0) / 100);
}

export function formatDateTime(iso) {
  if (!iso) return '—';
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(iso));
}

/** Convert a Date to the value expected by <input type="datetime-local">. */
export function toLocalInputValue(date = new Date()) {
  const pad = (value) => String(value).padStart(2, '0');
  return [
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`,
    `${pad(date.getHours())}:${pad(date.getMinutes())}`,
  ].join('T');
}

/** Default start time: the beginning of the next hour. */
export function nextHourInputValue() {
  const date = new Date();
  date.setHours(date.getHours() + 1, 0, 0, 0);
  return toLocalInputValue(date);
}
