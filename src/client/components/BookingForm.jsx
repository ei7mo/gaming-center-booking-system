import { useEffect, useState } from 'react';
import { api, formatMoney, nextHourInputValue } from '../api.js';

export default function BookingForm({ devices, selectedId, onSelectDevice, onBooked }) {
  const [customerName, setCustomerName] = useState('');
  const [startTime, setStartTime] = useState(nextHourInputValue);
  const [hours, setHours] = useState(1);
  const [quote, setQuote] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const device = devices.find((item) => item.id === Number(selectedId));

  useEffect(() => {
    let active = true;
    setQuote(null);

    const numericHours = Number(hours);
    if (!selectedId || !Number.isFinite(numericHours) || numericHours <= 0) {
      return () => {
        active = false;
      };
    }

    api
      .quote({ deviceId: Number(selectedId), hours: numericHours })
      .then((result) => {
        if (active) setQuote(result);
      })
      .catch((err) => {
        if (active) setError(err.message);
      });

    return () => {
      active = false;
    };
  }, [selectedId, hours]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      const booking = await api.createBooking({
        deviceId: Number(selectedId),
        customerName: customerName.trim(),
        startTime: new Date(startTime).toISOString(),
        hours: Number(hours),
      });
      setSuccess(`Booking #${booking.id} confirmed for ${booking.deviceName}.`);
      setCustomerName('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
      onBooked();
    }
  }

  return (
    <section className="panel booking-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Reservation</p>
          <h2>Book a session</h2>
        </div>
        <span className="panel-badge">{formatMoney(device?.hourlyRateCents)} / hr</span>
      </div>

      <form onSubmit={handleSubmit} className="booking-form" noValidate>
        <label className="field">
          <span>Device</span>
          <select
            value={selectedId ?? ''}
            onChange={(event) => onSelectDevice(Number(event.target.value))}
            required
          >
            {devices.filter((item) => item.status === 'available').map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} — {item.type}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Your name</span>
          <input
            type="text"
            value={customerName}
            onChange={(event) => setCustomerName(event.target.value)}
            placeholder="e.g. Alex Morgan"
            required
          />
        </label>

        <label className="field">
          <span>Starts at</span>
          <input
            type="datetime-local"
            value={startTime}
            onChange={(event) => setStartTime(event.target.value)}
            required
          />
        </label>

        <label className="field">
          <span>Duration (hours)</span>
          <input
            type="number"
            min="0.5"
            max="24"
            step="0.5"
            value={hours}
            onChange={(event) => setHours(event.target.value)}
            required
          />
        </label>

        <div className="quote-box" aria-live="polite">
          <div className="quote-row">
            <span>Session price</span>
            <strong>{formatMoney(quote?.totalCents)}</strong>
          </div>
          <div className="quote-row muted">
            <span>{quote?.discountLabel || 'Standard rate'}</span>
            <span>
              {quote?.discountCents
                ? `−${formatMoney(quote.discountCents)}`
                : formatMoney(quote?.subtotalCents)}
            </span>
          </div>
          <p className="quote-hint">10% off from 2 hours · 20% off from 4 hours</p>
        </div>

        {error && <p className="alert error" role="alert">{error}</p>}
        {success && <p className="alert success" role="status">{success}</p>}

        <button className="primary-button" type="submit" disabled={submitting || !device}>
          {submitting ? 'Reserving…' : 'Confirm booking'}
        </button>
      </form>
    </section>
  );
}
