/**
 * In-memory sliding window rate limiter
 * Limits requests per IP (defaults to 10 requests per 1 minute)
 */
export const createRateLimiter = ({
  windowMs = 60 * 1000,
  maxRequests = 10,
  message = 'Too many requests from this IP, please try again in a minute.',
} = {}) => {
  const ipHits = new Map();

  // Periodic cleanup every 2 minutes
  setInterval(() => {
    const now = Date.now();
    for (const [ip, record] of ipHits.entries()) {
      if (now - record.startTime > windowMs) {
        ipHits.delete(ip);
      }
    }
  }, 2 * 60 * 1000).unref();

  return (req, res, next) => {
    // In test environment, allow bypassing rate limit if header present
    if (process.env.NODE_ENV === 'test' && req.headers['x-bypass-rate-limit'] === 'true') {
      return next();
    }

    const ip = req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown';
    const now = Date.now();

    let record = ipHits.get(ip);
    if (!record || now - record.startTime > windowMs) {
      record = {
        startTime: now,
        count: 1,
      };
      ipHits.set(ip, record);
      return next();
    }

    record.count += 1;
    if (record.count > maxRequests) {
      return res.status(429).json({
        message,
        retryAfterSeconds: Math.ceil((record.startTime + windowMs - now) / 1000),
      });
    }

    next();
  };
};

export const authRateLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  maxRequests: 10,
  message: 'Too many authentication attempts from this IP, please wait a minute before retrying.',
});

export const aiRateLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  maxRequests: 10,
  message: 'Too many AI requests from this IP, please wait a minute before retrying.',
});

export default authRateLimiter;
