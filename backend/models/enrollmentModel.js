import pool from '../db/db.js';

// Get total count of enrollments
export const getTotalCount = () => {
  return pool.query('SELECT COUNT(*) FROM enrollments');
};

// Get all enrollments with student, course, and teacher details
export const getAllEnrollments = (limit = 100, offset = 0) => {
  return pool.query(`
    SELECT 
      e.id,
      s.id AS student_id,
      s.name AS student_name,
      c.id AS course_id,
      c.title AS course_title,
      c.code AS course_code,
      t.name AS teacher_name,
      e.enrolled_at
    FROM enrollments e
    JOIN students s ON e.student_id = s.id
    JOIN courses c ON e.course_id = c.id
    LEFT JOIN teacher_courses tc ON c.id = tc.course_id
    LEFT JOIN teachers t ON tc.teacher_id = t.id
    ORDER BY e.enrolled_at DESC
    LIMIT $1 OFFSET $2
  `, [limit, offset]);
};

// Enroll student in a course
export const enrollStudent = (student_id, course_id) => {
  return pool.query(
    `INSERT INTO enrollments (student_id, course_id)
     VALUES ($1, $2)
     RETURNING *`,
    [student_id, course_id]
  );
};

// Remove enrollment by ID
export const removeEnrollment = (id) => {
  return pool.query(
    'DELETE FROM enrollments WHERE id = $1 RETURNING *',
    [id]
  );
};

// Get all enrollments for a specific student
export const getEnrollmentsByStudent = (student_id) => {
  return pool.query(`
    SELECT e.id, e.student_id, s.name AS student_name,
           e.course_id, c.title AS course_title, e.enrolled_at
    FROM enrollments e
    JOIN students s ON e.student_id = s.id
    JOIN courses c ON e.course_id = c.id
    WHERE e.student_id=$1
    ORDER BY e.enrolled_at DESC
  `, [student_id]);
};

// Get all enrollments for a specific course
export const getEnrollmentsByCourse = (course_id) => {
  return pool.query(`
    SELECT e.id, e.student_id, s.name AS student_name,
           e.course_id, c.title AS course_title, e.enrolled_at
    FROM enrollments e
    JOIN students s ON e.student_id = s.id
    JOIN courses c ON e.course_id = c.id
    WHERE e.course_id=$1
    ORDER BY e.enrolled_at DESC
  `, [course_id]);
};
