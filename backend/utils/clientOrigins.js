const VERCEL_PREVIEW_ORIGIN =
  /^https:\/\/ecoshare-frontend-[a-z0-9]+-er-dharmendra-kewats-projects\.vercel\.app$/;

export const isAllowedClientOrigin = (origin) => {
  if (!origin) return false;

  const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  return (
    allowedOrigins.includes(origin) || VERCEL_PREVIEW_ORIGIN.test(origin)
  );
};
