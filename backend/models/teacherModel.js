import pool from '../db/db.js';

// Get total count of teachers
export const getTotalCount = () => {
  return pool.query('SELECT COUNT(*) FROM teachers');
};

// Get all teachers with pagination
export const getAllTeachers = (limit, offset) => {
  return pool.query(
    'SELECT * FROM teachers ORDER BY id LIMIT $1 OFFSET $2',
    [limit, offset]
  );
};

// Get single teacher by ID
export const getTeacherById = (id) => {
  return pool.query(
    'SELECT * FROM teachers WHERE id = $1',
    [id]
  );
};

// Create new teacher
export const addTeacher = ({
  name, email, phone_number, address, gender, age,
  qualification, experience_years, department, profile_image
}) => {
  return pool.query(
    `INSERT INTO teachers
     (name, email, phone_number, address, gender, age, qualification, experience_years, department, profile_image)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
     RETURNING *`,
    [name, email, phone_number, address, gender, age, qualification, experience_years, department, profile_image]
  );
};

// Update teacher with dynamic fields
export const updateTeacher = (id, fields) => {
  // Whitelist allowed fields
  const allowedFields = [
    'name', 'email', 'phone_number', 'address', 'gender', 'age',
    'qualification', 'experience_years', 'department', 'profile_image'
  ];
  
  const validFields = {};
  Object.keys(fields).forEach(key => {
    if (allowedFields.includes(key)) {
      validFields[key] = fields[key];
    }
  });
  
  const keys = Object.keys(validFields);

  if (keys.length === 0) {
    return pool.query('SELECT * FROM teachers WHERE id = $1', [id]);
  }

  const setClause = keys.map((key, index) => `${key} = $${index + 1}`).join(', ');
  const values = keys.map((key) => validFields[key]);

  const query = `UPDATE teachers SET ${setClause} WHERE id = $${keys.length + 1} RETURNING *`;

  return pool.query(query, [...values, id]);
};

// Delete teacher by ID
export const deleteTeacher = (id) => {
  return pool.query(
    'DELETE FROM teachers WHERE id = $1 RETURNING *',
    [id]
  );
};
