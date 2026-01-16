import api from "./axios";

// Fetch paginated list of courses from the API

export const getCourses = async (page = 1, limit = 6) => {
  try {
    const response = await api.get("/courses", { params: { page, limit } });
    return {
      data: response.data.data || [], 
      total: response.data.total || 0, 
      totalPages: response.data.totalPages || 1 
    };
  } catch (error) {
    throw error.response?.data || error;
  }
};

// Fetch a single course by its ID
 
export const getCourseById = async (id) => {
  try {
    const { data } = await api.get(`/courses/${id}`);
    return data; // Return course data
  } catch (error) {
    throw error.response?.data || error;
  }
};

// Create a new course
 
export const createCourse = async (courseData) => {
  try {
    // POST request with JSON data
    const { data } = await api.post("/courses", courseData);
    return data; // Return created course
  } catch (error) {
    throw error.response?.data || error;
  }
};

// Update an existing course
 
export const updateCourse = async (id, courseData) => {
  try {

    const { data } = await api.put(`/courses/${id}`, courseData);
    return data; 
  } catch (error) {
    throw error.response?.data || error;
  }
};

// Delete a course by its ID
export const deleteCourse = async (id) => {
  try {
    // DELETE request to remove course
    const { data } = await api.delete(`/courses/${id}`);
    return data; // Return success message
  } catch (error) {
    throw error.response?.data || error;
  }
};
