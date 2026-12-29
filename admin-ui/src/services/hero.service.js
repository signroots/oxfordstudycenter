// src/services/hero.service.js
import api from '../config/api.config';

export const heroService = {
  // Get hero
  getHero: async () => {
    const response = await api.get('/hero');
    return response.data;
  },

  // Create hero
  createHero: async (formData) => {
    const response = await api.post('/hero', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Update hero
  updateHero: async (id, formData) => {
    const response = await api.put(`/hero/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Delete hero
  deleteHero: async (id) => {
    const response = await api.delete(`/hero/${id}`);
    return response.data;
  },
};