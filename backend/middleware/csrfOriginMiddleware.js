import { isAllowedClientOrigin } from "../utils/clientOrigins.js";

const UNSAFE_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

export const protectCookieRequests = (req, res, next) => {
  const origin = req.get("origin");
  if (!origin || !UNSAFE_METHODS.has(req.method)) {
    next();
    return;
  }

  if (!isAllowedClientOrigin(origin)) {
    res.status(403).json({
      success: false,
      message: "Request origin is not allowed.",
    });
    return;
  }

  next();
};
