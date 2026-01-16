import api from "./axios";

// Fetch paginated list of teachers from the API

export const getTeachers = async (page = 1, limit = 6) => {
  try {
    
    const { data } = await api.get("/teachers", { params: { page, limit } });
    
    return {
      data: data.data || [],
      total: data.total || 0,
      totalPages: data.totalPages || 1
    };
  } catch (error) {
    throw error.response?.data || error;
  }
};

// Fetch a single teacher by their ID

export const getTeacherById = async (id) => {
  try {
    const { data } = await api.get(`/teachers/${id}`);
    return data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

// Create a new teacher record
 
export const createTeacher = async (formData) => {
  try {
    
    const { data } = await api.post("/teachers", formData);
    return data; // Return created teacher
  } catch (error) {
    throw error.response?.data || error;
  }
};

// Update an existing teacher record

export const updateTeacher = async (id, formData) => {
  try {
    const { data } = await api.put(`/teachers/${id}`, formData);
    return data; 
  } catch (error) {
    throw error.response?.data || error;
  }
};

// nDelete a teacher by their ID
 
export const deleteTeacher = async (id) => {
  try {
    const { data } = await api.delete(`/teachers/${id}`);
    return data; 
  } catch (error) {
    throw error.response?.data || error;
  }
};
