import Donation from '../models/Donation.js';

export const getDonations = async (req, res) => {
  try {
    return res.status(200).json({ donations: [] });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getDonationById = async (req, res) => {
  try {
    const { id } = req.params;
    return res.status(200).json({ id, title: 'Sample Donation', status: 'available' });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const createDonation = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      quantity,
      expiryDate,
      images,
      location,
    } = req.body;

    const donation = await Donation.create({
      donor: req.user.id,
      title,
      description,
      category,
      quantity,
      expiryDate,
      images,
      location,
    });

    return res.status(201).json({ message: 'Donation created successfully', donation });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const updateDonation = async (req, res) => {
  try {
    const { id } = req.params;
    return res.status(200).json({ message: `Donation ${id} updated successfully` });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const deleteDonation = async (req, res) => {
  try {
    const { id } = req.params;
    return res.status(200).json({ message: `Donation ${id} deleted successfully` });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const claimDonation = async (req, res) => {
  try {
    const { id } = req.params;
    return res.status(200).json({ message: `Donation ${id} claimed successfully` });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export default {
  getDonations,
  getDonationById,
  createDonation,
  updateDonation,
  deleteDonation,
  claimDonation,
};
