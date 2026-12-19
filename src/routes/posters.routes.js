import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promises as fs } from 'node:fs';
import { HttpError } from '../utils/httpError.js';
import { sendImage, sendJson } from '../utils/respond.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const POSTER_DIR = path.resolve(__dirname, '../../res/posters');

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47]);
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

const BAD_UPLOAD_MESSAGE =
  'A filetype other than png has been provided, or no imdbID has been provided';

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_UPLOAD_BYTES) {
        reject(new HttpError(400, BAD_UPLOAD_MESSAGE));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

export function registerPosterRoutes(router) {
  router.get('/posters/:imdbId', async (req, res, params) => {
    const imdbId = (params.imdbId || '').trim();
    if (!imdbId) throw new HttpError(400, 'You must supply an imdbID!');

    const file = path.join(POSTER_DIR, `${imdbId}.png`);
    let buffer;
    try {
      buffer = await fs.readFile(file);
    } catch {
      throw new HttpError(
        500,
        `ENOENT: no such file or directory, open 'res/posters/${imdbId}.png'`
      );
    }
    sendImage(res, buffer, 'image/png');
  });
  router.get('/posters', async () => {
    throw new HttpError(400, 'You must supply an imdbID!');
  });

  router.post('/posters/add/:imdbId', async (req, res, params) => {
    const imdbId = (params.imdbId || '').trim();
    if (!imdbId) throw new HttpError(400, BAD_UPLOAD_MESSAGE);

    const contentType = (req.headers['content-type'] || '').toLowerCase();
    const body = await readBody(req);

    const looksLikePng =
      contentType.includes('image/png') &&
      body.length >= 4 &&
      body.subarray(0, 4).equals(PNG_SIGNATURE);
    if (!looksLikePng) throw new HttpError(400, BAD_UPLOAD_MESSAGE);

    await fs.mkdir(POSTER_DIR, { recursive: true });
    await fs.writeFile(path.join(POSTER_DIR, `${imdbId}.png`), body);

    sendJson(res, 200, { error: false, message: 'Poster uploaded successfully' });
  });
  router.post('/posters/add', async () => {
    throw new HttpError(400, BAD_UPLOAD_MESSAGE);
  });
}