import jwt from "jsonwebtoken";
import { getAccountRole } from "../services/accountService.js";

const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";
const COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

/**
 * Sign a JWT containing the user's id and role.
 */
export const generateToken = (user) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is missing in backend/.env");
  }

  return jwt.sign(
    {
      id: user._id.toString(),
      role: getAccountRole(user),
    },
    process.env.JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
};

/**
 * Attach the signed JWT as an httpOnly cookie on the response.
 * Supporting both httpOnly cookies and Bearer headers lets browser and API clients work cleanly.
 */
const getCookieSecurityOptions = (origin) => {
  const secure =
    process.env.NODE_ENV === "production" || origin?.startsWith("https://") === true;
  return {
    httpOnly: true,
    secure,
    sameSite: secure ? "none" : "lax",
  };
};

export const setTokenCookie = (res, token, origin) => {
  res.cookie("token", token, {
    ...getCookieSecurityOptions(origin),
    maxAge: COOKIE_MAX_AGE_MS,
  });
};

export const clearTokenCookie = (res, origin) => {
  res.clearCookie("token", getCookieSecurityOptions(origin));
};
