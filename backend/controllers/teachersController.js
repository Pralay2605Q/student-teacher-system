import * as Teacher from '../models/teacherModel.js';

// GET /api/teachers - Get all teachers with pagination
export const getAllTeachers = async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit); // Frontend API controls limit
  const offset = (page - 1) * limit;
  
  // Fetch teachers and total count in parallel
  const [teachersResult, countResult] = await Promise.all([
    Teacher.getAllTeachers(limit, offset),
    Teacher.getTotalCount()
  ]);

  const totalCount = parseInt(countResult.rows[0].count);
  const totalPages = Math.ceil(totalCount / limit);

  res.json({
    page,
    limit,
    total: totalCount,
    totalPages,
    data: teachersResult.rows
  });
};

// GET /api/teachers/:id - Get teacher by ID
export const getTeacherById = async (req, res) => {
  const { id } = req.params;
  const result = await Teacher.getTeacherById(id);

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Teacher not found' });
  }

  res.json(result.rows[0]);
};

// POST /api/teachers - Add new teacher
export const addTeacher = async (req, res) => {
  const teacherData = { ...req.body };

  // Convert numeric fields if present
  if (teacherData.experience_years) teacherData.experience_years = Number(teacherData.experience_years);
  if (teacherData.age) teacherData.age = Number(teacherData.age);

  // Add uploaded image path if file exists
  if (req.file) {
    teacherData.profile_image = `/uploads/teachers/${req.file.filename}`;
  }

  try {
    const result = await Teacher.addTeacher(teacherData);
    res.status(201).json(result.rows[0]);
  } catch (err) {
    // Handle duplicate email error
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Email already exists' });
    }
    throw err;
  }
};

// PUT /api/teachers/:id - Update teacher
export const updateTeacher = async (req, res) => {
  const { id } = req.params;
  const teacherData = { ...req.body };

  // Convert numeric fields if present
  if (teacherData.experience_years) teacherData.experience_years = Number(teacherData.experience_years);
  if (teacherData.age) teacherData.age = Number(teacherData.age);

  // Add uploaded image path if file exists
  if (req.file) {
    teacherData.profile_image = `/uploads/teachers/${req.file.filename}`;
  }

  try {
    const result = await Teacher.updateTeacher(id, teacherData);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Teacher not found' });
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

// DELETE /api/teachers/:id - Delete teacher
export const deleteTeacher = async (req, res) => {
  const { id } = req.params;
  const result = await Teacher.deleteTeacher(id);

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Teacher not found' });
  }

  res.json({ message: 'Teacher deleted successfully' });
};
