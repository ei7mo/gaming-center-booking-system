import { HttpError } from './errors.js';

/** Parse a route id and reject values that cannot address a resource. */
export function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw new HttpError(400, 'A positive numeric id is required.', 'VALIDATION_ERROR');
  }
  return id;
}
