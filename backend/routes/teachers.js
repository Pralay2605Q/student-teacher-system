import express from 'express';
import { 
  getAllTeachers, 
  getTeacherById, 
  addTeacher, 
  updateTeacher, 
  deleteTeacher 
} from '../controllers/teachersController.js';
import { uploadTeacher } from '../middleware/uploadMiddleware.js';

const router = express.Router();

// Validate teacher ID parameter
const validateId = (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid teacher ID' });
  }
  req.params.id = id;
  next();
};

// Get all teachers with pagination
router.get('/', getAllTeachers);

// Get single teacher by ID
router.get('/:id', validateId, getTeacherById);

// Create new teacher with optional profile image
router.post('/', uploadTeacher.single('profile_image'), addTeacher);

// Update teacher with optional profile image
router.put('/:id', validateId, uploadTeacher.single('profile_image'), updateTeacher);

// Delete teacher
router.delete('/:id', validateId, deleteTeacher);

export default router;
