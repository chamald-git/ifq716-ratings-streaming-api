import { HttpError } from '../utils/httpError.js';
import { sendJson } from '../utils/respond.js';
import { searchByTitle } from '../services/omdb.service.js';
import { getMovieData } from '../services/combine.service.js';

export function registerMovieRoutes(router) {
  router.get('/movies/search/:title', async (req, res, params) => {
    const title = (params.title || '').trim();
    if (!title) throw new HttpError(400, 'You must supply a title!');
    const data = await searchByTitle(title);
    sendJson(res, 200, data);
  });
  router.get('/movies/search', async () => {
    throw new HttpError(400, 'You must supply a title!');
  });

  router.get('/movies/data/:imdbId', async (req, res, params) => {
    const imdbId = (params.imdbId || '').trim();
    if (!imdbId) throw new HttpError(400, 'You must supply an imdbID!');
    const data = await getMovieData(imdbId);
    sendJson(res, 200, data);
  });
  router.get('/movies/data', async () => {
    throw new HttpError(400, 'You must supply an imdbID!');
  });
}