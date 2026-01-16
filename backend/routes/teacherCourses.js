import express from 'express';
import {
  getAllTeacherCourses,
  assignCourse,
  removeAssignment
} from '../controllers/teacherCoursesController.js';

const router = express.Router();

// Get all teacher-course assignments with pagination
router.get('/', getAllTeacherCourses);

// Assign course to teacher
router.post('/', assignCourse);

// Remove teacher-course assignment
router.delete('/:id', removeAssignment);

export default router;
