import { useEffect, useState } from 'react';
import { api, formatDateTime, formatMoney } from '../api.js';

export default function AdminPage() {
  const [devices, setDevices] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(true);

  async function load() {
    try {
      const [deviceData, bookingData] = await Promise.all([
        api.listDevices(),
        api.listBookings(),
      ]);
      setDevices(deviceData);
      setBookings(bookingData);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function changeStatus(device, status) {
    setError('');
    setNotice('');
    try {
      const updated = await api.updateDeviceStatus(device.id, status);
      setDevices((current) => current.map((item) => (item.id === updated.id ? updated : item)));
      setNotice(`${updated.name} is now ${updated.status}.`);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <section className="hero compact">
        <div>
          <p className="eyebrow">Operations</p>
          <h1>Admin dashboard</h1>
          <p className="hero-copy">
            See every reservation and take a station offline when it needs maintenance.
          </p>
        </div>
      </section>

      {error && <p className="alert error" role="alert">{error}</p>}
      {notice && <p className="alert success" role="status">{notice}</p>}

      <section className="panel wide-panel">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">Fleet</p>
            <h2>Device status</h2>
          </div>
          <span className="panel-badge">{devices.length} devices</span>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Device</th>
                <th>Type</th>
                <th>Rate</th>
                <th>Current status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {devices.map((device) => (
                <tr key={device.id}>
                  <td>#{device.id}</td>
                  <td>{device.name}</td>
                  <td>{device.type}</td>
                  <td>{formatMoney(device.hourlyRateCents)}/hr</td>
                  <td><span className={`pill ${device.status}`}>{device.status}</span></td>
                  <td>
                    <button
                      type="button"
                      className="text-button"
                      onClick={() =>
                        changeStatus(
                          device,
                          device.status === 'available' ? 'maintenance' : 'available',
                        )
                      }
                    >
                      {device.status === 'available' ? 'Mark maintenance' : 'Mark available'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel wide-panel">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">Overview</p>
            <h2>All reservations</h2>
          </div>
          <span className="panel-badge">{bookings.length} bookings</span>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Device</th>
                <th>Customer</th>
                <th>Start</th>
                <th>End</th>
                <th>Total</th>
                <th>Status</th>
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
                  <td>{formatMoney(booking.totalCents)}</td>
                  <td><span className={`pill ${booking.status}`}>{booking.status}</span></td>
                </tr>
              ))}
              {!loading && bookings.length === 0 && (
                <tr>
                  <td colSpan="7" className="empty-row">No bookings recorded yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
