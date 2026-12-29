// src/services/gallery.service.js
import api from '../config/api.config';

export const galleryService = {
  // Get all gallery images
  getGallery: async () => {
    const response = await api.get('/gallery');
    return response.data;
  },

  // Get single gallery item
  getSingleGallery: async (id) => {
    const response = await api.get(`/gallery/${id}`);
    return response.data;
  },

  // Create gallery item
  createGallery: async (formData) => {
    const response = await api.post('/gallery', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Update gallery item
  updateGallery: async (id, formData) => {
    const response = await api.put(`/gallery/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Delete gallery item
  deleteGallery: async (id) => {
    const response = await api.delete(`/gallery/${id}`);
    return response.data;
  },
};