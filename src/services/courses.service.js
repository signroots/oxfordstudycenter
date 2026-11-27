// src/services/courses.service.js
import api from '../config/api.config';

export const coursesService = {
  getAdminCourses: async () => {
    const response = await api.get('/courses/admin/all');
    return response.data;
  },

  getAdminCourse: async (id) => {
    const response = await api.get(`/courses/admin/${encodeURIComponent(id)}`);
    return response.data;
  },

  // Get all courses
  getAllCourses: async () => {
    const response = await api.get('/courses');
    return response.data;
  },

  // Get single course
  getSingleCourse: async (id) => {
    const response = await api.get(`/courses/${id}`);
    return response.data;
  },

  // Get courses by category
  getCoursesByCategory: async (category) => {
    const response = await api.get(`/courses/category/${category}`);
    return response.data;
  },

  // Get all categories
  getCategories: async () => {
    const response = await api.get('/courses/categories/all');
    return response.data;
  },

  // Create course
  createCourse: async (formData) => {
    const response = await api.post('/courses', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Update course
  updateCourse: async (id, formData) => {
    const response = await api.put(`/courses/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Delete course
  deleteCourse: async (id) => {
    const response = await api.delete(`/courses/${id}`);
    return response.data;
  },
};
