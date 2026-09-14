import imageRecognitionService from '../services/imageRecognitionService.js';
import ocrService from '../services/ocrService.js';
import chatService from '../services/chatService.js';

export const analyzeImage = async (req, res) => {
  try {
    const result = await imageRecognitionService.analyzeFoodImage(req.file?.path);
    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const extractOcr = async (req, res) => {
  try {
    const result = await ocrService.extractExpiryDate(req.file?.path);
    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const chatWithAssistant = async (req, res) => {
  try {
    const { message, context } = req.body;
    const response = await chatService.handleChatQuery(message, context);
    return res.status(200).json(response);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export default {
  analyzeImage,
  extractOcr,
  chatWithAssistant,
};
