import { formatMoney } from '../api.js';

export default function DeviceCard({ device, selected, onSelect }) {
  const available = device.status === 'available';

  return (
    <button
      type="button"
      className={`device-card ${selected ? 'selected' : ''} ${available ? '' : 'unavailable'}`}
      onClick={() => onSelect(device.id)}
      disabled={!available}
      aria-pressed={selected}
    >
      <span className={`status-dot ${available ? 'online' : 'offline'}`} />
      <span className="device-icon" aria-hidden="true">
        {device.type.toLowerCase().includes('playstation') || device.type.toLowerCase().includes('xbox')
          ? '🎮'
          : device.type.toLowerCase().includes('vr')
            ? '🥽'
            : '🖥️'}
      </span>
      <span className="device-name">{device.name}</span>
      <span className="device-type">{device.type}</span>
      <span className="device-rate">{formatMoney(device.hourlyRateCents)} / hour</span>
      <span className="device-status">
        {available ? (selected ? 'Selected for booking' : 'Available') : 'Under maintenance'}
      </span>
    </button>
  );
}
