/**
 * Sample devices inserted only when the database has no devices yet.
 * Rates are stored in cents to avoid floating-point money maths.
 */
export const SEED_DEVICES = [
  { name: 'NEXUS PC-01', type: 'Gaming PC', hourlyRateCents: 600, status: 'available' },
  { name: 'NEXUS PC-02', type: 'Gaming PC', hourlyRateCents: 600, status: 'available' },
  { name: 'CONSOLE PS5-01', type: 'PlayStation 5', hourlyRateCents: 750, status: 'available' },
  { name: 'CONSOLE XBOX-01', type: 'Xbox Series X', hourlyRateCents: 700, status: 'available' },
  { name: 'VR RIG-01', type: 'VR Station', hourlyRateCents: 900, status: 'maintenance' },
];
