import api from "../config/api.config";

export const courseFeeEnquiriesService = {
  async getAll(params, signal) {
    const response = await api.get("/course-fee-enquiries", { params, signal });
    return response.data;
  },
  async updateStatus(id, status) {
    const response = await api.patch(`/course-fee-enquiries/${encodeURIComponent(id)}/status`, { status });
    return response.data;
  },
};
