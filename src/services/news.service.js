// src/services/news.service.js
import api from '../config/api.config';

export const newsService = {
  // Get all news and blogs
  getAllNews: async () => {
    const response = await api.get('/news');
    return response.data;
  },

  // Get news by category (news or blog)
  getNewsByCategory: async (category) => {
    const response = await api.get(`/news/category/${category}`);
    return response.data;
  },

  // Get single news/blog
  getSingleNews: async (id) => {
    const response = await api.get(`/news/${id}`);
    return response.data;
  },

  // Create news/blog
  createNews: async (formData) => {
    const response = await api.post('/news', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Update news/blog
  updateNews: async (id, formData) => {
    const response = await api.put(`/news/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Delete news/blog
  deleteNews: async (id) => {
    const response = await api.delete(`/news/${id}`);
    return response.data;
  },
};