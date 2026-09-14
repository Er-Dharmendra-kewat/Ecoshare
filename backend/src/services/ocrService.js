export const extractExpiryDate = async (filePath) => {
  // OCR extraction placeholder (e.g. Tesseract / Google Cloud Vision)
  return {
    rawText: 'EXP 2026-10-15',
    extractedDate: '2026-10-15',
    confidence: 0.89,
  };
};

export default {
  extractExpiryDate,
};
