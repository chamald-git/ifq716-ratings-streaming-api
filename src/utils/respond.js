
export function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(body);
}


export function sendError(res, statusCode, message) {
  sendJson(res, statusCode, { error: true, message });
}

export function sendImage(res, buffer, contentType = 'image/png') {
  res.writeHead(200, {
    'Content-Type': contentType,
    'Content-Length': buffer.length,
  });
  res.end(buffer);
}