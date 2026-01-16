import * as Student from '../models/studentModel.js';

// GET /api/students - Get all students with pagination
export const getAllStudents = async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit); // Frontend API controls limit
  const offset = (page - 1) * limit;
  
  // Fetch students and total count in parallel
  const [studentsResult, countResult] = await Promise.all([
    Student.getAllStudents(limit, offset),
    Student.getTotalCount()
  ]);

  const totalCount = parseInt(countResult.rows[0].count);
  const totalPages = Math.ceil(totalCount / limit);

  res.json({
    page,
    limit,
    total: totalCount,
    totalPages,
    data: studentsResult.rows
  });
};

// GET /api/students/:id - Get student by ID
export const getStudentById = async (req, res) => {
  const { id } = req.params;
  const result = await Student.getStudentById(id);

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Student not found' });
  }

  res.json(result.rows[0]);
};

// POST /api/students - Add new student
export const addStudent = async (req, res) => {
  const studentData = { ...req.body };

  // Convert age to number if present
  if (studentData.age) studentData.age = Number(studentData.age);

  // Add uploaded image path if file exists
  if (req.file) {
    studentData.profile_image = `/uploads/students/${req.file.filename}`;
  }

  try {
    const result = await Student.addStudent(studentData);
    res.status(201).json(result.rows[0]);
  } catch (err) {
    // Handle duplicate email error
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Email already exists' });
    }
    throw err;
  }
};

// PUT /api/students/:id - Update student
export const updateStudent = async (req, res) => {
  const { id } = req.params;
  const studentData = { ...req.body };

  // Convert age to number if present
  if (studentData.age) studentData.age = Number(studentData.age);

  // Add uploaded image path if file exists
  if (req.file) {
    studentData.profile_image = `/uploads/students/${req.file.filename}`;
  }

  try {
    const result = await Student.updateStudent(id, studentData);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Student not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    // Handle duplicate email error
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Email already exists' });
    }
    throw err;
  }
};

// DELETE /api/students/:id - Delete student
export const deleteStudent = async (req, res) => {
  const { id } = req.params;
  const result = await Student.deleteStudent(id);

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Student not found' });
  }

  res.json({ message: 'Student deleted successfully' });
};
