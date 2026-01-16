import pool from '../db/db.js';

// Get total count of teacher-course assignments
export const getTotalCount = () => {
  return pool.query('SELECT COUNT(*) FROM teacher_courses');
};

// Get all teacher-course assignments with details
export const getAllTeacherCourses = (limit = 100, offset = 0) => {
  return pool.query(`
    SELECT 
      tc.id,
      tc.teacher_id,
      tc.course_id,
      t.name AS teacher_name,
      t.email AS teacher_email,
      c.title AS course_title,
      c.code AS course_code,
      tc.assigned_at
    FROM teacher_courses tc
    JOIN teachers t ON tc.teacher_id = t.id
    JOIN courses c ON tc.course_id = c.id
    ORDER BY tc.assigned_at DESC
    LIMIT $1 OFFSET $2
  `, [limit, offset]);
};

// Assign course to teacher (prevents duplicates)
export const assignCourseToTeacher = (teacher_id, course_id) => {
  return pool.query(
    `INSERT INTO teacher_courses (teacher_id, course_id)
     VALUES ($1, $2)
     ON CONFLICT (teacher_id, course_id) DO NOTHING
     RETURNING *`,
    [teacher_id, course_id]
  );
};

// Remove teacher-course assignment by ID
export const removeTeacherCourse = (id) => {
  return pool.query(
    'DELETE FROM teacher_courses WHERE id=$1 RETURNING *',
    [id]
  );
};
