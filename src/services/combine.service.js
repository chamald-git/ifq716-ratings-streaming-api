import { getById } from './omdb.service.js';
import { getStreamingByImdbId } from './streaming.service.js';

export async function getMovieData(imdbId) {
  const details = await getById(imdbId); // OMDb failure throws HttpError(500)

  let streamingInfo;
  try {
    streamingInfo = await getStreamingByImdbId(imdbId);
  } catch (err) {
    streamingInfo = {
      error: true,
      message: 'Streaming availability is currently unavailable for this title.',
    };
  }

  return { details, streamingInfo };
}