import express from 'express';
import { 
  getAllEnrollments, 
  enrollStudent, 
  removeEnrollment,
  getEnrollmentsByStudent,
  getEnrollmentsByCourse
} from '../controllers/enrollmentsController.js';

const router = express.Router();

// all enrollments with pagination
router.get('/', getAllEnrollments);

// enrollments by student ID
router.get('/student/:id', getEnrollmentsByStudent);

// enrollments by course ID
router.get('/course/:id', getEnrollmentsByCourse);

// Enroll student in a course
router.post('/', enrollStudent);

// Remove enrollment
router.delete('/:id', removeEnrollment);

export default router;
