import axios from "axios";

// Get API base URL from environment variable or use default localhost
const API_BASE_URL = import.meta.env?.VITE_API_BASE_URL || "http://localhost:5000/api";

// Create axios instance with base configuration for all API calls
const instance = axios.create({
  baseURL: API_BASE_URL, 
  timeout: 10000, 
  withCredentials: true, 
});

// Request interceptor: Automatically add authentication token to all outgoing requests
instance.interceptors.request.use((config) => {
  
  const token = localStorage.getItem("authToken");
  
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response interceptor: Handle errors globally, especially 401 unauthorized
instance.interceptors.response.use(
  (response) => response, 
  (error) => {
    
    if (error.response?.status === 401) {
      localStorage.removeItem("authToken"); 
      window.dispatchEvent(new CustomEvent('auth:logout')); 
    }
    return Promise.reject(error); 
  }
);

export default instance;