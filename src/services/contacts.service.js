// src/services/contacts.service.js
import api from "../config/api.config";

export const contactsService = {
  // Get all contacts with optional submission_type filter
  getContacts: async (submission_type = "") => {
    const params = {};
    if (submission_type) {
      params.submission_type = submission_type;
    }
    const response = await api.get("/contact-management", { params });
    return response.data;
  },

  // Get reviews only
  getReviews: async () => {
    const response = await api.get("/contact-management", {
      params: { submission_type: "review" },
    });
    return response.data;
  },

  // Get review summary/statistics
  getReviewSummary: async () => {
    const response = await api.get("/contact-management/reviews-summary");
    return response.data;
  },

  // Delete a contact or review
  deleteContact: async (id) => {
    const response = await api.delete(`/contact-management/${id}`);
    return response.data;
  },
};
