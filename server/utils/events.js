const clients = new Set();

exports.subscribe = (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();

  res.write(`event: connected\ndata: ${JSON.stringify({ ok: true })}\n\n`);
  clients.add(res);

  const heartbeat = setInterval(() => {
    try {
      res.write(': ping\n\n');
    } catch {
      clearInterval(heartbeat);
      clients.delete(res);
    }
  }, 25000);

  req.on('close', () => {
    clearInterval(heartbeat);
    clients.delete(res);
  });
};

exports.broadcast = (type, payload = {}) => {
  const data = JSON.stringify({ type, ...payload, ts: Date.now() });
  for (const res of clients) {
    try {
      res.write(`event: ${type}\ndata: ${data}\n\n`);
    } catch {
      clients.delete(res);
    }
  }
};
