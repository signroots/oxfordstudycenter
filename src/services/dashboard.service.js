import api from "../config/api.config";

export const dashboardService = {
  async getStats() {
    const response = await api.get("/admin/dashboard/stats");
    return response.data;
  },
};
