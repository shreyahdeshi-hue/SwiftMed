import rateLimit from "express-rate-limit";

/**
 * Creates a rate limiter for authentication endpoints (login & registration).
 */
export const createAuthRateLimiter = (maxRequests) => {
  const limit =
    maxRequests ||
    (process.env.AUTH_RATE_LIMIT_MAX
      ? Number(process.env.AUTH_RATE_LIMIT_MAX)
      : 20);

  return rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message: "Too many authentication requests. Please try again later.",
    },
  });
};

export const authRateLimiter = createAuthRateLimiter();
