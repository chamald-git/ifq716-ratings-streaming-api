import { HttpError } from '../utils/httpError.js';
import { sendError } from '../utils/respond.js';

function compile(pattern) {
  const keys = [];
  const normalised = pattern.replace(/\/+$/, '');
  const source = normalised.replace(/:([^/]+)/g, (_, key) => {
    keys.push(key);
    return '([^/]+)';
  });
  const regex = new RegExp(`^${source}/?$`);
  return { regex, keys };
}

export class Router {
  constructor() {
    this.routes = [];
  }

  register(method, pattern, handler) {
    const { regex, keys } = compile(pattern);
    this.routes.push({ method: method.toUpperCase(), regex, keys, handler });
    return this;
  }

  get(pattern, handler) {
    return this.register('GET', pattern, handler);
  }

  post(pattern, handler) {
    return this.register('POST', pattern, handler);
  }

  async handle(req, res) {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const pathname = url.pathname;

    const pathMatches = this.routes.filter((route) => route.regex.test(pathname));
    if (pathMatches.length === 0) {
      return sendError(res, 404, `Route not found: ${req.method} ${pathname}`);
    }

    const method = req.method.toUpperCase();
    const route = pathMatches.find((r) => r.method === method);
    if (!route) {
      return sendError(res, 405, `Method ${req.method} not allowed