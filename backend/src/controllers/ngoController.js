export const getNGOs = async (req, res) => {
  try {
    return res.status(200).json({ ngos: [] });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getNGOById = async (req, res) => {
  try {
    const { id } = req.params;
    return res.status(200).json({ id, organizationName: 'Sample NGO' });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const verifyNGO = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    return res.status(200).json({ message: `NGO ${id} verification set to ${status}` });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export default {
  getNGOs,
  getNGOById,
  verifyNGO,
};
