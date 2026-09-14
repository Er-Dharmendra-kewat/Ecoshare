import generateToken from '../utils/generateToken.js';

export const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    // Registration logic placeholder
    const token = generateToken('mock_id', role || 'donor');
    return res.status(201).json({
      message: 'User registered successfully',
      token,
      user: { name, email, role: role || 'donor' },
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email } = req.body;
    // Login logic placeholder
    const token = generateToken('mock_id', 'donor');
    return res.status(200).json({
      message: 'Login successful',
      token,
      user: { email, role: 'donor' },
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
