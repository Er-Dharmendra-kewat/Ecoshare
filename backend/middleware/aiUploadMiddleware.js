import multer from "multer";

/**
 * Keeps the uploaded photo in memory so it can be sent directly to OpenAI.
 */
const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_FILE_SIZE_MB = 5;

const upload = multer({
  storage: multer.memoryStorage(),
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Invalid file type. Only JPEG, PNG, WebP, and GIF images are allowed."), false);
    }
  },
  limits: { fileSize: MAX_FILE_SIZE_MB * 1024 * 1024 },
});

export const uploadAiImage = (req, res, next) => {
  upload.single("image")(req, res, (err) => {
    if (err) {
      const message =
        err.code === "LIMIT_FILE_SIZE"
          ? `Image must be smaller than ${MAX_FILE_SIZE_MB} MB.`
          : err.message || "File upload failed.";
      return res.status(400).json({ success: false, message });
    }
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please attach an image file in the \"image\" field.",
      });
    }
    next();
  });
};
