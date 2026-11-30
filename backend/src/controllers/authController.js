import bcryptjs from 'bcryptjs';
import Donor from '../models/Donor.js';
import NGO from '../models/NGO.js';
import Admin from '../models/Admin.js';
import generateToken from '../utils/generateToken.js';

/**
 * Check if an email is already registered across any role
 */
const findUserByEmailAcrossModels = async (email) => {
  const normalizedEmail = email.toLowerCase().trim();
  const [donor, ngo, admin] = await Promise.all([
    Donor.findOne({ email: normalizedEmail }),
    NGO.findOne({ email: normalizedEmail }),
    Admin.findOne({ email: normalizedEmail }),
  ]);
  return donor || ngo || admin;
};

/**
 * Format user payload without password_hash
 */
const sanitizeUser = (userDoc, role) => {
  const userObj = userDoc.toObject ? userDoc.toObject() : { ...userDoc };
  delete userObj.password_hash;
  delete userObj.password;

  return {
    id: userObj._id,
    _id: userObj._id,
    name: userObj.name,
    email: userObj.email,
    role,
    phone: userObj.phone || userObj.phone_number || '',
    phone_number: userObj.phone_number || userObj.phone || '',
    address: userObj.address || '',
    latitude: userObj.latitude ?? null,
    longitude: userObj.longitude ?? null,
    profile_image: userObj.profile_image || '',
    certification_doc: userObj.certification_doc || '',
    verification_status: userObj.verification_status || (role === 'ngo' ? 'pending' : undefined),
    createdAt: userObj.createdAt,
  };
};

/**
 * POST /api/auth/register
 */
export const register = async (req, res) => {
  try {
    const {
      role,
      name,
      email,
      password,
      phone,
      address,
      latitude,
      longitude,
    } = req.body;

    // Validate role: only 'donor' or 'ngo' allowed (admins created by seed script)
    if (!role || !['donor', 'ngo'].includes(role)) {
      return res.status(400).json({
        message: 'Invalid role. Only donor and ngo registrations are allowed.',
      });
    }

    // Validate required fields
    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Name is required.' });
    }

    if (!email || !email.trim()) {
      return res.status(400).json({ message: 'Email is required.' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return res.status(400).json({ message: 'Please provide a valid email address.' });
    }

    if (!password || password.length < 8) {
      return res.status(400).json({
        message: 'Password must be at least 8 characters long.',
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Check duplicate email
    const existingUser = await findUserByEmailAcrossModels(normalizedEmail);
    if (existingUser) {
      return res.status(409).json({
        message: 'An account with this email already exists.',
      });
    }

    // NGO specific validation: certification_doc upload is required
    let certDocPath = '';
    if (role === 'ngo') {
      if (req.file) {
        certDocPath = `/uploads/${req.file.filename}`;
      } else if (req.body.certification_doc) {
        certDocPath = req.body.certification_doc;
      } else {
        return res.status(400).json({
          message: 'NGO registration requires a certification document upload (PDF/JPG/PNG, max 8 MB).',
        });
      }
    }

    // Hash password with bcryptjs (10 rounds)
    const password_hash = await bcryptjs.hash(password, 10);

    let newUser;
    if (role === 'donor') {
      newUser = await Donor.create({
        name: name.trim(),
        email: normalizedEmail,
        phone: phone || '',
        address: address || '',
        profile_image: '',
        password_hash,
      });
    } else if (role === 'ngo') {
      newUser = await NGO.create({
        name: name.trim(),
        email: normalizedEmail,
        phone_number: phone || '',
        address: address || '',
        latitude: latitude ? parseFloat(latitude) : null,
        longitude: longitude ? parseFloat(longitude) : null,
        certification_doc: certDocPath,
        verification_status: 'pending',
        password_hash,
      });
    }

    const token = generateToken(newUser._id, role);
    const sanitized = sanitizeUser(newUser, role);

    return res.status(201).json({
      message: 'Registration successful',
      token,
      user: sanitized,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }
    return res.status(500).json({ message: 'Registration failed: ' + error.message });
  }
};

/**
 * POST /api/auth/login
 */
export const login = async (req, res) => {
  try {
    const { role, email, password } = req.body;

    if (!role || !['donor', 'ngo', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Role must be donor, ngo, or admin.' });
    }

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const normalizedEmail = email.toLowerCase().trim();

    let userModel;
    if (role === 'donor') userModel = Donor;
    else if (role === 'ngo') userModel = NGO;
    else if (role === 'admin') userModel = Admin;

    const user = await userModel.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(401).json({ message: 'Wrong email or password' });
    }

    const isMatch = await bcryptjs.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Wrong email or password' });
    }

    const token = generateToken(user._id, role);
    const sanitized = sanitizeUser(user, role);

    return res.status(200).json({
      message: 'Login successful',
      token,
      user: sanitized,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Login failed: ' + error.message });
  }
};

/**
 * GET /api/auth/me
 */
export const getMe = async (req, res) => {
  try {
    const { id, role } = req.user;

    let userModel;
    if (role === 'donor') userModel = Donor;
    else if (role === 'ngo') userModel = NGO;
    else if (role === 'admin') userModel = Admin;

    const user = await userModel.findById(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.status(200).json({
      user: sanitizeUser(user, role),
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch user session: ' + error.message });
  }
};

export default {
  register,
  login,
  getMe,
};
