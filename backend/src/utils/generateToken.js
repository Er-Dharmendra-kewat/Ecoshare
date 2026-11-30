import jwt from 'jsonwebtoken';
import config from '../config/env.js';

export const generateToken = (userId, role) => {
  return jwt.sign(
    { id: userId.toString(), role },
    config.jwtSecret,
    { expiresIn: config.jwtExpire || '7d' }
  );
};

export default generateToken;
