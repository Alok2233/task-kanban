import axios from 'axios';
import toast from 'react-hot-toast';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true, // Important for sending/receiving cookies
  headers: {
    'Content-Type': 'application/json',
  },
});

// Response interceptor for generic error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message || error.message || 'An unexpected error occurred';
    
    // Don't toast on 401 unauthenticated if it's the initial profile check
    if (error.response?.status === 401 && error.config.url === '/auth/profile') {
      return Promise.reject(error);
    }
    
    toast.error(message);
    return Promise.reject(error);
  }
);

export default api;
