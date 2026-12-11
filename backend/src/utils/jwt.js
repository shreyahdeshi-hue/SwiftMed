import jwt from "jsonwebtoken";

const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET environment variable is not configured");
  }
  return secret;
};

/**
 * Generates a signed JWT for an authenticated user.
 */
export const generateToken = (payload, options = {}) => {
  const secret = getJwtSecret();
  const expiresIn = options.expiresIn || process.env.JWT_EXPIRES_IN || "24h";

  return jwt.sign(payload, secret, { expiresIn });
};

/**
 * Verifies a JWT and returns the decoded payload.
 * Throws TokenExpiredError or JsonWebTokenError on failure.
 */
export const verifyToken = (token) => {
  const secret = getJwtSecret();
  return jwt.verify(token, secret);
};
