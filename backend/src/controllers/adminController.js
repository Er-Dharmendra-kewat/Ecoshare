export const getDashboardStats = async (req, res) => {
  try {
    return res.status(200).json({
      totalUsers: 0,
      totalDonations: 0,
      verifiedNGOs: 0,
      activePickups: 0,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const manageUsers = async (req, res) => {
  try {
    return res.status(200).json({ users: [] });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const manageDonations = async (req, res) => {
  try {
    return res.status(200).json({ donations: [] });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export default {
  getDashboardStats,
  manageUsers,
  manageDonations,
};
