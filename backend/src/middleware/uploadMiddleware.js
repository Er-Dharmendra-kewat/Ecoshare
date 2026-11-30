import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadDir = path.resolve(__dirname, '../../uploads');

const allowedTypes = new Map([
  ['.pdf', new Set(['application/pdf'])],
  ['.jpg', new Set(['image/jpeg'])],
  ['.jpeg', new Set(['image/jpeg'])],
  ['.png', new Set(['image/png'])],
]);

const createUploader = (directory, acceptedExtensions = [...allowedTypes.keys()]) => {
  const destinationDir = path.join(uploadDir, directory);
  fs.mkdirSync(destinationDir, { recursive: true });

  const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, destinationDir),
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
      cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
    },
  });

  const fileFilter = (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (
      acceptedExtensions.includes(ext) &&
      allowedTypes.get(ext)?.has(file.mimetype)
    ) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only matching PDF, JPG, and PNG files are allowed.'), false);
    }
  };

  return multer({
    storage,
    limits: { fileSize: 8 * 1024 * 1024 },
    fileFilter,
  });
};

export const certificationUpload = createUploader('certifications');
export const donationImageUpload = createUploader('donations', ['.jpg', '.jpeg', '.png']);
export const aiUpload = createUploader('private', ['.jpg', '.jpeg', '.png']);

export const upload = createUploader('private');

export default upload;
