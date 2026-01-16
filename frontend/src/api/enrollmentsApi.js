import api from "./axios";


export const getEnrollments = async (page = 1, limit = 6) => {
  try {
    // Make GET request with pagination parameters
    const response = await api.get("/enrollments", { params: { page, limit } });
    // Return normalized response structure
    return {
      data: response.data.data || [],
      total: response.data.total || 0, 
      totalPages: response.data.totalPages || 1 
    };
  } catch (error) {
    // Throw error with response data or original error
    throw error.response?.data || error;
  }
};


export const getEnrollmentById = async (id) => {
  try {
    const { data } = await api.get(`/enrollments/${id}`);
    return data; 
  } catch (error) {
    throw error.response?.data || error;
  }
};


// Create a new enrollment
export const createEnrollment = async (enrollmentData) => {
  try {
    // POST request with JSON data
    const { data } = await api.post("/enrollments", enrollmentData);
    return data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

// Delete an enrollment by its ID 
export const deleteEnrollment = async (id) => {
  try {
    // DELETE request to remove enrollment
    const { data } = await api.delete(`/enrollments/${id}`);
    return data; 
  } catch (error) {
    throw error.response?.data || error;
  }
};
