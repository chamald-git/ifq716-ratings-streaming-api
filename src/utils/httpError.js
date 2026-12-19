/**
 * An error that carries an HTTP status code and a client-safe message.
 * Handlers/services throw these; the router converts them into the
 * { error: true, message } envelope with the right status code.
 */
export class HttpError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.name = 'HttpError';
    this.statusCode = statusCode;
  }
}