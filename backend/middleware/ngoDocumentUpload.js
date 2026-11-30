import multer from "multer";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, callback) => {
    const allowed = ["application/pdf", "image/jpeg", "image/png"];
    if (!allowed.includes(file.mimetype)) {
      callback(new Error("NGO documents must be a PDF, JPEG, or PNG file."));
      return;
    }
    callback(null, true);
  },
});

export const uploadNgoDocument = (req, res, next) => {
  upload.single("registrationDocument")(req, res, (error) => {
    if (error) {
      const message =
        error.code === "LIMIT_FILE_SIZE"
          ? "NGO documents must be smaller than 10 MB."
          : error.message || "File upload failed.";
      res.status(400).json({ success: false, message });
      return;
    }
    next();
  });
};
