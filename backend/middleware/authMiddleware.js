import jwt from "jsonwebtoken";
import {
  findAccountById,
  serializeAccount,
} from "../services/accountService.js";

/**
 * Protect routes by verifying a JWT from either:
 * 1. An httpOnly cookie named "token"
 * 2. The "Authorization: Bearer <token>" request header
 */
export const protect = async (req, res, next) => {
  try {
    let token = req.cookies?.token;

    if (!token && req.headers.authorization?.startsWith("Bearer ")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Not authorized. Please log in first.",
      });
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing in backend/.env");
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const account = await findAccountById(
      decoded.id,
      decoded.role,
      "+passwordChangedAt"
    );
    if (!account) {
      return res.status(401).json({
        success: false,
        message: "User belonging to this token no longer exists.",
      });
    }

    if (!account.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account has been blocked by an administrator.",
      });
    }

    if (
      account.passwordChangedAt &&
      decoded.iat < Math.floor(account.passwordChangedAt.getTime() / 1000)
    ) {
      return res.status(401).json({
        success: false,
        message: "Your password changed. Please sign in again.",
      });
    }

    req.user = serializeAccount(account);
    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired token. Please log in again.",
      });
    }
    next(error);
  }
};
