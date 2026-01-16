import pool from '../db/db.js';

// Get total count of students
export const getTotalCount = () => {
  return pool.query('SELECT COUNT(*) FROM students');
};

// Get all students with pagination
export const getAllStudents = (limit, offset) => {
  return pool.query(
    'SELECT * FROM students ORDER BY id LIMIT $1 OFFSET $2',
    [limit, offset]
  );
};

// Get single student by ID
export const getStudentById = (id) => {
  return pool.query('SELECT * FROM students WHERE id = $1', [id]);
};

// Create new student
export const addStudent = ({
  name, email, age, gender, phone_number,
  address, parent_name, parent_phone, profile_image
}) => {
  return pool.query(
    `INSERT INTO students
     (name, email, age, gender, phone_number, address, parent_name, parent_phone, profile_image)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
     RETURNING *`,
    [name, email, age, gender, phone_number, address, parent_name, parent_phone, profile_image]
  );
};

// Update student with dynamic fields
export const updateStudent = (id, fields) => {
  // Whitelist allowed fields
  const allowedFields = [
    'name', 'email', 'age', 'gender', 'phone_number', 
    'address', 'parent_name', 'parent_phone', 'profile_image'
  ];
  
  const validFields = {};
  Object.keys(fields).forEach(key => {
    if (allowedFields.includes(key)) {
      validFields[key] = fields[key];
    }
  });
  
  const keys = Object.keys(validFields);

  if (keys.length === 0) {
    return pool.query('SELECT * FROM students WHERE id = $1', [id]);
  }

  const setClause = keys.map((key, index) => `${key} = $${index + 1}`).join(', ');
  const values = keys.map((key) => validFields[key]);

  const query = `UPDATE students SET ${setClause} WHERE id = $${keys.length + 1} RETURNING *`;

  return pool.query(query, [...values, id]);
};

// Delete student by ID
export const deleteStudent = (id) => {
  return pool.query(
    'DELETE FROM students WHERE id = $1 RETURNING *',
    [id]
  );
};
