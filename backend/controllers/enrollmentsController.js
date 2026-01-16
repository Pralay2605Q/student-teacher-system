import * as Enrollment from '../models/enrollmentModel.js';
import pool from '../db/db.js';

// GET /api/enrollments - Get all enrollments with pagination
export const getAllEnrollments = async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit); // Frontend API controls limit
  const offset = (page - 1) * limit;
  
  // Fetch enrollments and total count in parallel
  const [enrollmentsResult, countResult] = await Promise.all([
    Enrollment.getAllEnrollments(limit, offset),
    Enrollment.getTotalCount()
  ]);

  const totalCount = parseInt(countResult.rows[0].count);
  const totalPages = Math.ceil(totalCount / limit);

  res.json({
    page,
    limit,
    total: totalCount,
    totalPages,
    data: enrollmentsResult.rows
  });
};

// POST /api/enrollments - Enroll student in course
export const enrollStudent = async (req, res) => {
  const { student_id, course_id } = req.body;

  // Check if course has an assigned teacher, if not assign first available teacher
  const teacherCheck = await pool.query(
    'SELECT teacher_id FROM teacher_courses WHERE course_id = $1 LIMIT 1',
    [course_id]
  );

  if (teacherCheck.rows.length === 0) {
    const firstTeacher = await pool.query('SELECT id FROM teachers LIMIT 1');
    if (firstTeacher.rows.length > 0) {
      await pool.query(
        'INSERT INTO teacher_courses (teacher_id, course_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
        [firstTeacher.rows[0].id, course_id]
      );
    }
  }

  try {
    const result = await Enrollment.enrollStudent(student_id, course_id);
    res.status(201).json(result.rows[0]);
  } catch (err) {
    // Handle duplicate enrollment error
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Student already enrolled in this course' });
    }
    // Handle invalid foreign key error
    if (err.code === '23503') {
      return res.status(400).json({ error: 'Invalid student_id or course_id' });
    }
    throw err;
  }
};

// DELETE /api/enrollments/:id - Remove enrollment
export const removeEnrollment = async (req, res) => {
  const { id } = req.params;
  const result = await Enrollment.removeEnrollment(id);

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Enrollment not found' });
  }

  res.json({ message: 'Enrollment removed successfully' });
};

// GET /api/enrollments/student/:id - Get enrollments by student ID
export const getEnrollmentsByStudent = async (req, res) => {
  const studentId = req.params.id;
  const result = await Enrollment.getEnrollmentsByStudent(studentId);
  res.json(result.rows);
};

// GET /api/enrollments/course/:id - Get enrollments by course ID
export const getEnrollmentsByCourse = async (req, res) => {
  const courseId = req.params.id;
  const result = await Enrollment.getEnrollmentsByCourse(courseId);
  res.json(result.rows);
};
