import * as Course from '../models/courseModel.js';

// GET /api/courses - Get all courses with pagination
export const getAllCourses = async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit); // Frontend API controls limit
  const offset = (page - 1) * limit;
  
  // Fetch courses and total count in parallel
  const [coursesResult, countResult] = await Promise.all([
    Course.getAllCourses(limit, offset),
    Course.getTotalCount()
  ]);

  const totalCount = parseInt(countResult.rows[0].count);
  const totalPages = Math.ceil(totalCount / limit);

  res.json({
    page,
    limit,
    total: totalCount,
    totalPages,
    data: coursesResult.rows
  });
};

// GET /api/courses/:id - Get course by ID
export const getCourseById = async (req, res) => {
  const { id } = req.params;
  const result = await Course.getCourseById(id);

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Course not found' });
  }

  res.json(result.rows[0]);
};

// POST /api/courses - Add new course
export const addCourse = async (req, res) => {
  // Map frontend field names to database field names
  const courseData = {
    title: req.body.course_name || req.body.title,
    code: req.body.course_code || req.body.code,
    description: req.body.description || '',
    duration_weeks: req.body.duration_weeks ? Number(req.body.duration_weeks) : null,
    credits: req.body.credits ? Number(req.body.credits) : null,
    difficulty_level: req.body.difficulty_level || null,
    prerequisites: req.body.prerequisites || null,
    instructor: req.body.instructor || null
  };

  try {
    const result = await Course.addCourse(courseData);
    res.status(201).json(result.rows[0]);
  } catch (err) {
    // Handle duplicate course code error
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Course code already exists' });
    }
    throw err;
  }
};
// PUT /api/courses/:id - Update course
export const updateCourse = async (req, res) => {
  const { id } = req.params;
  
  // Map frontend field names to database field names
  const courseData = {};
  if (req.body.course_name || req.body.title) courseData.title = req.body.course_name || req.body.title;
  if (req.body.course_code || req.body.code) courseData.code = req.body.course_code || req.body.code;
  if (req.body.description !== undefined) courseData.description = req.body.description;
  if (req.body.duration_weeks) courseData.duration_weeks = Number(req.body.duration_weeks);
  if (req.body.credits) courseData.credits = Number(req.body.credits);
  if (req.body.difficulty_level !== undefined) courseData.difficulty_level = req.body.difficulty_level;
  if (req.body.prerequisites !== undefined) courseData.prerequisites = req.body.prerequisites;
  if (req.body.instructor !== undefined) courseData.instructor = req.body.instructor;

  try {
    const result = await Course.updateCourse(id, courseData);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Course not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    // Handle duplicate course code error
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Course code already exists' });
    }
    throw err;
  }
};

// DELETE /api/courses/:id - Delete course
export const deleteCourse = async (req, res) => {
  const { id } = req.params;
  const result = await Course.deleteCourse(id);

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Course not found' });
  }

  res.json({ message: 'Course deleted successfully' });
};
