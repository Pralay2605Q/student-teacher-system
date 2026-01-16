import multer from 'multer';
import path from 'path';
import fs from 'fs/promises';
import { fileURLToPath } from 'url';
import crypto from 'crypto';

// Get directory path for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create multer storage with dynamic folder path
const createStorage = (folder) =>
  multer.diskStorage({
    destination: async (req, file, cb) => {
      const uploadPath = path.resolve(__dirname, '..', 'uploads', folder);
      await fs.mkdir(uploadPath, { recursive: true });
      cb(null, uploadPath);
    },

    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const uniqueName = `${crypto.randomUUID()}-${Date.now()}${ext}`;
      cb(null, uniqueName);
    },
  });

// File filter - only allow JPG, JPEG, PNG images
const imageFilter = (req, file, cb) => {
  const allowedMimes = ['image/jpeg', 'image/jpg', 'image/png'];
  const allowedExts = ['.jpg', '.jpeg', '.png'];
  
  const ext = path.extname(file.originalname).toLowerCase();
  const mime = file.mimetype;

  if (allowedMimes.includes(mime) && allowedExts.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Only JPG, JPEG, PNG images are allowed'));
  }
};

// Multer middleware for student profile images
export const uploadStudent = multer({
  storage: createStorage('students'),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: imageFilter,
});

// Multer middleware for teacher profile images
export const uploadTeacher = multer({
  storage: createStorage('teachers'),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: imageFilter,
});
