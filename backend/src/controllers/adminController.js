import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import NGO from '../models/NGO.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadDir = path.resolve(__dirname, '../uploads');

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

export const getNGOCertification = async (req, res, next) => {
  try {
    const ngo = await NGO.findById(req.params.id).select('certification_doc');
    if (!ngo?.certification_doc) {
      return res.status(404).json({ message: 'Certification document not found.' });
    }

    const filename = path.basename(ngo.certification_doc);
    const certificationDir = path.resolve(uploadDir, 'certifications');
    const certificationPath = path.resolve(certificationDir, filename);
    const legacyPath = path.resolve(uploadDir, filename);
    const documentPath = fs.existsSync(certificationPath) ? certificationPath : legacyPath;

    if (!documentPath.startsWith(`${uploadDir}${path.sep}`) || !fs.existsSync(documentPath)) {
      return res.status(404).json({ message: 'Certification document not found.' });
    }

    return res.sendFile(documentPath);
  } catch (error) {
    return next(error);
  }
};

export default {
  getDashboardStats,
  manageUsers,
  manageDonations,
  getNGOCertification,
};
