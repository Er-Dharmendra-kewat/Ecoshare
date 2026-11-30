import jwt from 'jsonwebtoken';
import config from '../config/env.js';
import Admin from '../models/Admin.js';
import Donor from '../models/Donor.js';
import NGO from '../models/NGO.js';

const userModels = {
  admin: Admin,
  donor: Donor,
  ngo: NGO,
};

/**
 * Middleware auth(...allowedRoles)
 * Verifies JWT token, attaches req.user = { id, role }
 * Returns 401 if missing or invalid
 * Returns 403 if role is not allowed
 */
export const auth = (...allowedRoles) => {
  return async (req, res, next) => {
    try {
      let token;
      const authHeader = req.headers.authorization;

      if (authHeader && authHeader.startsWith('Bearer ')) {
        token = authHeader.split(' ')[1];
      }

      if (!token) {
        return res.status(401).json({ message: 'Authentication required. No token provided.' });
      }

      let decoded;
      try {
        decoded = jwt.verify(token, config.jwtSecret);
      } catch (err) {
        return res.status(401).json({ message: 'Invalid or expired token.' });
      }

      const user = {
        id: decoded.id,
        role: decoded.role,
      };

      const UserModel = userModels[user.role];
      if (!UserModel) {
        return res.status(401).json({ message: 'Invalid authentication token.' });
      }

      const account = await UserModel.findById(user.id);
      if (!account) {
        return res.status(401).json({ message: 'User account no longer exists.' });
      }

      if (user.role === 'ngo' && account.verification_status === 'rejected') {
        return res.status(403).json({ message: 'This NGO account has been rejected.' });
      }

      req.user = user;

      if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
        return res.status(403).json({
          message: `Forbidden. Role '${user.role}' is not authorized to access this resource.`,
        });
      }

      return next();
    } catch (error) {
      return next(error);
    }
  };
};

/**
 * Middleware to ensure NGO is verified before claiming donations
 */
export const requireVerifiedNGO = async (req, res, next) => {
  try {
    if (req.user?.role !== 'ngo') {
      return res.status(403).json({ message: 'Only NGOs can perform this action.' });
    }

    const ngo = await NGO.findById(req.user.id);
    if (!ngo) {
      return res.status(404).json({ message: 'NGO record not found.' });
    }

    if (ngo.verification_status === 'rejected') {
      return res.status(403).json({
        message: 'This NGO account has been rejected.',
        verification_status: ngo.verification_status,
      });
    }

    if (ngo.verification_status !== 'verified') {
      return res.status(403).json({
        message: 'Your NGO account is currently pending verification. You cannot claim donations until verified by an administrator.',
        verification_status: ngo.verification_status,
      });
    }

    req.ngo = ngo;
    next();
  } catch (error) {
    return res.status(500).json({ message: 'Error checking NGO verification status: ' + error.message });
  }
};

export const protect = auth();

export default auth;
