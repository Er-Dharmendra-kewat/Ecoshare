import generateToken from '../utils/generateToken.js';

export const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    // Validate role
    const allowedRoles = ['admin', 'donor', 'ngo'];
    if (!allowedRoles.includes(role)) {
      return res.status(400).json({ message: 'Invalid role. Must be admin, donor, or ngo.' });
    }
    // Choose model based on role
    const models = {
      admin: (await import('../models/Admin.js')).default,
      donor: (await import('../models/Donor.js')).default,
      ngo: (await import('../models/NGO.js')).default,
    };
    const UserModel = models[role];
    // Check if email already exists
    const existing = await UserModel.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: 'Email already registered' });
    }
    // Hash password
    const bcrypt = (await import('bcrypt')).default;
    const hashed = await bcrypt.hash(password, 10);
    const user = new UserModel({
      name,
      email,
      password: hashed,
      role,
    });
    await user.save();
    const token = generateToken(user._id, role);
    return res.status(201).json({
      message: 'User registered successfully',
      token,
      user: { id: user._id, name, email, role },
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password, role } = req.body;
    const allowedRoles = ['admin', 'donor', 'ngo'];
    if (!allowedRoles.includes(role)) {
      return res.status(400).json({ message: 'Invalid role. Must be admin, donor, or ngo.' });
    }
    const models = {
      admin: (await import('../models/Admin.js')).default,
      donor: (await import('../models/Donor.js')).default,
      ngo: (await import('../models/NGO.js')).default,
    };
    const UserModel = models[role];
    const user = await UserModel.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    const bcrypt = (await import('bcrypt')).default;
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    const token = generateToken(user._id, role);
    return res.status(200).json({
      message: 'Login successful',
      token,
      user: { id: user._id, email: user.email, role },
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getMe = async (req, res) => {
  try {
    return res.status(200).json({ user: req.user });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export default {
  register,
  login,
  getMe,
};
