import rateLimit from "express-rate-limit";

/**
 * Limit repeated login and registration attempts to protect against brute-force attacks.
 * Disabled in NODE_ENV="test" so automated test suites do not hit rate limits.
 */
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // max 20 requests per IP per 15-minute window
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === "test",
  message: {
    success: false,
    message: "Too many authentication attempts. Please try again after 15 minutes.",
  },
});

/** Slightly higher cap for AI photo analysis and chat search. */
export const aiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === "test",
  message: {
    success: false,
    message: "Too many AI requests. Please wait a few minutes, or fill the form / browse manually.",
  },
});

export const mapsRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === "test",
  message: {
    success: false,
    message: "Too many map requests. Please wait a few minutes and try again.",
  },
});
