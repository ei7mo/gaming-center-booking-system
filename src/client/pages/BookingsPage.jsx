import { useEffect, useState } from 'react';
import { api, formatDateTime, formatMoney } from '../api.js';

const filters = [
  { value: 'all', label: 'All' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'cancelled', label: 'Cancelled' },
];

export default function BookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter] = useState('all');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(true);

  async function load(nextFilter = filter) {
    setLoading(true);
    try {
      const params = nextFilter === 'all' ? {} : { status: nextFilter };
      setBookings(await api.listBookings(params));
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load(filter);
  }, [filter]);

  async function cancel(id) {
    setError('');
    setNotice('');
    try {
      await api.cancelBooking(id);
      setNotice(`Booking #${id} was cancelled. The station is available again.`);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="panel wide-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Schedule</p>
          <h1>Bookings</h1>
        </div>
        <div className="filter-group" role="group" aria-label="Filter bookings">
          {filters.map((item) => (
            <button
              key={item.value}
              type="button"
              className={filter === item.value ? 'filter active' : 'filter'}
              onClick={() => setFilter(item.value)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="alert error" role="alert">{error}</p>}
      {notice && <p className="alert success" role="status">{notice}</p>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Device</th>
              <th>Customer</th>
              <th>Start</th>
              <th>End</th>
              <th>Hours</th>
              <th>Total</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {bookings.map((booking) => (
              <tr key={booking.id}>
                <td>#{booking.id}</td>
                <td>{booking.deviceName}</td>
                <td>{booking.customerName}</td>
                <td>{formatDateTime(booking.startTime)}</td>
                <td>{formatDateTime(booking.endTime)}</td>
                <td>{booking.hours}</td>
                <td>{formatMoney(booking.totalCents)}</td>
                <td>
                  <span className={`pill ${booking.status}`}>{booking.status}</span>
                </td>
                <td>
                  {booking.status === 'confirmed' && (
                    <button
                      type="button"
                      className="text-button danger"
                      onClick={() => cancel(booking.id)}
                    >
                      Cancel
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {!loading && bookings.length === 0 && (
              <tr>
                <td colSpan="9" className="empty-row">No bookings match this filter yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
