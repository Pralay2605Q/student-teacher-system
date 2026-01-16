import express from 'express';
import { 
  getAllCourses, 
  getCourseById, 
  addCourse, 
  updateCourse, 
  deleteCourse 
} from '../controllers/coursesController.js';

const router = express.Router();

// Get all courses with pagination
router.get('/', getAllCourses);

// Get single course by ID
router.get('/:id', getCourseById);

// Create new course
router.post('/', addCourse);

// Update existing course
router.put('/:id', updateCourse);

//Delete course
router.delete('/:id', deleteCourse);

export default router;
