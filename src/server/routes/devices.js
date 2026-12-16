import { Router } from 'express';
import { getDevice, listDevices, setDeviceStatus } from '../services/booking-service.js';
import { parseId } from '../http-utils.js';

/** Register the /api/devices endpoints. */
export function createDevicesRouter(db) {
  const router = Router();

  router.get('/', (req, res) => {
    res.json(listDevices(db));
  });

  router.get('/:id', (req, res) => {
    res.json(getDevice(db, parseId(req.params.id)));
  });

  router.patch('/:id/status', (req, res) => {
    const device = setDeviceStatus(db, parseId(req.params.id), req.body?.status);
    res.json(device);
  });

  return router;
}
