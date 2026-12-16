import { Router } from 'express';
import {
  cancelBooking,
  createBooking,
  getBooking,
  listBookings,
  quoteBooking,
} from '../services/booking-service.js';
import { parseId } from '../http-utils.js';

/** Register the /api/bookings endpoints. */
export function createBookingsRouter(db) {
  const router = Router();

  router.get('/', (req, res) => {
    res.json(listBookings(db, {
      status: req.query.status,
      deviceId: req.query.deviceId,
    }));
  });

  router.post('/quote', (req, res) => {
    res.json(quoteBooking(db, req.body ?? {}));
  });

  router.get('/:id', (req, res) => {
    res.json(getBooking(db, parseId(req.params.id)));
  });

  router.post('/', (req, res) => {
    const booking = createBooking(db, req.body ?? {});
    res.status(201).json(booking);
  });

  router.post('/:id/cancel', (req, res) => {
    res.json(cancelBooking(db, parseId(req.params.id)));
  });

  return router;
}
