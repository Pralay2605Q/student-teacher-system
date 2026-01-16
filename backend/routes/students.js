import express from 'express';
import {
  getAllStudents,
  getStudentById,
  addStudent,
  updateStudent,
  deleteStudent
} from '../controllers/studentsController.js';
import { uploadStudent } from '../middleware/uploadMiddleware.js';

const router = express.Router();

// Validate student ID parameter
const validateId = (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid student ID' });
  }
  req.params.id = id;
  next();
};

// all students with pagination
router.get('/', getAllStudents);

// Get single student by ID
router.get('/:id', validateId, getStudentById);

// Create new student with optional profile image
router.post('/', uploadStudent.single('profile_image'), addStudent);

// Update student with optional profile image
router.put('/:id', validateId, uploadStudent.single('profile_image'), updateStudent);

// Delete student
router.delete('/:id', validateId, deleteStudent);

export default router;
