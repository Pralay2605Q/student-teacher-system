import pool from '../db/db.js';

// Get total count of courses
export const getTotalCount = () => {
  return pool.query('SELECT COUNT(*) FROM courses');
};

// Get all courses with pagination
export const getAllCourses = (limit = 100, offset = 0) => {
  return pool.query('SELECT * FROM courses ORDER BY id LIMIT $1 OFFSET $2', [limit, offset]);
};

// Get single course by ID
export const getCourseById = (id) => {
  return pool.query('SELECT * FROM courses WHERE id=$1', [id]);
};

// Create new course
export const addCourse = ({ title, code, description, duration_weeks, credits, difficulty_level, prerequisites, instructor }) => {
  return pool.query(
    `INSERT INTO courses (title, code, description, duration_weeks, credits, difficulty_level, prerequisites, instructor)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
    [title, code, description, duration_weeks, credits, difficulty_level, prerequisites, instructor]
  );
};

// Update course with dynamic fields
export const updateCourse = (id, fields) => {
  // Whitelist allowed fields
  const allowedFields = ['title', 'code', 'description', 'duration_weeks', 'credits', 'difficulty_level', 'prerequisites', 'instructor'];
  
  const validFields = {};
  Object.keys(fields).forEach(key => {
    if (allowedFields.includes(key)) {
      validFields[key] = fields[key];
    }
  });
  
  const keys = Object.keys(validFields);
  if (keys.length === 0) return Promise.resolve({ rows: [] });

  const setQuery = keys.map((key, index) => `${key}=$${index + 1}`).join(', ');
  const values = Object.values(validFields);

  const query = `UPDATE courses SET ${setQuery} WHERE id=$${keys.length + 1} RETURNING *`;
  values.push(id);

  return pool.query(query, values);
};

// Delete course by ID
export const deleteCourse = (id) => {
  return pool.query('DELETE FROM courses WHERE id=$1 RETURNING *', [id]);
};
