import api from "./axios";

// Fetch paginated list of teacher-course assignments from the API

export const getTeacherCourses = async (page = 1, limit = 6) => {
  try {
    const response = await api.get("/teacher-courses", { params: { page, limit } });
    return {
      data: response.data.data || [], 
      total: response.data.total || 0, 
      totalPages: response.data.totalPages || 1 
    };
  } catch (error) {
    
    throw error.response?.data || error;
  }
};

// Fetch a single teacher-course assignment by its ID
 
export const getTeacherCourseById = async (id) => {
  try {
    const { data } = await api.get(`/teacher-courses/${id}`);
    return data; 
  } catch (error) {
    throw error.response?.data || error;
  }
};

// Assign a course to a teacher
 
export const assignCourseToTeacher = async (assignment) => {
  try {
    
    const { data } = await api.post("/teacher-courses", assignment);
    return data; 
  } catch (error) {
    throw error.response?.data || error;
  }
};

//Remove a teacher-course assignment by its ID

export const removeTeacherCourse = async (id) => {
  try {
    
    const { data } = await api.delete(`/teacher-courses/${id}`);
    return data; 
  } catch (error) {
    throw error.response?.data || error;
  }
};
