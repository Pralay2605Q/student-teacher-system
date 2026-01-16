import * as TeacherCourse from '../models/teacherCourseModel.js';

// GET /api/teacher-courses - Get all teacher-course assignments with pagination
export const getAllTeacherCourses = async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit); // Frontend API controls limit
  const offset = (page - 1) * limit;
  
  // Fetch teacher-course assignments and total count in parallel
  const [teacherCoursesResult, countResult] = await Promise.all([
    TeacherCourse.getAllTeacherCourses(limit, offset),
    TeacherCourse.getTotalCount()
  ]);

  const totalCount = parseInt(countResult.rows[0].count);
  const totalPages = Math.ceil(totalCount / limit);

  res.json({
    page,
    limit,
    total: totalCount,
    totalPages,
    data: teacherCoursesResult.rows
  });
};

// POST /api/teacher-courses - Assign course to teacher
export const assignCourse = async (req, res) => {
  const { teacher_id, course_id } = req.body;

  try {
    const result = await TeacherCourse.assignCourseToTeacher(teacher_id, course_id);
    res.status(201).json(result.rows[0]);
  } catch (err) {
    // Handle duplicate assignment error
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Teacher already assigned to this course' });
    }
    // Handle invalid foreign key error
    if (err.code === '23503') {
      return res.status(400).json({ error: 'Invalid teacher_id or course_id' });
    }
    throw err;
  }
};

// DELETE /api/teacher-courses/:id - Remove teacher-course assignment
export const removeAssignment = async (req, res) => {
  const { id } = req.params;
  const result = await TeacherCourse.removeTeacherCourse(id);

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Assignment not found' });
  }

  res.json({ message: 'Assignment removed successfully' });
};
