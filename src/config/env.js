import dotenv from 'dotenv';

dotenv.config({ quiet: true });

function required(name) {
  const value = process.env[name];
  if (!value || !value.trim()) {
    throw new Error(
      `Missing required environment variable: ${name}. ` +
        'Copy .env.example to .env and fill in your own keys.'
    );
  }
  return value.trim();
}

export const config = {
  port: Number(process.env.PORT) || 5000,

  omdb: {
    apiKey: required('OMDB_API_KEY'),
    baseUrl: process.env.OMDB_BASE_URL || 'https://www.omdbapi.com/',
  },

  streaming: {
    apiKey: required('RAPIDAPI_KEY'),
    host: process.env.RAPIDAPI_HOST || 'streaming-availability.p.rapidapi.com',
    country: (process.env.STREAMING_COUNTRY || 'us').toLowerCase(),
  },

  upstreamTimeoutMs: Number(process.env.UPSTREAM_TIMEOUT_MS) || 8000,
  cacheTtlMs: Number(process.env.CACHE_TTL_MS) || 300000,
};