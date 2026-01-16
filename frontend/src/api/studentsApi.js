import api from "./axios";

// Fetch paginated list of students from the API

export const getStudents = async (page = 1, limit = 6) => {
  try {

    const response = await api.get("/students", { params: { page, limit } });
    
    return {
      data: response.data.data || [], 
      total: response.data.total || 0, 
      totalPages: response.data.totalPages || 1 
    };
  } catch (error) {
    
    throw error.response?.data || error;
  }
};

// Fetch a single student by their ID
 
export const getStudentById = async (id) => {
  try {
    const { data } = await api.get(`/students/${id}`);
    return data; 
  } catch (error) {
    throw error.response?.data || error;
  }
};

// Create a new student record
 
export const createStudent = async (formData) => {
  try {
    
    const { data } = await api.post("/students", formData);
    return data; 
  } catch (error) {
    throw error.response?.data || error;
  }
};

// Update an existing student record
 
export const updateStudent = async (id, formData) => {
  try {
    
    const { data } = await api.put(`/students/${id}`, formData);
    return data; 
  } catch (error) {
    throw error.response?.data || error;
  }
};

// Delete a student by their ID
 
export const deleteStudent = async (id) => {
  try {
   
    const { data } = await api.delete(`/students/${id}`);
    return data; 
  } catch (error) {
    throw error.response?.data || error;
  }
};
