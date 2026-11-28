import api from "../config/api.config";

export const eventRegistrationsService = {
  async getAll(params, signal) {
    const response = await api.get("/event-registrations", { params, signal });
    return response.data;
  },
  async exportCsv(params) {
    const response = await api.get("/event-registrations/export", {
      params,
      responseType: "blob",
    });
    return response.data;
  },
  async updateStatus(id, status) {
    await api.patch(`/event-registrations/${encodeURIComponent(id)}/status`, { status });
  },
  async remove(id) {
    await api.delete(`/event-registrations/${encodeURIComponent(id)}`);
  },
};
