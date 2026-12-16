/**
 * Error type that carries an HTTP status and a stable machine-readable code.
 * Service modules throw this instead of writing responses so they stay testable.
 */
export class HttpError extends Error {
  /**
   * @param {number} status HTTP status code.
   * @param {string} message Human-readable message returned to the client.
   * @param {string} [code] Stable error code for clients and tests.
   */
  constructor(status, message, code = 'ERROR') {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.code = code;
  }
}
