import { useEffect, useState } from 'react';
import { api } from '../api.js';
import DeviceCard from '../components/DeviceCard.jsx';
import BookingForm from '../components/BookingForm.jsx';

export default function DevicesPage() {
  const [devices, setDevices] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  async function load() {
    try {
      const data = await api.listDevices();
      setDevices(data);
      setError('');
      setSelectedId((current) => {
        if (current && data.some((device) => device.id === current && device.status === 'available')) {
          return current;
        }
        return data.find((device) => device.status === 'available')?.id ?? data[0]?.id ?? null;
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <>
      <section className="hero">
        <div>
          <p className="eyebrow">Welcome to NEXUS</p>
          <h1>Your station is waiting.</h1>
          <p className="hero-copy">
            Pick a device, choose your time and lock it in. Overlapping bookings are blocked
            automatically, and longer sessions get a better rate.
          </p>
        </div>
        <div className="hero-stat">
          <strong>{devices.filter((device) => device.status === 'available').length}</strong>
          <span>stations ready now</span>
        </div>
      </section>

      {error && <p className="alert error" role="alert">{error}</p>}

      <div className="devices-layout">
        <section className="devices-section">
          <div className="section-heading">
            <h2>Available stations</h2>
            <span>{loading ? 'Loading…' : `${devices.length} total`}</span>
          </div>

          <div className="device-grid">
            {devices.map((device) => (
              <DeviceCard
                key={device.id}
                device={device}
                selected={device.id === selectedId}
                onSelect={setSelectedId}
              />
            ))}
          </div>
        </section>

        <BookingForm
          devices={devices}
          selectedId={selectedId}
          onSelectDevice={setSelectedId}
          onBooked={load}
        />
      </div>
    </>
  );
}
