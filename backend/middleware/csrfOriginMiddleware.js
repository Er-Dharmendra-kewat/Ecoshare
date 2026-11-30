const UNSAFE_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

export const protectCookieRequests = (req, res, next) => {
  const origin = req.get("origin");
  if (!origin || !UNSAFE_METHODS.has(req.method)) {
    next();
    return;
  }

  const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  if (!allowedOrigins.includes(origin)) {
    res.status(403).json({
      success: false,
      message: "Request origin is not allowed.",
    });
    return;
  }

  next();
};
