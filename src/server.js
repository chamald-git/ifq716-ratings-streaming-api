import http from 'node:http';
import { config } from './config/env.js';
import { Router } from './router/router.js';
import { applyCors } from './middleware/cors.js';
import { sendError } from './utils/respond.js';
import { registerMovieRoutes } from './routes/movies.routes.js';
import { registerPosterRoutes } from './routes/posters.routes.js';

const router = new Router();
registerMovieRoutes(router);
registerPosterRoutes(router);

const server = http.createServer(async (req, res) => {
  try {
    const isPreflight = applyCors(req, res);
    if (isPreflight) return;

    await router.handle(req, res);
  } catch (err) {
    console.error('Fatal request error:', err);
    if (!res.headersSent) sendError(res, 500, 'An internal error has occurred');
  }
});

server.listen(config.port, () => {
  console.log(
    `IFQ716 "Ratings and Streaming API" listening on http://localhost:${config.port}`
  );
});