// src/services/instructor.service.js
import api from '../config/api.config';

export const instructorService = {
  // Get all instructors
  getAllInstructors: async () => {
    const response = await api.get('/instructors');
    return response.data;
  },

  // Get single instructor
  getSingleInstructor: async (id) => {
    const response = await api.get(`/instructors/${id}`);
    return response.data;
  },

  // Create instructor
  createInstructor: async (formData) => {
    const response = await api.post('/instructors', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Update instructor
  updateInstructor: async (id, formData) => {
    const response = await api.put(`/instructors/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Delete instructor
  deleteInstructor: async (id) => {
    const response = await api.delete(`/instructors/${id}`);
    return response.data;
  },
};