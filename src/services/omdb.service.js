import { config } from '../config/env.js';
import { HttpError } from '../utils/httpError.js';
import { fetchWithTimeout } from '../utils/fetchWithTimeout.js';
import { TtlCache } from '../utils/cache.js';

const cache = new TtlCache(config.cacheTtlMs);

function buildUrl(params) {
  const url = new URL(config.omdb.baseUrl);
  url.searchParams.set('apikey', config.omdb.apiKey);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }
  return url.toString();
}

async function omdbRequest(params, cacheKey) {
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  let response;
  try {
    response = await fetchWithTimeout(buildUrl(params), {}, config.upstreamTimeoutMs);
  } catch {
    throw new HttpError(500, 'The remote detail server returned an invalid response');
  }

  if (!response.ok) {
    throw new HttpError(500, 'The remote detail server returned an invalid response');
  }

  let data;
  try {
    data = await response.json();
  } catch {
    throw new HttpError(500, 'The remote detail server returned an invalid response');
  }

  cache.set(cacheKey, data);
  return data;
}

/** OMDb "By Search" — returns { Search, totalResults, Response } (passthrough). */
export function searchByTitle(title) {
  return omdbRequest({ s: title }, `search:${title.toLowerCase()}`);
}

/** OMDb "By ID" — returns the full detail object for an imdbID. */
export function getById(imdbId) {
  return omdbRequest({ i: imdbId }, `id:${imdbId.toLowerCase()}`);
}