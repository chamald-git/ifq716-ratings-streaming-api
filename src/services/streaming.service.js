import { config } from '../config/env.js';
import { fetchWithTimeout } from '../utils/fetchWithTimeout.js';
import { TtlCache } from '../utils/cache.js';

const cache = new TtlCache(config.cacheTtlMs);

export async function getStreamingByImdbId(imdbId) {
  const cacheKey = `stream:${imdbId.toLowerCase()}:${config.streaming.country}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const url = new URL(`https://${config.streaming.host}/shows/${encodeURIComponent(imdbId)}`);
  url.searchParams.set('country', config.streaming.country);

  const response = await fetchWithTimeout(
    url.toString(),
    {
      headers: {
        'x-rapidapi-key': config.streaming.apiKey,
        'x-rapidapi-host': config.streaming.host,
      },
    },
    config.upstreamTimeoutMs
  );

  if (!response.ok) {
    const error = new Error(`Streaming API responded with status ${response.status}`);
    error.status = response.status;
    throw error;
  }

  const data = await response.json();
  const streamingOptions = data.streamingOptions || {};
  cache.set(cacheKey, streamingOptions);
  return streamingOptions;
}